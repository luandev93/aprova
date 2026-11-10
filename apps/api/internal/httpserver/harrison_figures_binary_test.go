package httpserver

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"image"
	"image/png"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/go-chi/chi/v5"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

func TestHarrisonFigureBinaryDeliveryChecksAuthorizationAndObjectProvenance(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	ctx := context.Background()
	t.Setenv("HARRISON_MEDIA_ENABLED", "true")
	t.Setenv("HARRISON_MEDIA_BUCKET", "staging-private-ci")

	if _, err := pool.Exec(ctx, "UPDATE courses SET slug=$1 WHERE id=$2", harrisonCourseSlug, fx.courseID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `UPDATE questions SET source_type='MATERIAL_REFERENCIA_ADAPTADO',
		source_question_ref='HARRISON20E:I-43', editorial_status='APPROVED',
		review_status='VALIDADA', is_active=true WHERE id=$1`, fx.questionID); err != nil {
		t.Fatal(err)
	}

	var pngBody bytes.Buffer
	if err := png.Encode(&pngBody, image.NewRGBA(image.Rect(0, 0, 32, 32))); err != nil {
		t.Fatal(err)
	}
	imageBytes := pngBody.Bytes()
	digest := sha256.Sum256(imageBytes)
	imageMetadata := map[string]string{
		"sha256": hex.EncodeToString(digest[:]),
		"source_id": "HARRISON20E:I-43",
		"figure_id": "I-43",
		"edition": "20th",
	}
	calls := 0
	media := harrisonPrivateImage{
		ContentType: "image/png",
		Size: int64(len(imageBytes)),
		Metadata: imageMetadata,
		Data: imageBytes,
	}
	loader := func(_ context.Context, bucket, figureID string) (harrisonPrivateImage, error) {
		calls++
		if bucket != "staging-private-ci" || figureID != "I-43" {
			t.Fatalf("invalid storage access: bucket=%s id=%s", bucket, figureID)
		}
		return media, nil
	}
	r := chi.NewRouter()
	r.Mount("/{courseID}/questions/{questionID}/figures", harrisonFiguresRouterWithFetcher(pool, loader))
	indexURL := "/" + fx.courseID.String() + "/questions/" + fx.questionID.String() + "/figures/"
	imageURL := indexURL + "I-43"

	get := func(uid, path string) *httptest.ResponseRecorder {
		t.Helper()
		req := httptest.NewRequest(http.MethodGet, path, nil)
		req = req.WithContext(auth.WithUser(req.Context(), auth.User{UID: uid, Email: uid + "@example.com"}))
		rec := httptest.NewRecorder()
		r.ServeHTTP(rec, req)
		return rec
	}

	index := get(fx.firebaseUID, indexURL)
	if index.Code != http.StatusOK || !bytes.Contains(index.Body.Bytes(), []byte(`"id":"I-43"`)) {
		t.Fatalf("index: status %d body %s", index.Code, index.Body.String())
	}
	if calls != 0 {
		t.Fatalf("index should not read GCS: %d storage calls", calls)
	}
	ok := get(fx.firebaseUID, imageURL)
	if ok.Code != http.StatusOK || !bytes.Equal(ok.Body.Bytes(), imageBytes) {
		t.Fatalf("figure delivery: status %d, length %d", ok.Code, ok.Body.Len())
	}
	if ok.Header().Get("Content-Type") != "image/png" ||
		ok.Header().Get("Cache-Control") != "private, no-store" ||
		ok.Header().Get("X-Content-Type-Options") != "nosniff" {
		t.Fatalf("unsafe media headers: %v", ok.Header())
	}
	if calls != 1 { t.Fatalf("expected single storage read, got %d", calls) }

	// No valid enrollment, invalid figure for the question, and a hidden
	// question must be rejected BEFORE accessing object storage.
	for _, scenario := range []struct {uid, path string}{
		{"not-enrolled-harrison-uid", imageURL},
		{fx.firebaseUID, indexURL + "II-60"},
	} {
		rec := get(scenario.uid, scenario.path)
		if rec.Code != http.StatusNotFound { t.Fatalf("unauthorized image: status %d", rec.Code) }
	}
	if calls != 1 { t.Fatalf("unauthorized request read storage (%d calls)", calls) }

	// Even if a GCS object is present, it must match the *question's* source.
	media.Metadata = map[string]string{
		"source_id": "HARRISON20E:III-191", "figure_id": "I-43", "edition": "20th",
	}
	wrong := get(fx.firebaseUID, imageURL)
	if wrong.Code != http.StatusServiceUnavailable || bytes.Contains(wrong.Body.Bytes(), imageBytes) {
		t.Fatalf("source-mismatched object delivered: status %d", wrong.Code)
	}

	// Protect the actual PNG bytes, not just the object-to-question metadata.
	media.Metadata = map[string]string{
		"source_id": "HARRISON20E:I-43",
		"figure_id": "I-43",
		"edition": "20th",
		"sha256": "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
	}
	badChecksum := get(fx.firebaseUID, imageURL)
	if badChecksum.Code != http.StatusServiceUnavailable || badChecksum.Header().Get("Content-Type") == "image/png" {
		t.Fatalf("tampered image object was served: %d", badChecksum.Code)
	}

	// Reject incorrectly sized/truncated objects before writing PNG headers.
	media.Metadata = imageMetadata
	media.Size = int64(len(imageBytes) + 10)
	truncated := get(fx.firebaseUID, imageURL)
	if truncated.Code != http.StatusServiceUnavailable || truncated.Header().Get("Content-Type") == "image/png" {
		t.Fatalf("truncated object delivered: status %d", truncated.Code)
	}
}

func TestHarrisonFigureRequiresQuestionLessonSameSubject(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	ctx := context.Background()
	t.Setenv("HARRISON_MEDIA_ENABLED", "true")
	t.Setenv("HARRISON_MEDIA_BUCKET", "staging-private-ci")
	if _, err := pool.Exec(ctx, "UPDATE courses SET slug=$1 WHERE id=$2", harrisonCourseSlug, fx.courseID); err != nil { t.Fatal(err) }
	if _, err := pool.Exec(ctx, `UPDATE questions SET source_type='MATERIAL_REFERENCIA_ADAPTADO',
		source_question_ref='HARRISON20E:I-43', editorial_status='APPROVED',
		review_status='VALIDADA', is_active=true WHERE id=$1`, fx.questionID); err != nil { t.Fatal(err) }
	// A bad/stale lesson_questions link cannot grant access across subjects.
	var otherSubject string
	if err := pool.QueryRow(ctx, "INSERT INTO subjects(course_id,title,position) VALUES ($1,'Foreign test subject',2) RETURNING id::text", fx.courseID).Scan(&otherSubject); err != nil { t.Fatal(err) }
	if _, err := pool.Exec(ctx, "UPDATE questions SET subject_id=$1::uuid WHERE id=$2", otherSubject, fx.questionID); err != nil { t.Fatal(err) }
	code, _ := doAuthedJSONAs(t, courseStudyRouter(pool), fx.firebaseUID, http.MethodGet,
		"/"+fx.courseID.String()+"/questions/"+fx.questionID.String()+"/figures/", nil)
	if code != http.StatusNotFound { t.Fatalf("cross-subject association must be rejected: got %d", code) }
}
