package httpserver

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"

	"github.com/luandev93/aprova/apps/api/internal/db/sqlc"
)

// doJSONList is doJSON's counterpart for endpoints that return a JSON array
// on success (list endpoints don't wrap results in an object).
func doJSONList(t *testing.T, h http.Handler, method, path string) (int, []map[string]any) {
	t.Helper()

	req := httptest.NewRequest(method, path, nil)
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)

	if rec.Body.Len() == 0 {
		return rec.Code, nil
	}

	var out []map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &out); err != nil {
		t.Fatalf("decode response body %q: %v", rec.Body.String(), err)
	}
	return rec.Code, out
}

// seedStudyFixture creates a published course, one subject, and one question
// with two options (one correct) through the admin router, returning the IDs
// the study endpoints need.
func seedStudyFixture(t *testing.T, admin http.Handler) (courseID, subjectID, questionID string, options []map[string]any) {
	t.Helper()

	code, course := doJSON(t, admin, http.MethodPost, "/courses", map[string]any{
		"title":        "INSS 2026",
		"slug":         fmt.Sprintf("inss-study-%d", os.Getpid()),
		"description":  "Preparatório para o INSS",
		"is_published": true,
	})
	if code != http.StatusCreated {
		t.Fatalf("create course: want 201, got %d (%v)", code, course)
	}
	courseID = course["id"].(string)
	t.Cleanup(func() {
		doJSON(t, admin, http.MethodDelete, "/courses/"+courseID, nil)
	})

	code, subject := doJSON(t, admin, http.MethodPost, "/courses/"+courseID+"/subjects", map[string]any{
		"title":    "Direito Previdenciário",
		"position": 1,
	})
	if code != http.StatusCreated {
		t.Fatalf("create subject: want 201, got %d (%v)", code, subject)
	}
	subjectID = subject["id"].(string)

	code, question := doJSON(t, admin, http.MethodPost,
		"/courses/"+courseID+"/subjects/"+subjectID+"/questions",
		map[string]any{
			"statement":   "Qual o prazo de carência do auxílio-doença?",
			"explanation": "Regra geral: 12 contribuições mensais.",
			"options": []map[string]any{
				{"body": "12 meses", "is_correct": true, "position": 1},
				{"body": "6 meses", "is_correct": false, "position": 2},
			},
		})
	if code != http.StatusCreated {
		t.Fatalf("create question: want 201, got %d (%v)", code, question)
	}
	questionID = question["id"].(string)
	options, _ = anySliceToMaps(question["options"])
	return courseID, subjectID, questionID, options
}

func anySliceToMaps(v any) ([]map[string]any, bool) {
	raw, ok := v.([]any)
	if !ok {
		return nil, false
	}
	out := make([]map[string]any, 0, len(raw))
	for _, item := range raw {
		m, ok := item.(map[string]any)
		if !ok {
			return nil, false
		}
		out = append(out, m)
	}
	return out, true
}

func TestStudySubjectsRequirePublishedCourse(t *testing.T) {
	pool := testPool(t)
	q := sqlc.New(pool)
	admin := adminRouter(pool, q)
	study := studyRouter(q)

	code, course := doJSON(t, admin, http.MethodPost, "/courses", map[string]any{
		"title":        "Curso não publicado",
		"slug":         fmt.Sprintf("draft-%d", os.Getpid()),
		"description":  "",
		"is_published": false,
	})
	if code != http.StatusCreated {
		t.Fatalf("create course: want 201, got %d (%v)", code, course)
	}
	courseID := course["id"].(string)
	t.Cleanup(func() {
		doJSON(t, admin, http.MethodDelete, "/courses/"+courseID, nil)
	})

	code, body := doJSON(t, study, http.MethodGet, "/courses/"+courseID+"/subjects", nil)
	if code != http.StatusNotFound {
		t.Fatalf("unpublished course subjects: want 404, got %d (%v)", code, body)
	}
}

func TestStudySubjectDetail(t *testing.T) {
	pool := testPool(t)
	q := sqlc.New(pool)
	admin := adminRouter(pool, q)
	study := studyRouter(q)

	_, subjectID, _, _ := seedStudyFixture(t, admin)

	code, subject := doJSON(t, study, http.MethodGet, "/subjects/"+subjectID, nil)
	if code != http.StatusOK {
		t.Fatalf("get study subject: want 200, got %d (%v)", code, subject)
	}
	if subject["title"] != "Direito Previdenciário" {
		t.Fatalf("want subject title, got %v", subject)
	}

	code, body := doJSON(t, study, http.MethodGet, "/subjects/00000000-0000-0000-0000-000000000000", nil)
	if code != http.StatusNotFound {
		t.Fatalf("unknown subject: want 404, got %d (%v)", code, body)
	}
}

// TestStudyQuestionsHideAnswerKey is the core regression guard: the
// student-facing question list must never expose is_correct or the
// pedagogical explanation before the student answers.
func TestStudyQuestionsHideAnswerKey(t *testing.T) {
	pool := testPool(t)
	q := sqlc.New(pool)
	admin := adminRouter(pool, q)
	study := studyRouter(q)

	courseID, subjectID, _, _ := seedStudyFixture(t, admin)

	code, subjects := doJSONList(t, study, http.MethodGet, "/courses/"+courseID+"/subjects")
	if code != http.StatusOK {
		t.Fatalf("list subjects: want 200, got %d", code)
	}
	found := false
	for _, s := range subjects {
		if s["id"] == subjectID {
			found = true
		}
	}
	if !found {
		t.Fatalf("expected subject %s in study subjects list, got %v", subjectID, subjects)
	}

	code, questions := doJSONList(t, study, http.MethodGet, "/subjects/"+subjectID+"/questions")
	if code != http.StatusOK {
		t.Fatalf("list study questions: want 200, got %d", code)
	}
	if len(questions) != 1 {
		t.Fatalf("want 1 question, got %d (%v)", len(questions), questions)
	}
	question := questions[0]
	if _, has := question["explanation"]; has {
		t.Fatalf("study question list must not include explanation before answering: %v", question)
	}
	options, ok := anySliceToMaps(question["options"])
	if !ok || len(options) != 2 {
		t.Fatalf("want 2 options, got %v", question["options"])
	}
	for _, opt := range options {
		if _, has := opt["is_correct"]; has {
			t.Fatalf("study question options must not include is_correct: %v", opt)
		}
	}
}

func TestStudyAnswerGrading(t *testing.T) {
	pool := testPool(t)
	q := sqlc.New(pool)
	admin := adminRouter(pool, q)
	study := studyRouter(q)

	_, _, questionID, options := seedStudyFixture(t, admin)

	var correctOptionID, wrongOptionID string
	for _, opt := range options {
		if opt["is_correct"].(bool) {
			correctOptionID = opt["id"].(string)
		} else {
			wrongOptionID = opt["id"].(string)
		}
	}
	if correctOptionID == "" || wrongOptionID == "" {
		t.Fatalf("fixture missing correct/wrong option: %v", options)
	}

	code, result := doJSON(t, study, http.MethodPost, "/questions/"+questionID+"/answer",
		map[string]any{"option_id": correctOptionID})
	if code != http.StatusOK {
		t.Fatalf("answer correct option: want 200, got %d (%v)", code, result)
	}
	if result["correct"] != true {
		t.Fatalf("want correct=true, got %v", result)
	}
	if result["correct_option_id"] != correctOptionID {
		t.Fatalf("want correct_option_id=%s, got %v", correctOptionID, result["correct_option_id"])
	}
	if result["explanation"] == "" || result["explanation"] == nil {
		t.Fatalf("want explanation revealed after answering, got %v", result)
	}

	code, result = doJSON(t, study, http.MethodPost, "/questions/"+questionID+"/answer",
		map[string]any{"option_id": wrongOptionID})
	if code != http.StatusOK {
		t.Fatalf("answer wrong option: want 200, got %d (%v)", code, result)
	}
	if result["correct"] != false {
		t.Fatalf("want correct=false, got %v", result)
	}
	if result["correct_option_id"] != correctOptionID {
		t.Fatalf("correct_option_id must be the real answer regardless of what was submitted: got %v", result)
	}

	// An option UUID that exists but doesn't belong to this question must be
	// rejected, not silently graded.
	code, result = doJSON(t, study, http.MethodPost, "/questions/"+questionID+"/answer",
		map[string]any{"option_id": "00000000-0000-0000-0000-000000000000"})
	if code != http.StatusBadRequest {
		t.Fatalf("answer with unrelated option id: want 400, got %d (%v)", code, result)
	}
}
