package httpserver

import (
	"archive/zip"
	"bytes"
	"context"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/luandev93/aprova/apps/api/internal/auth"
)

func TestHarrison22EStudentReaderRequiresPublication(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	fixture := seedStudyFixture(t, pool)
	router := harrison22eStudentRouter(pool)
	for _, endpoint := range []string{
		"/catalog",
		"/lessons/" + fixture.lessonID.String(),
		"/assets/05/fig_170-1_p1351.png",
	} {
		code, _ := doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodGet, endpoint, nil)
		if code != http.StatusNotFound {
			t.Fatalf("ungranted reader endpoint %s returned %d", endpoint, code)
		}
	}

	var moduleID, courseID uuid.UUID
	if err := pool.QueryRow(ctx, "SELECT id FROM modules WHERE slug='harrison-22e'").Scan(&moduleID); err != nil {
		t.Fatal(err)
	}
	if err := pool.QueryRow(ctx, "SELECT id FROM courses WHERE slug='harrison-22e-medicina'").Scan(&courseID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, "INSERT INTO user_module_access(user_id,module_id) VALUES($1,$2)", fixture.userID, moduleID); err != nil {
		t.Fatal(err)
	}
	var subjectID, lessonID uuid.UUID
	if err := pool.QueryRow(ctx,
		"INSERT INTO subjects(course_id,title,position) VALUES ($1,'Synthetic part',998) RETURNING id", courseID).
		Scan(&subjectID); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		// The source-index FK intentionally prevents accidental subject deletion.
		// Remove synthetic chapter metadata explicitly before the synthetic subject.
		if _, err := pool.Exec(context.Background(),
			"DELETE FROM harrison22e_chapter_index WHERE subject_id=$1", subjectID); err != nil {
			t.Errorf("delete synthetic chapter metadata: %v", err)
		}
		if _, err := pool.Exec(context.Background(),
			"DELETE FROM subjects WHERE id=$1", subjectID); err != nil {
			t.Errorf("delete synthetic subject: %v", err)
		}
	})
	lines := make([]string, 950)
	for i := range lines {
		lines[i] = "Private synthetic chapter"
	}
	lines[901] = "Unique target 901"
	lines[10] = "**FIGURA 501-1** Legenda sintética distante da imagem."
	lines[11] = ""
	lines[910] = "![FIGURA 501-1](imagens_parte_20/fig_501-1_p3904.png)"
	if err := pool.QueryRow(ctx,
		"INSERT INTO lessons(subject_id,title,content_markdown,position) VALUES ($1,'Synthetic lecture',$2,1) RETURNING id",
		subjectID, strings.Join(lines, "\n")).Scan(&lessonID); err != nil {
		t.Fatal(err)
	}
	// Editorial TOC metadata is visible, but no chapter body is marked segmented.
	if _, err := pool.Exec(ctx,
		"INSERT INTO harrison22e_chapter_index(course_id,subject_id,chapter_number,title,source_pdf_page,source_markdown_sha256) VALUES($1,$2,501,'Synthetic source chapter',3904,$3)",
		courseID, subjectID, strings.Repeat("a", 64)); err != nil {
		t.Fatal(err)
	}
	path := "/lessons/" + lessonID.String()
	code, _ := doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodGet, path, nil)
	if code != http.StatusNotFound {
		t.Fatalf("unpublished lesson accessible: %d", code)
	}
	code, _ = doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodGet, path+"?chapter=501", nil)
	if code != http.StatusNotFound {
		t.Fatalf("chapter navigation exposed before publication: %d", code)
	}
	code, _ = doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodPut, path+"/complete", nil)
	if code != http.StatusNotFound {
		t.Fatalf("unpublished lesson completion allowed: %d", code)
	}
	if _, err := pool.Exec(ctx, "UPDATE modules SET is_active=true WHERE id=$1", moduleID); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		_, _ = pool.Exec(context.Background(), "UPDATE modules SET is_active=false WHERE id=$1", moduleID)
	})
	code, _ = doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodGet, path, nil)
	if code != http.StatusNotFound {
		t.Fatalf("inactive publication gate failed: %d", code)
	}
	if _, err := pool.Exec(ctx, "UPDATE courses SET is_published=true WHERE id=$1", courseID); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		_, _ = pool.Exec(context.Background(), "UPDATE courses SET is_published=false WHERE id=$1", courseID)
	})

	code, catalog := doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodGet, "/catalog", nil)
	if code != http.StatusOK {
		t.Fatalf("authorized catalog: %d %v", code, catalog)
	}
	parts, ok := catalog["parts"].([]any)
	if !ok || len(parts) != 1 {
		t.Fatalf("expected synthetic part, got %v", parts)
	}
	toc, ok := parts[0].(map[string]any)["chapter_index"].([]any)
	if !ok || len(toc) != 1 {
		t.Fatalf("expected 1 unsegmented chapter index entry: %v", toc)
	}
	row := toc[0].(map[string]any)
	if row["number"] != float64(501) || row["source_page"] != float64(3904) ||
		row["title"] != "Synthetic source chapter" || row["body_verified"] != false {
		t.Fatalf("chapter metadata corrupted or incorrectly marked verified: %v", row)
	}
	firstPart, ok := parts[0].(map[string]any)
	if !ok {
		t.Fatalf("malformed part: %v", parts)
	}
	lessons, ok := firstPart["lessons"].([]any)
	if !ok || len(lessons) != 1 {
		t.Fatalf("expected one lesson: %v", firstPart)
	}
	if lessons[0].(map[string]any)["completed"] != false {
		t.Fatalf("new reading should not be complete")
	}
	code, completion := doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodPut, path+"/complete", nil)
	if code != http.StatusOK || completion["completed"] != true {
		t.Fatalf("completion request failed: %d %v", code, completion)
	}
	code, catalog = doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodGet, "/catalog", nil)
	if code != http.StatusOK {
		t.Fatalf("catalog after completion: %d", code)
	}
	lessons = catalog["parts"].([]any)[0].(map[string]any)["lessons"].([]any)
	if lessons[0].(map[string]any)["completed"] != true {
		t.Fatalf("completed reading not persisted in catalog: %v", lessons[0])
	}
	code, _ = doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodPut, path+"/complete", nil)
	if code != http.StatusOK {
		t.Fatalf("idempotent completion failed: %d", code)
	}
	var recorded int
	if err := pool.QueryRow(ctx, "SELECT count(*) FROM user_lesson_progress WHERE user_id=$1 AND lesson_id=$2", fixture.userID, lessonID).Scan(&recorded); err != nil {
		t.Fatal(err)
	}
	if recorded != 1 {
		t.Fatalf("duplicate completion records: %d", recorded)
	}
	code, completion = doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodDelete, path+"/complete", nil)
	if code != http.StatusOK || completion["completed"] != false {
		t.Fatalf("undo completion failed: %d %v", code, completion)
	}
	if err := pool.QueryRow(ctx, "SELECT count(*) FROM user_lesson_progress WHERE user_id=$1 AND lesson_id=$2", fixture.userID, lessonID).Scan(&recorded); err != nil {
		t.Fatal(err)
	}
	if recorded != 0 {
		t.Fatalf("completion not undone: %d", recorded)
	}
	code, _ = doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodPut, "/lessons/"+fixture.lessonID.String()+"/complete", nil)
	if code != http.StatusNotFound {
		t.Fatalf("foreign course completion allowed: %d", code)
	}

	code, reading := doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodGet, path+"?page=2", nil)
	if code != http.StatusOK || reading["page"] != float64(2) || reading["total_pages"] != float64(3) {
		t.Fatalf("page 2: %d %v", code, reading)
	}
	if !strings.Contains(reading["content_markdown"].(string), "Unique target 901") {
		t.Fatal("target text missing from last page")
	}
	captions, ok := reading["figure_captions"].(map[string]any)
	if !ok || !strings.Contains(captions["FIGURA 501-1"].(string), "Legenda sintética distante") {
		t.Fatalf("distant caption not associated with page's image: %v", reading["figure_captions"])
	}
	code, nav := doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodGet, path+"?chapter=501", nil)
	if code != http.StatusOK || nav["source_pdf_page"] != float64(3904) ||
		nav["approximate"] != true || nav["basis"] != "part_start_fallback" {
		t.Fatalf("invalid guarded chapter jump: %d %v", code, nav)
	}
	code, _ = doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodGet, path+"?chapter=502", nil)
	if code != http.StatusNotFound {
		t.Fatalf("foreign chapter linked to lesson: %d", code)
	}
	code, _ = doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodGet, path+"?chapter=abc", nil)
	if code != http.StatusBadRequest {
		t.Fatalf("invalid chapter accepted: %d", code)
	}
	code, found := doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodGet, path+"?find=Unique+target+901", nil)
	if code != http.StatusOK || found["page"] != float64(2) || found["line_index"] != float64(901) {
		t.Fatalf("full-text search: %d %v", code, found)
	}
	code, _ = doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodGet, path+"?page=999", nil)
	if code != http.StatusBadRequest {
		t.Fatalf("out-of-bound page: %d", code)
	}

	// Test the private media route end-to-end using a synthetic ZIP.
	// The original licensed PNGs never enter this test or GitHub.
	zipDir := t.TempDir()
	zipPath := filepath.Join(zipDir, "Harrison_22E_PTBR_parte2_de_4.zip")
	file, err := os.Create(zipPath)
	if err != nil {
		t.Fatal(err)
	}
	writer := zip.NewWriter(file)
	entry, err := writer.Create("imagens_parte_20/fig_501-1_p3904.png")
	if err != nil {
		t.Fatal(err)
	}
	pngData := []byte{137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3, 4}
	if _, err := entry.Write(pngData); err != nil {
		t.Fatal(err)
	}
	if err := writer.Close(); err != nil {
		t.Fatal(err)
	}
	if err := file.Close(); err != nil {
		t.Fatal(err)
	}
	t.Setenv("APROVA_HARRISON22E_ZIP_DIR", zipDir)
	mediaPath := "/assets/20/fig_501-1_p3904.png"
	code, _ = doAuthedJSONAs(t, router, "unassigned-synthetic-user", http.MethodGet, mediaPath, nil)
	if code != http.StatusNotFound {
		t.Fatalf("private media exposed to unassigned student: %d", code)
	}
	mediaReq := httptest.NewRequest(http.MethodGet, mediaPath, nil)
	mediaReq = mediaReq.WithContext(auth.WithUser(mediaReq.Context(), auth.User{
		UID: fixture.firebaseUID, Email: "synthetic@example.com",
	}))
	mediaRes := httptest.NewRecorder()
	router.ServeHTTP(mediaRes, mediaReq)
	if mediaRes.Code != http.StatusOK || !bytes.Equal(mediaRes.Body.Bytes(), pngData) {
		t.Fatalf("authorized private PNG not streamed correctly: status=%d", mediaRes.Code)
	}
	if mediaRes.Header().Get("Cache-Control") != "private, no-store" ||
		mediaRes.Header().Get("X-Content-Type-Options") != "nosniff" ||
		mediaRes.Header().Get("Content-Type") != "image/png" {
		t.Fatalf("private image response headers unsafe: %v", mediaRes.Header())
	}

	// Exercise the existing administrative permission API, not a direct SQL
	// revocation. It must leave unrelated courses, history and reading state intact.
	access := accessRouter(pool, nil)
	grantPath := "/users/" + fixture.userID.String() + "/modules"
	code, _ = doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodPut, path+"/complete", nil)
	if code != http.StatusOK {
		t.Fatalf("complete before revoke: %d", code)
	}
	code, _ = doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodPut, "/positions/"+lessonID.String(), map[string]any{"page": 2})
	if code != http.StatusOK {
		t.Fatalf("save before revoke: %d", code)
	}
	var otherModule uuid.UUID
	if err := pool.QueryRow(ctx, "SELECT module_id FROM courses WHERE id=$1", fixture.courseID).Scan(&otherModule); err != nil {
		t.Fatal(err)
	}
	code, _ = doAuthedJSONAs(t, access, fixture.firebaseUID, http.MethodPut, grantPath, map[string]any{"module_ids": []string{otherModule.String()}})
	if code != http.StatusOK {
		t.Fatalf("admin revoke: %d", code)
	}
	for _, endpoint := range []string{"/catalog", path, mediaPath, "/positions/" + lessonID.String()} {
		code, _ = doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodGet, endpoint, nil)
		if code != http.StatusNotFound {
			t.Fatalf("revoked route %s: %d", endpoint, code)
		}
	}
	code, _ = doAuthedJSONAs(t, access, fixture.firebaseUID, http.MethodPut, grantPath, map[string]any{"module_ids": []string{otherModule.String(), moduleID.String()}})
	if code != http.StatusOK {
		t.Fatalf("admin regrant: %d", code)
	}
	code, saved := doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodGet, "/positions/"+lessonID.String(), nil)
	if code != http.StatusOK || saved["page"] != float64(2) {
		t.Fatalf("position lost on revoke: %d %v", code, saved)
	}
	if err := pool.QueryRow(ctx, "SELECT count(*) FROM user_lesson_progress WHERE user_id=$1 AND lesson_id=$2", fixture.userID, lessonID).Scan(&recorded); err != nil {
		t.Fatal(err)
	}
	if recorded != 1 {
		t.Fatal("completion lost on revoke")
	}
	// Invalid IDs must fail atomically, preserving the grants just restored.
	code, _ = doAuthedJSONAs(t, access, fixture.firebaseUID, http.MethodPut, grantPath, map[string]any{"module_ids": []string{uuid.NewString()}})
	if code != http.StatusBadRequest {
		t.Fatalf("unknown module accepted: %d", code)
	}
	code, _ = doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodGet, path, nil)
	if code != http.StatusOK {
		t.Fatalf("invalid update erased access: %d", code)
	}

	// Neither a published non-Harrison course nor an arbitrary UUID should
	// be accepted as a Harrison-specific reading lesson.
	code, _ = doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodGet,
		"/lessons/"+fixture.lessonID.String(), nil)
	if code != http.StatusNotFound {
		t.Fatalf("foreign lesson accessible: %d", code)
	}
}

func TestHarrison22EMountPrecedence(t *testing.T) {
	pool := testPool(t)
	r := chi.NewRouter()
	r.Mount("/student/harrison-22e", harrison22eStudentRouter(pool))
	r.Mount("/student", studentExperienceRouter(pool))
	code, _ := doJSON(t, r, http.MethodGet, "/student/harrison-22e/catalog", nil)
	if code != http.StatusUnauthorized {
		t.Fatalf("specific student reader route was shadowed by the general student router: %d", code)
	}
}

func TestHarrison22EAdministrativeAccessNeverCreatesPurchase(t *testing.T) {
	pool := testPool(t)
	fixture := seedStudyFixture(t, pool)
	var moduleID uuid.UUID
	if err := pool.QueryRow(context.Background(), "SELECT id FROM modules WHERE slug='harrison-22e'").Scan(&moduleID); err != nil {
		t.Fatal(err)
	}
	requestID := uuid.NewString()
	code, _ := doAuthedJSONAs(t, http.HandlerFunc(createOrderHandler(pool)), fixture.firebaseUID, http.MethodPost, "/", map[string]any{"request_id": requestID, "module_id": moduleID.String(), "accept_legal": true})
	if code != http.StatusNotFound {
		t.Fatalf("administrative module accepted purchase: %d", code)
	}
	var count int
	if err := pool.QueryRow(context.Background(), "SELECT count(*) FROM purchase_orders WHERE id=$1", requestID).Scan(&count); err != nil {
		t.Fatal(err)
	}
	if count != 0 {
		t.Fatal("Harrison created an order")
	}
	r := chi.NewRouter()
	r.Get("/{courseSlug}", publicOfferHandler(pool))
	code, _ = doJSON(t, r, http.MethodGet, "/harrison-22e-medicina", nil)
	if code != http.StatusNotFound {
		t.Fatalf("Harrison advertised a purchase offer: %d", code)
	}
}
