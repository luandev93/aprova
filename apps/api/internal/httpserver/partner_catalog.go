package httpserver

import (
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

type partnerCatalogItem struct {
	ID   string `json:"id"`
	Name string `json:"name"`
	Slug string `json:"slug"`
}

// partnerAreaRouter groups the partner experience. The catalog is derived
// from active modules with at least one published course, while the coupon
// endpoint lets each active partner generate one personal 10% coupon.
func partnerAreaRouter(pool *pgxpool.Pool) chi.Router {
	r := chi.NewRouter()
	r.Get("/catalog", partnerCatalogHandler(pool))
	r.Get("/coupon", partnerCouponGetHandler(pool))
	r.Post("/coupon", partnerCouponCreateHandler(pool))
	r.Mount("/", partnerRouter(pool))
	return r
}

func partnerCatalogHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		identity, ok := auth.UserFromContext(r.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}

		var partnerExists bool
		if err := pool.QueryRow(r.Context(), `
			SELECT EXISTS (
				SELECT 1
				FROM partners p
				JOIN users u ON u.id = p.user_id
				WHERE u.firebase_uid = $1 AND p.status = 'ATIVO'
			)
		`, identity.UID).Scan(&partnerExists); err != nil {
			writeError(w, http.StatusInternalServerError, "check partner")
			return
		}
		if !partnerExists {
			writeError(w, http.StatusForbidden, "partner access denied")
			return
		}

		rows, err := pool.Query(r.Context(), `
			SELECT m.id::text, m.name, m.slug
			FROM modules m
			WHERE m.is_active = true
			  AND EXISTS (
				SELECT 1
				FROM courses c
				WHERE c.module_id = m.id
				  AND c.is_published = true
			  )
			ORDER BY lower(m.name)
		`)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list partner catalog")
			return
		}
		defer rows.Close()

		items := make([]partnerCatalogItem, 0)
		for rows.Next() {
			var item partnerCatalogItem
			if err := rows.Scan(&item.ID, &item.Name, &item.Slug); err != nil {
				writeError(w, http.StatusInternalServerError, "decode partner catalog")
				return
			}
			items = append(items, item)
		}
		if err := rows.Err(); err != nil && err != pgx.ErrNoRows {
			writeError(w, http.StatusInternalServerError, "iterate partner catalog")
			return
		}

		writeJSON(w, http.StatusOK, items)
	}
}
