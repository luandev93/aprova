package contentimport

import (
	"context"
	"testing"

	"github.com/jackc/pgx/v5/pgxpool"
)

func validChallengeQuestion() Question {
	q := validQuestion()
	q.Explanation = "Porque sim."
	q.Difficulty = "DIFICIL"
	return q
}

func validChallengePayload(courseSlug, subjectTitle string) ChallengePayload {
	return ChallengePayload{
		CourseSlug: courseSlug,
		Batches: []ChallengeBatch{{
			SubjectTitle: subjectTitle,
			Questions:    []Question{validChallengeQuestion()},
		}},
	}
}

func TestValidateChallengeAcceptsValidPayload(t *testing.T) {
	if err := ValidateChallenge(validChallengePayload("curso", "Disciplina")); err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
}

func TestValidateChallengeRejectsMissingCourseSlug(t *testing.T) {
	payload := validChallengePayload("", "Disciplina")
	if err := ValidateChallenge(payload); err == nil {
		t.Fatal("expected error for missing course_slug")
	}
}

func TestValidateChallengeRejectsEmptyBatches(t *testing.T) {
	if err := ValidateChallenge(ChallengePayload{CourseSlug: "curso"}); err == nil {
		t.Fatal("expected error for empty batches")
	}
}

func TestValidateChallengeRejectsInvalidDifficulty(t *testing.T) {
	payload := validChallengePayload("curso", "Disciplina")
	payload.Batches[0].Questions[0].Difficulty = "TRIVIAL"
	if err := ValidateChallenge(payload); err == nil {
		t.Fatal("expected error for invalid difficulty")
	}
}

func TestValidateChallengeRejectsMissingExplanation(t *testing.T) {
	payload := validChallengePayload("curso", "Disciplina")
	payload.Batches[0].Questions[0].Explanation = ""
	if err := ValidateChallenge(payload); err == nil {
		t.Fatal("expected error for missing explanation")
	}
}

func TestValidateChallengeRejectsWrongOptionCount(t *testing.T) {
	payload := validChallengePayload("curso", "Disciplina")
	payload.Batches[0].Questions[0].Options = payload.Batches[0].Questions[0].Options[:4]
	if err := ValidateChallenge(payload); err == nil {
		t.Fatal("expected error for wrong option count")
	}
}

func TestImportChallengeQuestionsIsAdditiveOnly(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	base := validPayload()
	base.Course.Slug = "test-challenge-course"
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = $1`, base.Course.Slug) })

	if _, err := Import(ctx, pool, base, false); err != nil {
		t.Fatalf("seed base course: %v", err)
	}

	subjectTitle := base.Subjects[0].Title

	// Simulate a real student who already answered the seeded question —
	// this attempt must survive every step below untouched.
	var seededQuestionID string
	if err := pool.QueryRow(ctx, `
		SELECT q.id FROM questions q
		JOIN subjects s ON s.id = q.subject_id
		JOIN courses c ON c.id = s.course_id
		WHERE c.slug = $1
	`, base.Course.Slug).Scan(&seededQuestionID); err != nil {
		t.Fatalf("find seeded question: %v", err)
	}

	var userID string
	if err := pool.QueryRow(ctx, `
		INSERT INTO users (firebase_uid, email, display_name)
		VALUES ('test-challenge-uid', 'aluno.challenge@example.com', 'Aluno Challenge')
		RETURNING id
	`).Scan(&userID); err != nil {
		t.Fatalf("seed user: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM users WHERE id = $1`, userID) })

	if _, err := pool.Exec(ctx, `
		INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct)
		VALUES ($1, $2, 2, true)
	`, userID, seededQuestionID); err != nil {
		t.Fatalf("seed attempt: %v", err)
	}

	before := countQuestions(t, ctx, pool, base.Course.Slug)

	payload := validChallengePayload(base.Course.Slug, subjectTitle)
	payload.Batches[0].Questions[0].Statement = "Questão desafio inédita para o simulado"

	stats, err := ImportChallengeQuestions(ctx, pool, payload, false)
	if err != nil {
		t.Fatalf("import challenge questions: %v", err)
	}
	if stats.Questions != 1 || stats.Options != 5 || stats.Skipped != 0 {
		t.Fatalf("unexpected stats: %+v", stats)
	}

	after := countQuestions(t, ctx, pool, base.Course.Slug)
	if after != before+1 {
		t.Fatalf("question count = %d, want %d", after, before+1)
	}

	// The new question must have zero lesson linkage — it must never
	// surface in lesson study, only in mock exams.
	var lessonLinks int
	if err := pool.QueryRow(ctx, `
		SELECT count(*) FROM lesson_questions lq
		JOIN questions q ON q.id = lq.question_id
		WHERE q.statement = $1
	`, payload.Batches[0].Questions[0].Statement).Scan(&lessonLinks); err != nil {
		t.Fatalf("check lesson links: %v", err)
	}
	if lessonLinks != 0 {
		t.Fatalf("new challenge question got %d lesson_questions row(s), want 0", lessonLinks)
	}

	// The pre-existing student attempt must be exactly as it was.
	var attemptCount int
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM user_question_attempts WHERE user_id = $1`, userID).Scan(&attemptCount); err != nil {
		t.Fatalf("check attempts: %v", err)
	}
	if attemptCount != 1 {
		t.Fatalf("student attempts = %d, want 1 (must survive untouched)", attemptCount)
	}

	// Rerunning the exact same payload must skip, not duplicate.
	stats2, err := ImportChallengeQuestions(ctx, pool, payload, false)
	if err != nil {
		t.Fatalf("rerun import challenge questions: %v", err)
	}
	if stats2.Questions != 0 || stats2.Skipped != 1 {
		t.Fatalf("rerun stats = %+v, want 0 inserted / 1 skipped", stats2)
	}
	if got := countQuestions(t, ctx, pool, base.Course.Slug); got != after {
		t.Fatalf("question count after rerun = %d, want unchanged %d", got, after)
	}
}

func TestImportChallengeQuestionsDryRunWritesNothing(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	base := validPayload()
	base.Course.Slug = "test-challenge-dryrun"
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = $1`, base.Course.Slug) })
	if _, err := Import(ctx, pool, base, false); err != nil {
		t.Fatalf("seed base course: %v", err)
	}

	before := countQuestions(t, ctx, pool, base.Course.Slug)
	payload := validChallengePayload(base.Course.Slug, base.Subjects[0].Title)
	payload.Batches[0].Questions[0].Statement = "Questão dry-run que não deve ser gravada"

	stats, err := ImportChallengeQuestions(ctx, pool, payload, true)
	if err != nil {
		t.Fatalf("dry-run: %v", err)
	}
	if stats.Questions != 1 {
		t.Fatalf("dry-run reported stats = %+v, want Questions=1 (simulated)", stats)
	}

	after := countQuestions(t, ctx, pool, base.Course.Slug)
	if after != before {
		t.Fatalf("dry-run persisted rows: before=%d after=%d", before, after)
	}
}

func TestImportChallengeQuestionsRejectsUnknownSubject(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	base := validPayload()
	base.Course.Slug = "test-challenge-unknown-subject"
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = $1`, base.Course.Slug) })
	if _, err := Import(ctx, pool, base, false); err != nil {
		t.Fatalf("seed base course: %v", err)
	}

	payload := validChallengePayload(base.Course.Slug, "Disciplina Que Não Existe")
	if _, err := ImportChallengeQuestions(ctx, pool, payload, false); err == nil {
		t.Fatal("expected error for unknown subject")
	}

	if got := countQuestions(t, ctx, pool, base.Course.Slug); got != 1 {
		t.Fatalf("question count = %d, want unchanged 1 (seed only)", got)
	}
}

func countQuestions(t *testing.T, ctx context.Context, pool *pgxpool.Pool, courseSlug string) int {
	t.Helper()
	var n int
	if err := pool.QueryRow(ctx, `
		SELECT count(*) FROM questions q
		JOIN subjects s ON s.id = q.subject_id
		JOIN courses c ON c.id = s.course_id
		WHERE c.slug = $1
	`, courseSlug).Scan(&n); err != nil {
		t.Fatalf("count questions: %v", err)
	}
	return n
}
