package httpserver

import (
	_ "embed"
	"net/http"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

// sefazpeSimuladoJSON is the private SEFAZ PE simulado catalog. It is embedded
// in the API binary rather than served from public/ so the reference material
// cannot be downloaded without authentication.
//
//go:embed sefazpe_simulado.json
var sefazpeSimuladoJSON []byte

// sefazpeSimuladoHandler serves the SEFAZ PE-specific simulado to users who
// have the SEFAZ PE module. The module may still be unpublished while the
// owner reviews the preview, so entitlement is checked on module access, not
// on courses.is_published.
func sefazpeSimuladoHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		user, ok := auth.UserFromContext(r.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		var allowed bool
		if err := pool.QueryRow(r.Context(), `
			SELECT EXISTS(
				SELECT 1 FROM modules m
				JOIN user_modules um ON um.module_id = m.id
				JOIN users u ON u.id = um.user_id
				WHERE m.slug = 'sefaz-pe' AND m.is_active = true AND u.firebase_uid = $1
			)`, user.UID).Scan(&allowed); err != nil {
			writeError(w, http.StatusInternalServerError, "check simulado access")
			return
		}
		if !allowed {
			writeError(w, http.StatusForbidden, "simulado unavailable for this account")
			return
		}
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "private, no-store")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write(sefazpeSimuladoJSON)
	}
}
