package httpserver

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"strings"

	"cloud.google.com/go/storage"
	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
	"github.com/luandev93/aprova/apps/api/internal/harrisonmedia"
)

const (
	harrisonCourseSlug = "pmpe-qom-clinica-geral-2026"
	harrisonMaxImageBytes = 8 << 20
)

type harrisonPrivateImage struct {
	ContentType string
	Size int64
	Metadata map[string]string
	Data []byte
}
type harrisonImageFetcher func(ctx context.Context, bucket, figureID string) (harrisonPrivateImage, error)

// Read the full bounded object before writing an HTTP response. A partial GCS
// read must never be returned as a seemingly valid clinical figure.
func fetchHarrisonPrivateImage(ctx context.Context, bucket, figureID string) (harrisonPrivateImage, error) {
	var out harrisonPrivateImage
	client, err := storage.NewClient(ctx)
	if err != nil { return out, err }
	defer client.Close()

	obj := client.Bucket(bucket).Object(harrisonmedia.ObjectName(figureID))
	attrs, err := obj.Attrs(ctx)
	if err != nil { return out, err }
	out.ContentType = attrs.ContentType
	out.Size = attrs.Size
	out.Metadata = attrs.Metadata
	if out.Size <= 0 || out.Size > harrisonMaxImageBytes || out.ContentType != "image/png" {
		return out, errors.New("invalid private object type or size")
	}
	reader, err := obj.NewReader(ctx)
	if err != nil { return out, err }
	defer reader.Close()

	out.Data, err = io.ReadAll(io.LimitReader(reader, harrisonMaxImageBytes+1))
	if err != nil { return out, err }
	if len(out.Data) != int(out.Size) {
		return out, fmt.Errorf("private figure truncated or mismatched: expected %d, got %d", out.Size, len(out.Data))
	}
	return out, nil
}

// Every request checks Firebase identity, module enrollment, course publication,
// lesson ownership, and individual clinical/editorial approval. No public URL.
func authorizedHarrisonSource(ctx context.Context, pool *pgxpool.Pool, uid string, courseID, questionID uuid.UUID) (string, error) {
	var source string
	err := pool.QueryRow(ctx, `
		SELECT q.source_question_ref
		FROM questions q
		JOIN lesson_questions lq ON lq.question_id=q.id
		JOIN lessons l ON l.id=lq.lesson_id
		JOIN subjects s ON s.id=l.subject_id AND s.id=q.subject_id
		JOIN courses c ON c.id=s.course_id
		JOIN modules m ON m.id=c.module_id AND m.is_active=true
		JOIN user_modules um ON um.module_id=m.id
		JOIN users u ON u.id=um.user_id AND u.firebase_uid=$1 AND u.is_active=true
		WHERE c.id=$2 AND q.id=$3 AND c.slug=$4 AND c.is_published=true
		AND q.source_type='MATERIAL_REFERENCIA_ADAPTADO'
		AND q.source_question_ref LIKE 'HARRISON20E:%'
		AND q.is_active=true AND q.review_status='VALIDADA'
		AND q.editorial_status='APPROVED'
		LIMIT 1
	`, uid, courseID, questionID, harrisonCourseSlug).Scan(&source)
	return source, err
}

func harrisonFiguresRouter(pool *pgxpool.Pool) chi.Router {
	return harrisonFiguresRouterWithFetcher(pool, fetchHarrisonPrivateImage)
}

// Test seam for synthetic binary delivery, without connecting to real GCS.
func harrisonFiguresRouterWithFetcher(pool *pgxpool.Pool, fetch harrisonImageFetcher) chi.Router {
	r := chi.NewRouter()
	r.Use(func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
			w.Header().Set("Cache-Control", "private, no-store")
			w.Header().Set("X-Content-Type-Options", "nosniff")
			if os.Getenv("HARRISON_MEDIA_ENABLED") != "true" {
				writeError(w, http.StatusNotFound, "figure not found")
				return
			}
			next.ServeHTTP(w, req)
		})
	})

	locate := func(w http.ResponseWriter, req *http.Request) ([]harrisonmedia.Figure, bool) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok { writeError(w, http.StatusUnauthorized, "unauthenticated"); return nil, false }
		courseID, err := uuid.Parse(chi.URLParam(req, "courseID"))
		if err != nil { writeError(w, http.StatusBadRequest, "invalid course id"); return nil, false }
		questionID, err := uuid.Parse(chi.URLParam(req, "questionID"))
		if err != nil { writeError(w, http.StatusBadRequest, "invalid question id"); return nil, false }

		source, err := authorizedHarrisonSource(req.Context(), pool, user.UID, courseID, questionID)
		if errors.Is(err, pgx.ErrNoRows) { writeError(w, http.StatusNotFound, "figure not found"); return nil, false }
		if err != nil { writeError(w, http.StatusInternalServerError, "figure authorization failed"); return nil, false }
		figures, err := harrisonmedia.ForSource(source)
		if err != nil { writeError(w, http.StatusInternalServerError, "figure catalog unavailable"); return nil, false }
		if len(figures) == 0 { writeError(w, http.StatusNotFound, "figure not found"); return nil, false }
		return figures, true
	}

	r.Get("/", func(w http.ResponseWriter, req *http.Request) {
		figures, ok := locate(w, req)
		if !ok { return }
		if strings.TrimSpace(os.Getenv("HARRISON_MEDIA_BUCKET")) == "" {
			writeError(w, http.StatusServiceUnavailable, "private media not configured")
			return
		}
		writeJSON(w, http.StatusOK, struct {
			Figures []harrisonmedia.Figure `json:"figures"`
		}{Figures: figures})
	})

	r.Get("/{figureID}", func(w http.ResponseWriter, req *http.Request) {
		figures, ok := locate(w, req)
		if !ok { return }
		figureID := chi.URLParam(req, "figureID")
		var selected *harrisonmedia.Figure
		for i := range figures {
			if figures[i].ID == figureID { selected = &figures[i]; break }
		}
		if selected == nil { writeError(w, http.StatusNotFound, "figure not found"); return }
		bucket := strings.TrimSpace(os.Getenv("HARRISON_MEDIA_BUCKET"))
		if bucket == "" { writeError(w, http.StatusServiceUnavailable, "private media not configured"); return }

		object, err := fetch(req.Context(), bucket, figureID)
		if errors.Is(err, storage.ErrObjectNotExist) { writeError(w, http.StatusNotFound, "figure not found"); return }
		if err != nil { writeError(w, http.StatusServiceUnavailable, "private media unavailable"); return }
		if object.Metadata["source_id"] != "HARRISON20E:"+selected.SourceID ||
			object.Metadata["figure_id"] != selected.ID ||
			object.Metadata["edition"] != "20th" {
			writeError(w, http.StatusServiceUnavailable, "media identity mismatch")
			return
		}
		if object.Size <= 0 || object.Size > harrisonMaxImageBytes ||
			object.Size != int64(len(object.Data)) || object.ContentType != "image/png" {
			writeError(w, http.StatusServiceUnavailable, "invalid media object")
			return
		}
		sum := sha256.Sum256(object.Data)
		if object.Metadata["sha256"] != hex.EncodeToString(sum[:]) {
			writeError(w, http.StatusServiceUnavailable, "media checksum mismatch")
			return
		}
		w.Header().Set("Content-Type", "image/png")
		w.Header().Set("Content-Disposition", "inline")
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write(object.Data)
	})
	return r
}
