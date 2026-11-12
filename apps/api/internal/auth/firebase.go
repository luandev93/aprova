// Package auth verifies Firebase ID tokens and exposes the authenticated
// user to request handlers. The backend, not Firebase, owns authorization:
// this package only establishes identity (uid, email); entitlement checks
// live in the domain layer.
package auth

import (
	"context"
	"fmt"
	"net/http"
	"strings"

	firebase "firebase.google.com/go/v4"
	"firebase.google.com/go/v4/auth"
	"google.golang.org/api/option"
)

type contextKey string

const userContextKey contextKey = "aprova.user"

// User is the identity established from a verified Firebase ID token.
type User struct {
	UID      string
	Email    string
	AuthTime int64
}

// Verifier wraps a Firebase Auth client to verify incoming ID tokens.
type Verifier struct {
	client *auth.Client
}

// NewVerifier initializes the Firebase Admin SDK. When credentialsPath is
// empty, it falls back to Application Default Credentials (the standard
// path on Cloud Run).
func NewVerifier(ctx context.Context, projectID, credentialsPath string) (*Verifier, error) {
	conf := &firebase.Config{ProjectID: projectID}

	var opts []option.ClientOption
	if credentialsPath != "" {
		opts = append(opts, option.WithCredentialsFile(credentialsPath))
	}

	app, err := firebase.NewApp(ctx, conf, opts...)
	if err != nil {
		return nil, fmt.Errorf("init firebase app: %w", err)
	}

	client, err := app.Auth(ctx)
	if err != nil {
		return nil, fmt.Errorf("init firebase auth client: %w", err)
	}

	return &Verifier{client: client}, nil
}

// Middleware requires a valid Firebase ID token in the Authorization header
// ("Bearer <token>") and attaches the resulting User to the request context.
func (v *Verifier) Middleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		token := bearerToken(r.Header.Get("Authorization"))
		if token == "" {
			http.Error(w, "missing bearer token", http.StatusUnauthorized)
			return
		}

		decoded, err := v.client.VerifyIDToken(r.Context(), token)
		if err != nil {
			http.Error(w, "invalid token", http.StatusUnauthorized)
			return
		}

		email, _ := decoded.Claims["email"].(string)
		ctx := context.WithValue(r.Context(), userContextKey, User{
			UID:      decoded.UID,
			Email:    email,
			AuthTime: decoded.AuthTime,
		})

		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// CreateUser provisions a new Firebase Auth account with the given email and
// password (used by the admin panel to onboard a student before their first
// login) and returns its Firebase UID.
func (v *Verifier) CreateUser(ctx context.Context, email, password string) (string, error) {
	params := (&auth.UserToCreate{}).Email(email).Password(password).EmailVerified(false)
	created, err := v.client.CreateUser(ctx, params)
	if err != nil {
		return "", err
	}
	return created.UID, nil
}

// UpdateUser synchronizes editable profile fields in Firebase Auth.
func (v *Verifier) UpdateUser(ctx context.Context, uid, email, displayName string) error {
	params := (&auth.UserToUpdate{}).Email(email).DisplayName(displayName)
	_, err := v.client.UpdateUser(ctx, uid, params)
	return err
}

// SetUserDisabled blocks or restores login in Firebase Auth.
func (v *Verifier) SetUserDisabled(ctx context.Context, uid string, disabled bool) error {
	_, err := v.client.UpdateUser(ctx, uid, (&auth.UserToUpdate{}).Disabled(disabled))
	return err
}

// DeleteUser permanently removes a Firebase Auth account.
func (v *Verifier) DeleteUser(ctx context.Context, uid string) error {
	return v.client.DeleteUser(ctx, uid)
}

// UserFromContext returns the authenticated user attached by Middleware.
func UserFromContext(ctx context.Context) (User, bool) {
	u, ok := ctx.Value(userContextKey).(User)
	return u, ok
}

// WithUser attaches a user the same way Middleware does, for tests that
// exercise handlers directly without a real Firebase ID token.
func WithUser(ctx context.Context, u User) context.Context {
	return context.WithValue(ctx, userContextKey, u)
}

func bearerToken(header string) string {
	const prefix = "Bearer "
	if !strings.HasPrefix(header, prefix) {
		return ""
	}
	return strings.TrimPrefix(header, prefix)
}
