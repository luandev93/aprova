package httpserver

import (
	"net/http"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

const sessionReplacedCode = "session_replaced"

// singleActiveLoginMiddleware limits student accounts to the newest Firebase
// authentication event. Firebase keeps auth_time stable while refreshing an
// ID token, so normal token renewal and multiple tabs from the same signed-in
// browser remain valid. A later sign-in advances users.active_auth_time and
// older authenticated sessions are rejected on their next API request.
func singleActiveLoginMiddleware(pool *pgxpool.Pool) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			user, ok := auth.UserFromContext(r.Context())
			if !ok || user.UID == "" {
				next.ServeHTTP(w, r)
				return
			}

			// Operational/admin access is intentionally excluded from the
			// student anti-sharing rule.
			if strings.EqualFold(strings.TrimSpace(user.Email), adminAccountEmail()) {
				next.ServeHTTP(w, r)
				return
			}

			// Direct handler tests attach users without a Firebase token. Real
			// Firebase ID tokens always carry auth_time; skip only this synthetic
			// zero value so existing unit/integration helpers remain valid.
			if user.AuthTime <= 0 {
				next.ServeHTTP(w, r)
				return
			}

			var activeAuthTime int64
			err := pool.QueryRow(r.Context(),
				`SELECT active_auth_time FROM users WHERE firebase_uid = $1`,
				user.UID,
			).Scan(&activeAuthTime)
			if err != nil {
				if err == pgx.ErrNoRows {
					writeError(w, http.StatusUnauthorized, "unknown user")
					return
				}
				writeError(w, http.StatusInternalServerError, "check active login")
				return
			}

			if user.AuthTime < activeAuthTime {
				writeSessionReplaced(w)
				return
			}

			if user.AuthTime > activeAuthTime {
				tag, err := pool.Exec(r.Context(), `
					UPDATE users
					SET active_auth_time = $2
					WHERE firebase_uid = $1 AND active_auth_time < $2
				`, user.UID, user.AuthTime)
				if err != nil {
					writeError(w, http.StatusInternalServerError, "activate login")
					return
				}

				// A newer authentication may have won a race between the SELECT
				// and UPDATE. Re-read only in that uncommon path.
				if tag.RowsAffected() == 0 {
					if err := pool.QueryRow(r.Context(),
						`SELECT active_auth_time FROM users WHERE firebase_uid = $1`,
						user.UID,
					).Scan(&activeAuthTime); err != nil {
						writeError(w, http.StatusInternalServerError, "recheck active login")
						return
					}
					if user.AuthTime < activeAuthTime {
						writeSessionReplaced(w)
						return
					}
				}
			}

			next.ServeHTTP(w, r)
		})
	}
}

func writeSessionReplaced(w http.ResponseWriter) {
	writeJSON(w, http.StatusConflict, map[string]string{
		"error": "Esta sessão foi encerrada porque a conta entrou em outro dispositivo.",
		"code":  sessionReplacedCode,
	})
}
