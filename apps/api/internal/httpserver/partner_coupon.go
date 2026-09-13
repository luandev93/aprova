package httpserver

import (
	"fmt"
	"net/http"
	"strings"
	"time"
	"unicode"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

const partnerCouponDiscountPercent = 10

type partnerCouponResponse struct {
	Code            *string    `json:"code"`
	DiscountPercent int        `json:"discount_percent"`
	CreatedAt       *time.Time `json:"created_at"`
}

func partnerCouponGetHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		partnerID, _, err := activePartnerIdentity(r, pool)
		if err != nil {
			writePartnerCouponAccessError(w, err)
			return
		}

		coupon, err := loadPartnerCoupon(r, pool, partnerID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "load partner coupon")
			return
		}
		writeJSON(w, http.StatusOK, coupon)
	}
}

func partnerCouponCreateHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		partnerID, partnerName, err := activePartnerIdentity(r, pool)
		if err != nil {
			writePartnerCouponAccessError(w, err)
			return
		}

		current, err := loadPartnerCoupon(r, pool, partnerID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "load partner coupon")
			return
		}
		if current.Code != nil {
			writeJSON(w, http.StatusOK, current)
			return
		}

		base := couponBaseFromPartnerName(partnerName)
		for attempt := 1; attempt <= 999; attempt++ {
			candidate := base
			if attempt > 1 {
				candidate = fmt.Sprintf("%s-%d", base, attempt)
			}

			var coupon partnerCouponResponse
			err := pool.QueryRow(r.Context(), `
				UPDATE partners
				SET coupon_code = $1,
				    coupon_discount_percent = $2,
				    coupon_created_at = now(),
				    updated_at = now()
				WHERE id = $3 AND coupon_code IS NULL
				RETURNING coupon_code, coupon_discount_percent, coupon_created_at
			`, candidate, partnerCouponDiscountPercent, partnerID).Scan(
				&coupon.Code, &coupon.DiscountPercent, &coupon.CreatedAt,
			)
			if err == nil {
				writeJSON(w, http.StatusCreated, coupon)
				return
			}
			if err == pgx.ErrNoRows {
				coupon, loadErr := loadPartnerCoupon(r, pool, partnerID)
				if loadErr != nil {
					writeError(w, http.StatusInternalServerError, "load generated coupon")
					return
				}
				writeJSON(w, http.StatusOK, coupon)
				return
			}
			if pgErr, ok := err.(*pgconn.PgError); ok && pgErr.Code == "23505" {
				continue
			}

			writeError(w, http.StatusInternalServerError, "generate partner coupon")
			return
		}

		writeError(w, http.StatusConflict, "could not generate a unique partner coupon")
	}
}

func activePartnerIdentity(r *http.Request, pool *pgxpool.Pool) (uuid.UUID, string, error) {
	identity, ok := auth.UserFromContext(r.Context())
	if !ok {
		return uuid.Nil, "", pgx.ErrNoRows
	}

	var partnerID uuid.UUID
	var partnerName string
	err := pool.QueryRow(r.Context(), `
		SELECT p.id, p.name
		FROM partners p
		JOIN users u ON u.id = p.user_id
		WHERE u.firebase_uid = $1 AND p.status = 'ATIVO'
	`, identity.UID).Scan(&partnerID, &partnerName)
	return partnerID, partnerName, err
}

func loadPartnerCoupon(r *http.Request, pool *pgxpool.Pool, partnerID uuid.UUID) (partnerCouponResponse, error) {
	var coupon partnerCouponResponse
	err := pool.QueryRow(r.Context(), `
		SELECT coupon_code, coupon_discount_percent, coupon_created_at
		FROM partners
		WHERE id = $1
	`, partnerID).Scan(&coupon.Code, &coupon.DiscountPercent, &coupon.CreatedAt)
	return coupon, err
}

func writePartnerCouponAccessError(w http.ResponseWriter, err error) {
	if err == pgx.ErrNoRows {
		writeError(w, http.StatusForbidden, "partner access denied")
		return
	}
	writeError(w, http.StatusInternalServerError, "load partner")
}

func couponBaseFromPartnerName(name string) string {
	replacer := strings.NewReplacer(
		"Á", "A", "À", "A", "Â", "A", "Ã", "A", "Ä", "A",
		"É", "E", "È", "E", "Ê", "E", "Ë", "E",
		"Í", "I", "Ì", "I", "Î", "I", "Ï", "I",
		"Ó", "O", "Ò", "O", "Ô", "O", "Õ", "O", "Ö", "O",
		"Ú", "U", "Ù", "U", "Û", "U", "Ü", "U", "Ç", "C",
	)
	cleaned := replacer.Replace(strings.ToUpper(strings.TrimSpace(name)))
	words := strings.Fields(cleaned)
	firstName := "PARCEIRO"
	if len(words) > 0 {
		firstName = words[0]
	}

	firstName = strings.Map(func(r rune) rune {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			return r
		}
		return -1
	}, firstName)
	if firstName == "" {
		firstName = "PARCEIRO"
	}

	runes := []rune(firstName)
	if len(runes) > 14 {
		firstName = string(runes[:14])
	}
	return firstName + "10"
}
