package httpserver

import (
	"log"
	"net/http"
	"strings"
	"time"

	fbauth "firebase.google.com/go/v4/auth"
	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

type partnerRecord struct {
	ID        uuid.UUID `json:"id"`
	UserID    uuid.UUID `json:"user_id"`
	Name      string    `json:"name"`
	Phone     string    `json:"phone"`
	Login     string    `json:"login"`
	PixKey    *string   `json:"pix_key"`
	Status    string    `json:"status"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type partnerInput struct {
	Name     string `json:"name"`
	Phone    string `json:"phone"`
	Login    string `json:"login"`
	Password string `json:"password"`
	PixKey   string `json:"pix_key"`
}

type partnerReferral struct {
	ID            uuid.UUID  `json:"id"`
	ReferredName  string     `json:"referred_name"`
	ReferredPhone *string    `json:"referred_phone"`
	Status        string     `json:"status"`
	CreatedAt     time.Time  `json:"created_at"`
	DeferredAt    *time.Time `json:"deferred_at"`
}

type partnerReferralInput struct {
	ReferredName  string `json:"referred_name"`
	ReferredPhone string `json:"referred_phone"`
}

type partnerDashboard struct {
	Partner  partnerRecord     `json:"partner"`
	Pending  []partnerReferral `json:"pending"`
	Deferred []partnerReferral `json:"deferred"`
}

func normalizePartnerInput(input partnerInput, requirePassword bool) (partnerInput, string) {
	input.Name = strings.TrimSpace(input.Name)
	input.Phone = strings.TrimSpace(input.Phone)
	input.Login = strings.ToLower(strings.TrimSpace(input.Login))
	input.PixKey = strings.TrimSpace(input.PixKey)

	switch {
	case input.Name == "":
		return input, "name is required"
	case input.Phone == "":
		return input, "phone is required"
	case input.Login == "":
		return input, "login is required"
	case !strings.Contains(input.Login, "@"):
		return input, "login must be a valid email"
	case requirePassword && len(input.Password) < 6:
		return input, "password must be at least 6 characters"
	case !requirePassword && input.Password != "" && len(input.Password) < 6:
		return input, "password must be at least 6 characters"
	default:
		return input, ""
	}
}

func scanPartnerReferral(row pgx.Row) (partnerReferral, error) {
	var referral partnerReferral
	err := row.Scan(
		&referral.ID,
		&referral.ReferredName,
		&referral.ReferredPhone,
		&referral.Status,
		&referral.CreatedAt,
		&referral.DeferredAt,
	)
	return referral, err
}

func adminPartnersRouter(pool *pgxpool.Pool, verifier *auth.Verifier) chi.Router {
	r := chi.NewRouter()

	r.Get("/", func(w http.ResponseWriter, r *http.Request) {
		rows, err := pool.Query(r.Context(), `
			SELECT id, user_id, name, phone, login_email, pix_key, status, created_at, updated_at
			FROM partners
			ORDER BY lower(name), created_at DESC
		`)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list partners")
			return
		}
		defer rows.Close()

		partners := make([]partnerRecord, 0)
		for rows.Next() {
			var p partnerRecord
			if err := rows.Scan(&p.ID, &p.UserID, &p.Name, &p.Phone, &p.Login, &p.PixKey, &p.Status, &p.CreatedAt, &p.UpdatedAt); err != nil {
				writeError(w, http.StatusInternalServerError, "decode partners")
				return
			}
			partners = append(partners, p)
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate partners")
			return
		}
		writeJSON(w, http.StatusOK, partners)
	})

	r.Post("/", func(w http.ResponseWriter, r *http.Request) {
		var input partnerInput
		if err := decodeJSON(r, &input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}
		input, validationError := normalizePartnerInput(input, true)
		if validationError != "" {
			writeError(w, http.StatusBadRequest, validationError)
			return
		}
		if verifier == nil {
			writeError(w, http.StatusInternalServerError, "partner creation unavailable")
			return
		}

		var exists bool
		if err := pool.QueryRow(r.Context(), `SELECT EXISTS (SELECT 1 FROM users WHERE lower(email) = lower($1))`, input.Login).Scan(&exists); err != nil {
			writeError(w, http.StatusInternalServerError, "check login")
			return
		}
		if exists {
			writeError(w, http.StatusConflict, "login already registered")
			return
		}

		firebaseUID, err := verifier.CreateUser(r.Context(), input.Login, input.Password)
		if err != nil {
			if fbauth.IsEmailAlreadyExists(err) {
				writeError(w, http.StatusConflict, "login already registered")
				return
			}
			log.Printf("partners: create firebase user %q: %v", input.Login, err)
			writeError(w, http.StatusBadRequest, "create partner login: "+err.Error())
			return
		}

		committed := false
		defer func() {
			if !committed {
				if err := verifier.DeleteUser(r.Context(), firebaseUID); err != nil {
					log.Printf("partners: rollback firebase user %q: %v", input.Login, err)
				}
			}
		}()

		tx, err := pool.Begin(r.Context())
		if err != nil {
			writeError(w, http.StatusInternalServerError, "begin partner creation")
			return
		}
		defer tx.Rollback(r.Context())

		var userID uuid.UUID
		if err := tx.QueryRow(r.Context(), `
			INSERT INTO users (firebase_uid, email, display_name)
			VALUES ($1, $2, $3)
			RETURNING id
		`, firebaseUID, input.Login, input.Name).Scan(&userID); err != nil {
			writeError(w, http.StatusInternalServerError, "save partner user")
			return
		}

		var p partnerRecord
		if err := tx.QueryRow(r.Context(), `
			INSERT INTO partners (user_id, name, phone, login_email, pix_key)
			VALUES ($1, $2, $3, $4, NULLIF($5, ''))
			RETURNING id, user_id, name, phone, login_email, pix_key, status, created_at, updated_at
		`, userID, input.Name, input.Phone, input.Login, input.PixKey).Scan(
			&p.ID, &p.UserID, &p.Name, &p.Phone, &p.Login, &p.PixKey, &p.Status, &p.CreatedAt, &p.UpdatedAt,
		); err != nil {
			writeError(w, http.StatusInternalServerError, "save partner")
			return
		}

		if err := tx.Commit(r.Context()); err != nil {
			writeError(w, http.StatusInternalServerError, "commit partner creation")
			return
		}
		committed = true
		writeJSON(w, http.StatusCreated, p)
	})

	r.Put("/{partnerID}", func(w http.ResponseWriter, r *http.Request) {
		partnerID, err := uuid.Parse(chi.URLParam(r, "partnerID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid partner id")
			return
		}

		var input partnerInput
		if err := decodeJSON(r, &input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}
		input, validationError := normalizePartnerInput(input, false)
		if validationError != "" {
			writeError(w, http.StatusBadRequest, validationError)
			return
		}
		if verifier == nil {
			writeError(w, http.StatusInternalServerError, "partner update unavailable")
			return
		}

		var userID uuid.UUID
		var firebaseUID, currentLogin string
		if err := pool.QueryRow(r.Context(), `
			SELECT p.user_id, u.firebase_uid, u.email
			FROM partners p
			JOIN users u ON u.id = p.user_id
			WHERE p.id = $1
		`, partnerID).Scan(&userID, &firebaseUID, &currentLogin); err != nil {
			if err == pgx.ErrNoRows {
				writeError(w, http.StatusNotFound, "partner not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "load partner")
			return
		}

		var conflict bool
		if err := pool.QueryRow(r.Context(), `
			SELECT EXISTS (SELECT 1 FROM users WHERE lower(email) = lower($1) AND id <> $2)
		`, input.Login, userID).Scan(&conflict); err != nil {
			writeError(w, http.StatusInternalServerError, "check login")
			return
		}
		if conflict {
			writeError(w, http.StatusConflict, "login already registered")
			return
		}

		if !strings.EqualFold(currentLogin, input.Login) || input.Password != "" {
			if err := verifier.UpdateUserCredentials(r.Context(), firebaseUID, input.Login, input.Password); err != nil {
				if fbauth.IsEmailAlreadyExists(err) {
					writeError(w, http.StatusConflict, "login already registered")
					return
				}
				log.Printf("partners: update firebase user %q: %v", input.Login, err)
				writeError(w, http.StatusBadRequest, "update partner login: "+err.Error())
				return
			}
		}

		tx, err := pool.Begin(r.Context())
		if err != nil {
			writeError(w, http.StatusInternalServerError, "begin partner update")
			return
		}
		defer tx.Rollback(r.Context())

		if _, err := tx.Exec(r.Context(), `
			UPDATE users SET email = $1, display_name = $2, updated_at = now() WHERE id = $3
		`, input.Login, input.Name, userID); err != nil {
			writeError(w, http.StatusInternalServerError, "update partner user")
			return
		}

		var p partnerRecord
		if err := tx.QueryRow(r.Context(), `
			UPDATE partners
			SET name = $1, phone = $2, login_email = $3, pix_key = NULLIF($4, ''), updated_at = now()
			WHERE id = $5
			RETURNING id, user_id, name, phone, login_email, pix_key, status, created_at, updated_at
		`, input.Name, input.Phone, input.Login, input.PixKey, partnerID).Scan(
			&p.ID, &p.UserID, &p.Name, &p.Phone, &p.Login, &p.PixKey, &p.Status, &p.CreatedAt, &p.UpdatedAt,
		); err != nil {
			writeError(w, http.StatusInternalServerError, "update partner")
			return
		}

		if err := tx.Commit(r.Context()); err != nil {
			writeError(w, http.StatusInternalServerError, "commit partner update")
			return
		}
		writeJSON(w, http.StatusOK, p)
	})

	r.Get("/{partnerID}/referrals", func(w http.ResponseWriter, r *http.Request) {
		partnerID, err := uuid.Parse(chi.URLParam(r, "partnerID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid partner id")
			return
		}

		var exists bool
		if err := pool.QueryRow(r.Context(), `SELECT EXISTS (SELECT 1 FROM partners WHERE id = $1)`, partnerID).Scan(&exists); err != nil {
			writeError(w, http.StatusInternalServerError, "check partner")
			return
		}
		if !exists {
			writeError(w, http.StatusNotFound, "partner not found")
			return
		}

		rows, err := pool.Query(r.Context(), `
			SELECT id, referred_name, referred_phone, status, created_at, deferred_at
			FROM partner_referrals
			WHERE partner_id = $1
			ORDER BY created_at DESC
		`, partnerID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list partner referrals")
			return
		}
		defer rows.Close()

		referrals := make([]partnerReferral, 0)
		for rows.Next() {
			var referral partnerReferral
			if err := rows.Scan(&referral.ID, &referral.ReferredName, &referral.ReferredPhone, &referral.Status, &referral.CreatedAt, &referral.DeferredAt); err != nil {
				writeError(w, http.StatusInternalServerError, "decode partner referrals")
				return
			}
			referrals = append(referrals, referral)
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate partner referrals")
			return
		}
		writeJSON(w, http.StatusOK, referrals)
	})

	r.Post("/{partnerID}/referrals", func(w http.ResponseWriter, r *http.Request) {
		partnerID, err := uuid.Parse(chi.URLParam(r, "partnerID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid partner id")
			return
		}

		var input partnerReferralInput
		if err := decodeJSON(r, &input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}
		input.ReferredName = strings.TrimSpace(input.ReferredName)
		input.ReferredPhone = strings.TrimSpace(input.ReferredPhone)
		if input.ReferredName == "" {
			writeError(w, http.StatusBadRequest, "referred_name is required")
			return
		}

		referral, err := scanPartnerReferral(pool.QueryRow(r.Context(), `
			INSERT INTO partner_referrals (partner_id, referred_name, referred_phone)
			SELECT id, $2, NULLIF($3, '')
			FROM partners
			WHERE id = $1
			RETURNING id, referred_name, referred_phone, status, created_at, deferred_at
		`, partnerID, input.ReferredName, input.ReferredPhone))
		if err != nil {
			if err == pgx.ErrNoRows {
				writeError(w, http.StatusNotFound, "partner not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "create partner referral")
			return
		}
		writeJSON(w, http.StatusCreated, referral)
	})

	r.Post("/{partnerID}/referrals/{referralID}/defer", func(w http.ResponseWriter, r *http.Request) {
		partnerID, err := uuid.Parse(chi.URLParam(r, "partnerID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid partner id")
			return
		}
		referralID, err := uuid.Parse(chi.URLParam(r, "referralID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid referral id")
			return
		}

		referral, err := scanPartnerReferral(pool.QueryRow(r.Context(), `
			UPDATE partner_referrals
			SET status = 'DEFERIDO',
			    deferred_at = COALESCE(deferred_at, now()),
			    updated_at = now()
			WHERE id = $1 AND partner_id = $2
			RETURNING id, referred_name, referred_phone, status, created_at, deferred_at
		`, referralID, partnerID))
		if err != nil {
			if err == pgx.ErrNoRows {
				writeError(w, http.StatusNotFound, "referral not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "defer partner referral")
			return
		}
		writeJSON(w, http.StatusOK, referral)
	})

	return r
}

func partnerRouter(pool *pgxpool.Pool) chi.Router {
	r := chi.NewRouter()

	loadPartner := func(r *http.Request) (partnerRecord, error) {
		identity, ok := auth.UserFromContext(r.Context())
		if !ok {
			return partnerRecord{}, pgx.ErrNoRows
		}
		var p partnerRecord
		err := pool.QueryRow(r.Context(), `
			SELECT p.id, p.user_id, p.name, p.phone, p.login_email, p.pix_key, p.status, p.created_at, p.updated_at
			FROM partners p
			JOIN users u ON u.id = p.user_id
			WHERE u.firebase_uid = $1 AND p.status = 'ATIVO'
		`, identity.UID).Scan(&p.ID, &p.UserID, &p.Name, &p.Phone, &p.Login, &p.PixKey, &p.Status, &p.CreatedAt, &p.UpdatedAt)
		return p, err
	}

	r.Get("/me", func(w http.ResponseWriter, r *http.Request) {
		p, err := loadPartner(r)
		if err != nil {
			if err == pgx.ErrNoRows {
				writeError(w, http.StatusForbidden, "partner access denied")
				return
			}
			writeError(w, http.StatusInternalServerError, "load partner")
			return
		}
		writeJSON(w, http.StatusOK, p)
	})

	r.Get("/referrals", func(w http.ResponseWriter, r *http.Request) {
		p, err := loadPartner(r)
		if err != nil {
			if err == pgx.ErrNoRows {
				writeError(w, http.StatusForbidden, "partner access denied")
				return
			}
			writeError(w, http.StatusInternalServerError, "load partner")
			return
		}

		rows, err := pool.Query(r.Context(), `
			SELECT id, referred_name, referred_phone, status, created_at, deferred_at
			FROM partner_referrals
			WHERE partner_id = $1
			ORDER BY created_at DESC
		`, p.ID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list referrals")
			return
		}
		defer rows.Close()

		dashboard := partnerDashboard{
			Partner:  p,
			Pending:  make([]partnerReferral, 0),
			Deferred: make([]partnerReferral, 0),
		}
		for rows.Next() {
			var referral partnerReferral
			if err := rows.Scan(&referral.ID, &referral.ReferredName, &referral.ReferredPhone, &referral.Status, &referral.CreatedAt, &referral.DeferredAt); err != nil {
				writeError(w, http.StatusInternalServerError, "decode referrals")
				return
			}
			if referral.Status == "DEFERIDO" {
				dashboard.Deferred = append(dashboard.Deferred, referral)
			} else {
				dashboard.Pending = append(dashboard.Pending, referral)
			}
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate referrals")
			return
		}
		writeJSON(w, http.StatusOK, dashboard)
	})

	return r
}
