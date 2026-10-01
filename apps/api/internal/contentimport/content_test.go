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


func TestImportReusesIdenticalQuestionSourceWithoutUpdatingIt(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	payload := validPayload()
	payload.Course.Slug = "test-source-reuse"
	source := &Source{
		SourceType:  "OFICIAL_IGEDUC",
		Board:       "IGEDUC",
		ExamTitle:   "Prova teste",
		Organization:"Orgao teste",
		Role:        "Auxiliar Administrativo",
		QuestionRef: "Q-REUSE-001",
		SourceURL:   "https://example.invalid/q-reuse-001",
	}
	payload.Subjects[0].Lessons[0].Questions[0].Source = source
	second := payload.Subjects[0].Lessons[0].Questions[0]
	second.Statement = "Outra questão válida"
	second.Source = &Source{
		SourceType:  source.SourceType,
		Board:       source.Board,
		ExamTitle:   source.ExamTitle,
		Organization:source.Organization,
		Role:        source.Role,
		QuestionRef: source.QuestionRef,
		SourceURL:   source.SourceURL,
	}
	payload.Subjects[0].Lessons[0].Questions = append(payload.Subjects[0].Lessons[0].Questions, second)

	t.Cleanup(func() {
		pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = $1`, payload.Course.Slug)
		pool.Exec(context.Background(), `DELETE FROM question_sources WHERE source_type = $1 AND COALESCE(question_ref, '') = $2 AND COALESCE(source_url, '') = $3`,
			source.SourceType, source.QuestionRef, source.SourceURL)
	})

	if _, err := Import(ctx, pool, payload, false); err != nil {
		t.Fatalf("import with identical shared source: %v", err)
	}

	var count int
	if err := pool.QueryRow(ctx, `
		SELECT count(*)
		FROM question_sources
		WHERE source_type = $1
		  AND COALESCE(question_ref, '') = $2
		  AND COALESCE(source_url, '') = $3
	`, source.SourceType, source.QuestionRef, source.SourceURL).Scan(&count); err != nil {
		t.Fatalf("count shared source rows: %v", err)
	}
	if count != 1 {
		t.Fatalf("expected exactly one shared source row, got %d", count)
	}
}

func TestImportRejectsDivergentQuestionSourceWithoutOverwritingExistingMetadata(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	const (
		sourceType  = "OFICIAL_IGEDUC"
		questionRef = "Q-COLLISION-001"
		sourceURL   = "https://example.invalid/q-collision-001"
	)
	if _, err := pool.Exec(ctx, `
		INSERT INTO question_sources
			(source_type, board, exam_title, organization, role, question_ref, source_url, notes)
		VALUES ($1, 'IGEDUC', 'Prova original', 'Orgao original', 'Auxiliar Administrativo', $2, $3, 'metadado original')
		ON CONFLICT (source_type, (COALESCE(question_ref, '')), (COALESCE(source_url, '')))
		DO UPDATE SET board='IGEDUC', exam_title='Prova original', organization='Orgao original',
			role='Auxiliar Administrativo', notes='metadado original'
	`, sourceType, questionRef, sourceURL); err != nil {
		t.Fatalf("seed source: %v", err)
	}
	t.Cleanup(func() {
		pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = 'test-source-collision'`)
		pool.Exec(context.Background(), `DELETE FROM question_sources WHERE source_type = $1 AND COALESCE(question_ref, '') = $2 AND COALESCE(source_url, '') = $3`,
			sourceType, questionRef, sourceURL)
	})

	payload := validPayload()
	payload.Course.Slug = "test-source-collision"
	payload.Subjects[0].Lessons[0].Questions[0].Source = &Source{
		SourceType:   sourceType,
		Board:        "IGEDUC",
		ExamTitle:    "Prova divergente",
		Organization: "Orgao original",
		Role:         "Auxiliar Administrativo",
		QuestionRef:  questionRef,
		SourceURL:    sourceURL,
		Notes:        "tentativa de sobrescrita",
	}

	if _, err := Import(ctx, pool, payload, false); err == nil {
		t.Fatal("expected divergent source metadata collision to abort import")
	}

	var examTitle, notes string
	if err := pool.QueryRow(ctx, `
		SELECT COALESCE(exam_title, ''), COALESCE(notes, '')
		FROM question_sources
		WHERE source_type = $1
		  AND COALESCE(question_ref, '') = $2
		  AND COALESCE(source_url, '') = $3
	`, sourceType, questionRef, sourceURL).Scan(&examTitle, &notes); err != nil {
		t.Fatalf("read source after rejected import: %v", err)
	}
	if examTitle != "Prova original" || notes != "metadado original" {
		t.Fatalf("existing source metadata was altered: exam_title=%q notes=%q", examTitle, notes)
	}

	var courseCount int
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM courses WHERE slug = 'test-source-collision'`).Scan(&courseCount); err != nil {
		t.Fatalf("check rollback: %v", err)
	}
	if courseCount != 0 {
		t.Fatalf("expected transaction rollback to remove new course, found %d row(s)", courseCount)
	}
}


func TestImportAuthorialSharedSourceDoesNotOverwriteExistingMetadata(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	const sourceType = "INEDITA_APROVA_VALIDADA"
	if _, err := pool.Exec(ctx, `
		INSERT INTO question_sources (source_type, notes)
		VALUES ($1, 'nota legada preservada')
		ON CONFLICT (source_type, (COALESCE(question_ref, '')), (COALESCE(source_url, '')))
		DO UPDATE SET notes = 'nota legada preservada'
	`, sourceType); err != nil {
		t.Fatalf("seed shared authorial source: %v", err)
	}
	t.Cleanup(func() {
		pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = 'test-authorial-source-safe'`)
	})

	payload := validPayload()
	payload.Course.Slug = "test-authorial-source-safe"
	payload.Subjects[0].Lessons[0].Questions[0].Source = &Source{
		SourceType: sourceType,
		Notes:      "nota editorial nova que nao pode sobrescrever a fonte compartilhada",
	}
	second := payload.Subjects[0].Lessons[0].Questions[0]
	second.Statement = "Segunda questão autoral válida"
	second.Source = &Source{
		SourceType: sourceType,
		Notes:      "outra nota editorial por questao",
	}
	payload.Subjects[0].Lessons[0].Questions = append(payload.Subjects[0].Lessons[0].Questions, second)

	if _, err := Import(ctx, pool, payload, false); err != nil {
		t.Fatalf("import authorial questions sharing blank source identity: %v", err)
	}

	var notes string
	if err := pool.QueryRow(ctx, `
		SELECT COALESCE(notes, '')
		FROM question_sources
		WHERE source_type = $1
		  AND COALESCE(question_ref, '') = ''
		  AND COALESCE(source_url, '') = ''
	`, sourceType).Scan(&notes); err != nil {
		t.Fatalf("read shared authorial source: %v", err)
	}
	if notes != "nota legada preservada" {
		t.Fatalf("shared authorial source metadata was overwritten: notes=%q", notes)
	}

	var distinctSources int
	if err := pool.QueryRow(ctx, `
		SELECT count(DISTINCT q.source_id)
		FROM questions q
		JOIN subjects s ON s.id = q.subject_id
		JOIN courses c ON c.id = s.course_id
		WHERE c.slug = 'test-authorial-source-safe'
	`).Scan(&distinctSources); err != nil {
		t.Fatalf("count imported authorial sources: %v", err)
	}
	if distinctSources != 1 {
		t.Fatalf("expected imported authorial questions to reuse one shared source, got %d", distinctSources)
	}
}


func TestImportExistingSlugWithoutReplacePreservesExistingTree(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	payload := validPayload()
	payload.Course.Slug = "test-existing-slug-no-replace"
	payload.Course.Title = "Curso original"
	payload.Subjects[0].Lessons[0].Questions[0].Statement = "Questão original preservada"
	t.Cleanup(func() {
		pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = $1`, payload.Course.Slug)
	})

	if _, err := Import(ctx, pool, payload, false); err != nil {
		t.Fatalf("initial import: %v", err)
	}

	second := validPayload()
	second.Course.Slug = payload.Course.Slug
	second.Course.Title = "Curso que nao pode sobrescrever"
	second.Subjects[0].Lessons[0].Questions[0].Statement = "Questão que nao pode sobrescrever"

	if _, err := Import(ctx, pool, second, false); err == nil {
		t.Fatal("expected existing slug without replace to be rejected")
	}

	var title, statement string
	if err := pool.QueryRow(ctx, `
		SELECT c.title, q.statement
		FROM courses c
		JOIN subjects s ON s.course_id = c.id
		JOIN questions q ON q.subject_id = s.id
		WHERE c.slug = $1
		LIMIT 1
	`, payload.Course.Slug).Scan(&title, &statement); err != nil {
		t.Fatalf("read preserved course tree: %v", err)
	}
	if title != "Curso original" || statement != "Questão original preservada" {
		t.Fatalf("existing course changed after rejected import: title=%q statement=%q", title, statement)
	}
}

func TestImportMissingModuleRollsBackWithoutCreatingCourse(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	payload := validPayload()
	payload.Course.Slug = "test-missing-module"
	payload.Course.ModuleSlug = "module-that-must-not-exist-for-contentimport-test"
	t.Cleanup(func() {
		pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = $1`, payload.Course.Slug)
	})

	if _, err := Import(ctx, pool, payload, false); err == nil {
		t.Fatal("expected missing module to abort import")
	}

	var count int
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM courses WHERE slug = $1`, payload.Course.Slug).Scan(&count); err != nil {
		t.Fatalf("check course after missing-module failure: %v", err)
	}
	if count != 0 {
		t.Fatalf("missing-module failure left %d course row(s)", count)
	}
}


func TestValidateAcceptsCompleteExamWeights(t *testing.T) {
	payload := validPayload()
	payload.Subjects = []Subject{
		payload.Subjects[0],
		{
			Title:    "Disciplina 2",
			Position: 2,
			Topics:   []Topic{{Key: "t2", Title: "T2", Position: 1}},
			Lessons: []Lesson{{
				Title:           "Aula 2",
				Position:        1,
				ContentMarkdown: "Teoria",
				TopicKeys:       []string{"t2"},
				Questions: []Question{func() Question {
					q := validQuestion()
					q.Source = &Source{SourceType: "INEDITA_APROVA_VALIDADA"}
					q.Difficulty = "MEDIO"
					q.ReviewStatus = "VALIDADA"
					q.TopicKeys = []string{"t2"}
					return q
				}()},
			}},
		},
	}
	w1, w2 := 40.0, 60.0
	payload.Subjects[0].ExamWeightPercent = &w1
	payload.Subjects[1].ExamWeightPercent = &w2
	if err := Validate(payload); err != nil {
		t.Fatalf("valid weighted payload rejected: %v", err)
	}
}

func TestValidateRejectsPartialExamWeights(t *testing.T) {
	payload := validPayload()
	payload.Subjects = append(payload.Subjects, payload.Subjects[0])
	payload.Subjects[1].Title = "Disciplina 2"
	payload.Subjects[1].Position = 2
	w := 100.0
	payload.Subjects[0].ExamWeightPercent = &w
	if err := Validate(payload); err == nil {
		t.Fatal("expected partial exam weights to be rejected")
	}
}

func TestValidateRejectsExamWeightsNotSummingTo100(t *testing.T) {
	payload := validPayload()
	w := 90.0
	payload.Subjects[0].ExamWeightPercent = &w
	if err := Validate(payload); err == nil {
		t.Fatal("expected exam weights not summing to 100 to be rejected")
	}
}
