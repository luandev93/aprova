package contentimport

import (
	"context"
	"os"
	"testing"

	"github.com/jackc/pgx/v5/pgxpool"
)

// testPool connects to a local Postgres for integration testing, skipping
// (not failing) when none is reachable — same pattern as httpserver's
// testPool in admin_test.go.
func testPool(t *testing.T) *pgxpool.Pool {
	t.Helper()

	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		dbURL = "postgresql://aprova:aprova@localhost:5432/aprova?sslmode=disable"
	}

	pool, err := pgxpool.New(context.Background(), dbURL)
	if err != nil {
		t.Skipf("no local postgres available: %v", err)
	}
	if err := pool.Ping(context.Background()); err != nil {
		pool.Close()
		t.Skipf("no local postgres available: %v", err)
	}

	t.Cleanup(pool.Close)
	return pool
}

func validQuestion() Question {
	return Question{
		Statement: "Questão válida",
		Options: []Option{
			{Body: "A", Position: 1},
			{Body: "B", Position: 2, IsCorrect: true},
			{Body: "C", Position: 3},
			{Body: "D", Position: 4},
			{Body: "E", Position: 5},
		},
	}
}

func validPayload() Payload {
	question := validQuestion()
	question.Source = &Source{SourceType: "INEDITA_APROVA_VALIDADA"}
	question.Difficulty = "MEDIO"
	question.ReviewStatus = "VALIDADA"
	question.TopicKeys = []string{"topico-1"}
	return Payload{
		SchemaVersion: CurrentSchemaVersion,
		Course: Course{Title: "Curso", Slug: "curso"},
		Subjects: []Subject{{
			Title:    "Disciplina",
			Position: 1,
			Topics:   []Topic{{Key: "topico-1", Title: "Tópico 1", Position: 1}},
			Lessons: []Lesson{{
				Title:           "Aula 1",
				Position:        1,
				ContentMarkdown: "# Teoria\n\nConteúdo válido.",
				TopicKeys:       []string{"topico-1"},
				Questions:       []Question{question},
			}},
		}},
	}
}

func validV2Payload() Payload {
	return Payload{
		SchemaVersion: 2,
		Course: Course{Title: "Curso V2", Slug: "curso-v2"},
		Subjects: []Subject{{
			Title: "Disciplina", Position: 1,
			Lessons: []Lesson{{Title: "Aula", Position: 1, ContentMarkdown: "Teoria", Questions: []Question{validQuestion()}}},
		}},
	}
}

func validV1Payload() Payload {
	return Payload{
		SchemaVersion: 1,
		Course: Course{Title: "Curso V1", Slug: "curso-v1"},
		Subjects: []Subject{{
			Title:     "Disciplina",
			Position:  1,
			Questions: []Question{validQuestion()},
		}},
	}
}

func TestValidateAcceptsValidPayload(t *testing.T) {
	if err := Validate(validPayload()); err != nil {
		t.Fatalf("valid payload rejected: %v", err)
	}
}

func TestValidateAcceptsLegacyV1Payload(t *testing.T) {
	if err := Validate(validV1Payload()); err != nil {
		t.Fatalf("valid v1 payload rejected: %v", err)
	}
}

func TestValidateAcceptsLegacyV2Payload(t *testing.T) {
	if err := Validate(validV2Payload()); err != nil {
		t.Fatalf("valid v2 payload rejected: %v", err)
	}
}

func TestValidateRejectsWrongOptionCount(t *testing.T) {
	payload := validPayload()
	payload.Subjects[0].Lessons[0].Questions[0].Options = payload.Subjects[0].Lessons[0].Questions[0].Options[:4]
	if err := Validate(payload); err == nil {
		t.Fatal("expected option-count validation error")
	}
}

func TestValidateRejectsMultipleCorrectOptions(t *testing.T) {
	payload := validPayload()
	payload.Subjects[0].Lessons[0].Questions[0].Options[0].IsCorrect = true
	if err := Validate(payload); err == nil {
		t.Fatal("expected multiple-correct validation error")
	}
}

func TestValidateRejectsDuplicateSubjectPosition(t *testing.T) {
	payload := validPayload()
	payload.Subjects = append(payload.Subjects, Subject{
		Title:    "Outra",
		Position: 1,
		Lessons: []Lesson{{
			Title:           "Aula",
			Position:        1,
			ContentMarkdown: "Teoria",
			Questions:       []Question{validQuestion()},
		}},
	})
	if err := Validate(payload); err == nil {
		t.Fatal("expected duplicate-position validation error")
	}
}

func TestValidateRejectsEmptyLessonContent(t *testing.T) {
	payload := validPayload()
	payload.Subjects[0].Lessons[0].ContentMarkdown = "   "
	if err := Validate(payload); err == nil {
		t.Fatal("expected empty-lesson-content validation error")
	}
}

func TestValidateRejectsLessonWithoutQuestions(t *testing.T) {
	payload := validPayload()
	payload.Subjects[0].Lessons[0].Questions = nil
	if err := Validate(payload); err == nil {
		t.Fatal("expected lesson-question validation error")
	}
}

func TestValidateV3RejectsUnknownQuestionTopic(t *testing.T) {
	payload := validPayload()
	payload.Subjects[0].Lessons[0].Questions[0].TopicKeys = []string{"inexistente"}
	if err := Validate(payload); err == nil {
		t.Fatal("expected unknown-topic validation error")
	}
}

func TestValidateV3RejectsInvalidDifficulty(t *testing.T) {
	payload := validPayload()
	payload.Subjects[0].Lessons[0].Questions[0].Difficulty = "MUITO_FACIL"
	if err := Validate(payload); err == nil {
		t.Fatal("expected difficulty validation error")
	}
}

func TestValidateV3RejectsMissingSource(t *testing.T) {
	payload := validPayload()
	payload.Subjects[0].Lessons[0].Questions[0].Source = nil
	if err := Validate(payload); err == nil {
		t.Fatal("expected source validation error")
	}
}

func TestValidateV3RejectsTopicCycleAtImportBoundary(t *testing.T) {
	payload := validPayload()
	payload.Subjects[0].Topics = []Topic{
		{Key: "a", ParentKey: "b", Title: "A", Position: 1},
		{Key: "b", ParentKey: "a", Title: "B", Position: 2},
	}
	payload.Subjects[0].Lessons[0].TopicKeys = []string{"a"}
	payload.Subjects[0].Lessons[0].Questions[0].TopicKeys = []string{"a"}
	if err := Validate(payload); err == nil {
		t.Fatal("expected cyclic hierarchy validation error")
	}
}

// TestImportReplacePreservesPublishedState guards against a production
// incident: manifests always ship is_published: false (a fresh import must
// never auto-publish), so a -replace re-import used to silently unpublish
// an already-live course, since it deleted and recreated the course row
// straight from the manifest. Import must instead treat is_published as
// operator-owned state (set via the admin UI, not the manifest) and carry
// it across a replace, the same way it already carries module_id.
func TestImportReplacePreservesPublishedState(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	// A published course must have a module (courses_published_requires_module),
	// same as every real manifest.
	moduleSlug := "test-replace-publish-module"
	if _, err := pool.Exec(ctx, `INSERT INTO modules (name, slug) VALUES ('Módulo teste', $1) ON CONFLICT (slug) DO NOTHING`, moduleSlug); err != nil {
		t.Fatalf("seed module: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM modules WHERE slug = $1`, moduleSlug) })

	payload := validPayload()
	payload.Course.Slug = "test-replace-publish"
	payload.Course.ModuleSlug = moduleSlug
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = $1`, payload.Course.Slug) })

	if _, err := Import(ctx, pool, payload, false); err != nil {
		t.Fatalf("initial import: %v", err)
	}

	// Simulate an operator publishing the course later via the admin UI —
	// the exact state a content refresh must not clobber.
	if _, err := pool.Exec(ctx, `UPDATE courses SET is_published = true WHERE slug = $1`, payload.Course.Slug); err != nil {
		t.Fatalf("publish course: %v", err)
	}

	// Re-import with -replace, exactly like a routine content refresh. The
	// manifest itself still says is_published: false (validPayload's zero
	// value), matching every real generator's output.
	if _, err := Import(ctx, pool, payload, true); err != nil {
		t.Fatalf("replace import: %v", err)
	}

	var isPublished bool
	if err := pool.QueryRow(ctx, `SELECT is_published FROM courses WHERE slug = $1`, payload.Course.Slug).Scan(&isPublished); err != nil {
		t.Fatalf("read course: %v", err)
	}
	if !isPublished {
		t.Fatal("replace unpublished an already-published course")
	}
}


func TestImportV3ReusesEquivalentQuestionSource(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	const (
		firstSlug  = "test-source-reuse-a"
		secondSlug = "test-source-reuse-b"
		sourceRef  = "TEST-SOURCE-REUSE-Q01"
		sourceURL  = "https://example.invalid/test-source-reuse-q01"
	)
	for _, slug := range []string{firstSlug, secondSlug} {
		pool.Exec(ctx, `DELETE FROM courses WHERE slug = $1`, slug)
	}
	pool.Exec(ctx, `DELETE FROM question_sources WHERE source_type = 'OFICIAL_IGEDUC' AND COALESCE(question_ref, '') = $1 AND COALESCE(source_url, '') = $2`, sourceRef, sourceURL)
	t.Cleanup(func() {
		for _, slug := range []string{firstSlug, secondSlug} {
			pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = $1`, slug)
		}
		pool.Exec(context.Background(), `DELETE FROM question_sources WHERE source_type = 'OFICIAL_IGEDUC' AND COALESCE(question_ref, '') = $1 AND COALESCE(source_url, '') = $2`, sourceRef, sourceURL)
	})

	year := int32(2025)
	source := &Source{
		SourceType:       "OFICIAL_IGEDUC",
		Board:            "IGEDUC",
		ExamTitle:        "Prova de teste",
		Organization:     "Órgão de teste",
		Role:             "Auxiliar Administrativo",
		ExamYear:         &year,
		QuestionRef:      sourceRef,
		SourceURL:        sourceURL,
		DefinitiveAnswer: "B",
		Notes:            "metadados estáveis",
	}

	first := validPayload()
	first.Course.Slug = firstSlug
	first.Subjects[0].Lessons[0].Questions[0].Source = source
	if _, err := Import(ctx, pool, first, false); err != nil {
		t.Fatalf("first import: %v", err)
	}

	second := validPayload()
	second.Course.Slug = secondSlug
	second.Subjects[0].Lessons[0].Questions[0].Source = source
	if _, err := Import(ctx, pool, second, false); err != nil {
		t.Fatalf("second import with equivalent source: %v", err)
	}

	var sourceCount int
	if err := pool.QueryRow(ctx, `
		SELECT COUNT(*)
		FROM question_sources
		WHERE source_type = 'OFICIAL_IGEDUC'
		  AND COALESCE(question_ref, '') = $1
		  AND COALESCE(source_url, '') = $2
	`, sourceRef, sourceURL).Scan(&sourceCount); err != nil {
		t.Fatalf("count source rows: %v", err)
	}
	if sourceCount != 1 {
		t.Fatalf("expected one shared source row, got %d", sourceCount)
	}
}

func TestImportV3RejectsDivergentQuestionSourceWithoutMutation(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	const (
		firstSlug  = "test-source-divergence-a"
		secondSlug = "test-source-divergence-b"
		sourceRef  = "TEST-SOURCE-DIVERGENCE-Q01"
		sourceURL  = "https://example.invalid/test-source-divergence-q01"
	)
	for _, slug := range []string{firstSlug, secondSlug} {
		pool.Exec(ctx, `DELETE FROM courses WHERE slug = $1`, slug)
	}
	pool.Exec(ctx, `DELETE FROM question_sources WHERE source_type = 'OFICIAL_IGEDUC' AND COALESCE(question_ref, '') = $1 AND COALESCE(source_url, '') = $2`, sourceRef, sourceURL)
	t.Cleanup(func() {
		for _, slug := range []string{firstSlug, secondSlug} {
			pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = $1`, slug)
		}
		pool.Exec(context.Background(), `DELETE FROM question_sources WHERE source_type = 'OFICIAL_IGEDUC' AND COALESCE(question_ref, '') = $1 AND COALESCE(source_url, '') = $2`, sourceRef, sourceURL)
	})

	original := &Source{
		SourceType:       "OFICIAL_IGEDUC",
		Board:            "IGEDUC",
		ExamTitle:        "Título original",
		Organization:     "Órgão original",
		Role:             "Auxiliar Administrativo",
		QuestionRef:      sourceRef,
		SourceURL:        sourceURL,
		DefinitiveAnswer: "B",
		Notes:            "não alterar",
	}
	first := validPayload()
	first.Course.Slug = firstSlug
	first.Subjects[0].Lessons[0].Questions[0].Source = original
	if _, err := Import(ctx, pool, first, false); err != nil {
		t.Fatalf("seed source: %v", err)
	}

	divergent := *original
	divergent.ExamTitle = "Título divergente"
	divergent.Notes = "tentativa de sobrescrita"
	second := validPayload()
	second.Course.Slug = secondSlug
	second.Subjects[0].Lessons[0].Questions[0].Source = &divergent

	if _, err := Import(ctx, pool, second, false); err == nil {
		t.Fatal("expected divergent source metadata to abort import")
	}

	var secondCourseCount int
	if err := pool.QueryRow(ctx, `SELECT COUNT(*) FROM courses WHERE slug = $1`, secondSlug).Scan(&secondCourseCount); err != nil {
		t.Fatalf("check rolled-back course: %v", err)
	}
	if secondCourseCount != 0 {
		t.Fatalf("divergent import left %d course row(s); expected rollback", secondCourseCount)
	}

	var examTitle, notes string
	if err := pool.QueryRow(ctx, `
		SELECT COALESCE(exam_title, ''), COALESCE(notes, '')
		FROM question_sources
		WHERE source_type = 'OFICIAL_IGEDUC'
		  AND COALESCE(question_ref, '') = $1
		  AND COALESCE(source_url, '') = $2
	`, sourceRef, sourceURL).Scan(&examTitle, &notes); err != nil {
		t.Fatalf("read preserved source: %v", err)
	}
	if examTitle != original.ExamTitle || notes != original.Notes {
		t.Fatalf("existing source mutated: title=%q notes=%q", examTitle, notes)
	}
}
