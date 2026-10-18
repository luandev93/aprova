package contentimport

import (
	"context"
	"testing"
)

// reorderedPayload returns a payload identical to validPayload() except the
// single question's five options carry new positions, built from a
// body->position map. Bodies and is_correct are untouched — this mirrors
// exactly what content/tools/rebalance-answer-key.mjs produces.
func reorderedPayload(courseSlug string, positionByBody map[string]int32) Payload {
	payload := validPayload()
	payload.Course.Slug = courseSlug
	options := payload.Subjects[0].Lessons[0].Questions[0].Options
	for i, opt := range options {
		options[i].Position = positionByBody[opt.Body]
	}
	payload.Subjects[0].Lessons[0].Questions[0].Options = options
	return payload
}

func TestReorderAnswerKeyUpdatesPositionsAndRemapsAttempts(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	base := validPayload()
	base.Course.Slug = "test-reorder-course"
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = $1`, base.Course.Slug) })

	if _, err := Import(ctx, pool, base, false); err != nil {
		t.Fatalf("seed base course: %v", err)
	}

	var questionID string
	if err := pool.QueryRow(ctx, `
		SELECT q.id FROM questions q
		JOIN subjects s ON s.id = q.subject_id
		JOIN courses c ON c.id = s.course_id
		WHERE c.slug = $1
	`, base.Course.Slug).Scan(&questionID); err != nil {
		t.Fatalf("find seeded question: %v", err)
	}

	var studentAID string
	if err := pool.QueryRow(ctx, `
		INSERT INTO users (firebase_uid, email, display_name)
		VALUES ('test-reorder-uid', 'aluno.reorder@example.com', 'Aluno Reorder')
		RETURNING id
	`).Scan(&studentAID); err != nil {
		t.Fatalf("seed user: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM users WHERE id = $1`, studentAID) })

	// Student picked "A" (wrong, original position 1).
	if _, err := pool.Exec(ctx, `
		INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct)
		VALUES ($1, $2, 1, false)
	`, studentAID, questionID); err != nil {
		t.Fatalf("seed attempt: %v", err)
	}

	// New order: A moves from 1 to 3; the correct option "B" moves from 2 to 5.
	target := reorderedPayload(base.Course.Slug, map[string]int32{
		"C": 1, "E": 2, "A": 3, "D": 4, "B": 5,
	})

	stats, err := ReorderAnswerKey(ctx, pool, target, false)
	if err != nil {
		t.Fatalf("reorder: %v", err)
	}
	if stats.QuestionsReordered != 1 || stats.OptionsUpdated != 5 || stats.AttemptsRemapped != 1 {
		t.Fatalf("unexpected stats: %+v", stats)
	}

	var newPositionOfA, newPositionOfCorrect int32
	if err := pool.QueryRow(ctx, `SELECT position FROM question_options WHERE question_id = $1 AND body = 'A'`, questionID).Scan(&newPositionOfA); err != nil {
		t.Fatalf("read A position: %v", err)
	}
	if newPositionOfA != 3 {
		t.Fatalf("expected A at position 3, got %d", newPositionOfA)
	}
	if err := pool.QueryRow(ctx, `SELECT position FROM question_options WHERE question_id = $1 AND is_correct`, questionID).Scan(&newPositionOfCorrect); err != nil {
		t.Fatalf("read correct option position: %v", err)
	}
	if newPositionOfCorrect != 5 {
		t.Fatalf("expected correct option at position 5, got %d", newPositionOfCorrect)
	}

	var selectedPosition int32
	var isCorrect bool
	if err := pool.QueryRow(ctx, `SELECT selected_position, is_correct FROM user_question_attempts WHERE user_id = $1 AND question_id = $2`,
		studentAID, questionID).Scan(&selectedPosition, &isCorrect); err != nil {
		t.Fatalf("read attempt: %v", err)
	}
	// The student still picked "A" (now at position 3), and is_correct is
	// exactly what it was when they answered — reordering must never flip it.
	if selectedPosition != 3 {
		t.Fatalf("attempt should now point at position 3 (where A moved to), got %d", selectedPosition)
	}
	if isCorrect {
		t.Fatal("attempt is_correct must stay false — reordering never touches grading")
	}
}

func TestReorderAnswerKeyIsIdempotent(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	base := validPayload()
	base.Course.Slug = "test-reorder-idempotent"
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = $1`, base.Course.Slug) })

	if _, err := Import(ctx, pool, base, false); err != nil {
		t.Fatalf("seed base course: %v", err)
	}

	target := reorderedPayload(base.Course.Slug, map[string]int32{
		"C": 1, "E": 2, "A": 3, "D": 4, "B": 5,
	})

	first, err := ReorderAnswerKey(ctx, pool, target, false)
	if err != nil {
		t.Fatalf("first reorder: %v", err)
	}
	if first.QuestionsReordered != 1 {
		t.Fatalf("expected the first run to reorder the question, got %+v", first)
	}

	second, err := ReorderAnswerKey(ctx, pool, target, false)
	if err != nil {
		t.Fatalf("second reorder: %v", err)
	}
	if second.QuestionsReordered != 0 || second.QuestionsUnchanged != 1 || second.OptionsUpdated != 0 {
		t.Fatalf("second run against an already-applied target should be a no-op, got %+v", second)
	}
}

func TestReorderAnswerKeyDryRunRollsBack(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	base := validPayload()
	base.Course.Slug = "test-reorder-dry-run"
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = $1`, base.Course.Slug) })

	if _, err := Import(ctx, pool, base, false); err != nil {
		t.Fatalf("seed base course: %v", err)
	}

	var questionID string
	if err := pool.QueryRow(ctx, `
		SELECT q.id FROM questions q
		JOIN subjects s ON s.id = q.subject_id
		JOIN courses c ON c.id = s.course_id
		WHERE c.slug = $1
	`, base.Course.Slug).Scan(&questionID); err != nil {
		t.Fatalf("find seeded question: %v", err)
	}

	var beforeA int32
	if err := pool.QueryRow(ctx, `SELECT position FROM question_options WHERE question_id = $1 AND body = 'A'`, questionID).Scan(&beforeA); err != nil {
		t.Fatalf("read A position before: %v", err)
	}

	target := reorderedPayload(base.Course.Slug, map[string]int32{
		"C": 1, "E": 2, "A": 3, "D": 4, "B": 5,
	})

	stats, err := ReorderAnswerKey(ctx, pool, target, true)
	if err != nil {
		t.Fatalf("dry-run reorder: %v", err)
	}
	if stats.QuestionsReordered != 1 {
		t.Fatalf("dry-run should still report what it would change, got %+v", stats)
	}

	var afterA int32
	if err := pool.QueryRow(ctx, `SELECT position FROM question_options WHERE question_id = $1 AND body = 'A'`, questionID).Scan(&afterA); err != nil {
		t.Fatalf("read A position after: %v", err)
	}
	if afterA != beforeA {
		t.Fatalf("dry-run must not persist changes: A was at %d, still should be, got %d", beforeA, afterA)
	}
}

// TestReorderAnswerKeyDisambiguatesDuplicateStatements guards the exact
// production finding that surfaced while building this tool: a handful of
// baseline questions across the real course manifests share one generic
// statement ("Assinale a alternativa correta:") for multiple, unrelated
// questions in the same subject. Matching by statement alone would grab
// whichever row Postgres returns first and reorder the wrong question.
func TestReorderAnswerKeyDisambiguatesDuplicateStatements(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	base := validPayload()
	base.Course.Slug = "test-reorder-duplicate-statement"
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = $1`, base.Course.Slug) })

	shared := "Assinale a alternativa correta:"
	first := base.Subjects[0].Lessons[0].Questions[0] // carries Source/Difficulty/ReviewStatus/TopicKeys from validPayload()
	first.Statement = shared
	first.Options = []Option{
		{Body: "Primeira-A", Position: 1}, {Body: "Primeira-B", Position: 2, IsCorrect: true},
		{Body: "Primeira-C", Position: 3}, {Body: "Primeira-D", Position: 4}, {Body: "Primeira-E", Position: 5},
	}
	second := first
	second.Options = []Option{
		{Body: "Segunda-A", Position: 1}, {Body: "Segunda-B", Position: 2},
		{Body: "Segunda-C", Position: 3, IsCorrect: true}, {Body: "Segunda-D", Position: 4}, {Body: "Segunda-E", Position: 5},
	}
	base.Subjects[0].Lessons[0].Questions = []Question{first, second}

	if _, err := Import(ctx, pool, base, false); err != nil {
		t.Fatalf("seed base course: %v", err)
	}

	// base's nested slices are reused in place to build the target order —
	// Import already ran and wrote its snapshot to Postgres, so mutating this
	// Go value further doesn't touch anything already persisted.
	base.Subjects[0].Lessons[0].Questions[0].Options = []Option{
		{Body: "Primeira-C", Position: 1}, {Body: "Primeira-A", Position: 2}, {Body: "Primeira-B", Position: 3, IsCorrect: true},
		{Body: "Primeira-D", Position: 4}, {Body: "Primeira-E", Position: 5},
	}
	base.Subjects[0].Lessons[0].Questions[1].Options = []Option{
		{Body: "Segunda-E", Position: 1}, {Body: "Segunda-C", Position: 2, IsCorrect: true}, {Body: "Segunda-A", Position: 3},
		{Body: "Segunda-B", Position: 4}, {Body: "Segunda-D", Position: 5},
	}

	stats, err := ReorderAnswerKey(ctx, pool, base, false)
	if err != nil {
		t.Fatalf("reorder with duplicate statements: %v", err)
	}
	if stats.QuestionsMatched != 2 || stats.QuestionsReordered != 2 {
		t.Fatalf("expected both same-statement questions to resolve independently, got %+v", stats)
	}

	var firstBPosition, secondCPosition int32
	if err := pool.QueryRow(ctx, `SELECT position FROM question_options WHERE question_id IN (
		SELECT id FROM questions WHERE subject_id = (SELECT id FROM subjects WHERE course_id = (SELECT id FROM courses WHERE slug = $1))
		AND statement = $2
	) AND body = 'Primeira-B'`, base.Course.Slug, shared).Scan(&firstBPosition); err != nil {
		t.Fatalf("read Primeira-B position: %v", err)
	}
	if firstBPosition != 3 {
		t.Fatalf("expected Primeira-B at position 3, got %d (wrong question may have been reordered)", firstBPosition)
	}
	if err := pool.QueryRow(ctx, `SELECT position FROM question_options WHERE question_id IN (
		SELECT id FROM questions WHERE subject_id = (SELECT id FROM subjects WHERE course_id = (SELECT id FROM courses WHERE slug = $1))
		AND statement = $2
	) AND body = 'Segunda-C'`, base.Course.Slug, shared).Scan(&secondCPosition); err != nil {
		t.Fatalf("read Segunda-C position: %v", err)
	}
	if secondCPosition != 2 {
		t.Fatalf("expected Segunda-C at position 2, got %d (wrong question may have been reordered)", secondCPosition)
	}
}

// TestReorderAnswerKeyRejectsContentDrift guards against silently reordering
// a question whose manifest no longer matches the database (an alternative's
// text changed, not just its position) — that would misfile a real edit as a
// reorder and could desync the attempt remap.
func TestReorderAnswerKeyRejectsContentDrift(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	base := validPayload()
	base.Course.Slug = "test-reorder-drift"
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = $1`, base.Course.Slug) })

	if _, err := Import(ctx, pool, base, false); err != nil {
		t.Fatalf("seed base course: %v", err)
	}

	var questionID string
	if err := pool.QueryRow(ctx, `
		SELECT q.id FROM questions q
		JOIN subjects s ON s.id = q.subject_id
		JOIN courses c ON c.id = s.course_id
		WHERE c.slug = $1
	`, base.Course.Slug).Scan(&questionID); err != nil {
		t.Fatalf("find seeded question: %v", err)
	}
	var beforeA int32
	if err := pool.QueryRow(ctx, `SELECT position FROM question_options WHERE question_id = $1 AND body = 'A'`, questionID).Scan(&beforeA); err != nil {
		t.Fatalf("read A position before: %v", err)
	}

	drifted := reorderedPayload(base.Course.Slug, map[string]int32{
		"C": 1, "E": 2, "A": 3, "D": 4, "B": 5,
	})
	// Rewrite one option's text — a real content change, not a reorder.
	for i, opt := range drifted.Subjects[0].Lessons[0].Questions[0].Options {
		if opt.Body == "C" {
			drifted.Subjects[0].Lessons[0].Questions[0].Options[i].Body = "C, reescrita"
		}
	}

	if _, err := ReorderAnswerKey(ctx, pool, drifted, false); err == nil {
		t.Fatal("expected an error when an alternative's text does not match any existing option")
	}

	var afterA int32
	if err := pool.QueryRow(ctx, `SELECT position FROM question_options WHERE question_id = $1 AND body = 'A'`, questionID).Scan(&afterA); err != nil {
		t.Fatalf("read A position after: %v", err)
	}
	if afterA != beforeA {
		t.Fatalf("a rejected run must not write anything: A was at %d, got %d", beforeA, afterA)
	}
}

// duplicateBodyQuestion mirrors a real production defect found while
// building this tool: a baseline question in ACS ("Assinale a alternativa
// que apresenta somente grafias corretas...") has two alternatives with
// byte-identical text ("órgão, historia, idéia" at two different positions),
// a pre-existing authoring typo unrelated to this tool.
func duplicateBodyQuestion() Question {
	q := validPayload().Subjects[0].Lessons[0].Questions[0] // carries Source/Difficulty/ReviewStatus/TopicKeys
	q.Options = []Option{
		{Body: "Duplicada", Position: 1},
		{Body: "B", Position: 2, IsCorrect: true},
		{Body: "C", Position: 3},
		{Body: "D", Position: 4},
		{Body: "Duplicada", Position: 5},
	}
	return q
}

// TestReorderAnswerKeySkipsUnchangedQuestionWithDuplicateBodies guards the
// fix for that defect: a question with a pre-existing duplicate alternative
// must not block the whole course when it doesn't actually need to move.
func TestReorderAnswerKeySkipsUnchangedQuestionWithDuplicateBodies(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	base := validPayload()
	base.Course.Slug = "test-reorder-duplicate-body-unchanged"
	base.Subjects[0].Lessons[0].Questions[0] = duplicateBodyQuestion()
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = $1`, base.Course.Slug) })

	if _, err := Import(ctx, pool, base, false); err != nil {
		t.Fatalf("seed base course: %v", err)
	}

	// Same payload, same positions — nothing should need to change, and the
	// duplicate text must not be treated as an error when it isn't moving.
	stats, err := ReorderAnswerKey(ctx, pool, base, false)
	if err != nil {
		t.Fatalf("reorder of an already-correct duplicate-body question should succeed: %v", err)
	}
	if stats.QuestionsMatched != 1 || stats.QuestionsUnchanged != 1 || stats.QuestionsReordered != 0 {
		t.Fatalf("expected a clean no-op, got %+v", stats)
	}
}

// TestReorderAnswerKeyRejectsReorderOfDuplicateBodyQuestion checks the other
// side: if such a question's order actually needs to change, the tool must
// refuse rather than guess which physical row is which.
func TestReorderAnswerKeyRejectsReorderOfDuplicateBodyQuestion(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	base := validPayload()
	base.Course.Slug = "test-reorder-duplicate-body-needs-move"
	base.Subjects[0].Lessons[0].Questions[0] = duplicateBodyQuestion()
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE slug = $1`, base.Course.Slug) })

	if _, err := Import(ctx, pool, base, false); err != nil {
		t.Fatalf("seed base course: %v", err)
	}

	moved := base
	moved.Subjects[0].Lessons[0].Questions[0].Options = []Option{
		{Body: "B", Position: 1, IsCorrect: true},
		{Body: "Duplicada", Position: 2},
		{Body: "C", Position: 3},
		{Body: "D", Position: 4},
		{Body: "Duplicada", Position: 5},
	}

	if _, err := ReorderAnswerKey(ctx, pool, moved, false); err == nil {
		t.Fatal("expected an error: cannot safely reorder a question with duplicate alternative text")
	}

	var questionID string
	if err := pool.QueryRow(ctx, `
		SELECT q.id FROM questions q
		JOIN subjects s ON s.id = q.subject_id
		JOIN courses c ON c.id = s.course_id
		WHERE c.slug = $1
	`, base.Course.Slug).Scan(&questionID); err != nil {
		t.Fatalf("find seeded question: %v", err)
	}
	var stillFirstBody string
	if err := pool.QueryRow(ctx, `SELECT body FROM question_options WHERE question_id = $1 AND position = 1`, questionID).Scan(&stillFirstBody); err != nil {
		t.Fatalf("read position 1: %v", err)
	}
	if stillFirstBody != "Duplicada" {
		t.Fatalf("a rejected run must not write anything: position 1 should still be %q, got %q", "Duplicada", stillFirstBody)
	}
}
