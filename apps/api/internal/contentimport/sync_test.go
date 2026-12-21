package contentimport

import (
	"context"
	"errors"
	"testing"

	"github.com/google/uuid"
)

func keyedPayload(slug string) Payload {
	payload := validPayload()
	payload.Course.Slug = slug
	payload.Course.TeachingMethod = "QUESTOES_PRIMEIRO"
	q1 := payload.Subjects[0].Lessons[0].Questions[0]
	q1.Key = "q-1"
	q2 := q1
	q2.Key = "q-2"
	q2.Statement = "Segunda questão"
	payload.Subjects[0].Lessons[0].Questions = []Question{q1, q2}
	return payload
}

func TestValidateRejectsDuplicateQuestionKey(t *testing.T) {
	payload := keyedPayload("x")
	payload.Subjects[0].Lessons[0].Questions[1].Key = "q-1"
	if err := Validate(payload); err == nil {
		t.Fatal("expected duplicate key error")
	}
}

func TestValidateForSyncRequiresKeys(t *testing.T) {
	if err := ValidateForSync(validPayload()); err == nil {
		t.Fatal("expected missing key error")
	}
	if err := ValidateForSync(keyedPayload("x")); err != nil {
		t.Fatalf("keyed payload: %v", err)
	}
}

// The content owner edits a statement, fixes an answer key, drops a question
// and adds another; the student's saved attempts and completed lesson must
// survive, and -replace must refuse to wipe them.
func TestSyncKeepsStudentProgress(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	slug := "test-sync-progress"
	pool.Exec(ctx, `DELETE FROM courses WHERE slug=$1`, slug)
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE slug=$1`, slug) })

	payload := keyedPayload(slug)
	if _, err := Import(ctx, pool, payload, false); err != nil {
		t.Fatalf("import: %v", err)
	}
	var q1, q2, lessonID uuid.UUID
	pool.QueryRow(ctx, `SELECT q.id FROM questions q JOIN subjects s ON s.id=q.subject_id JOIN courses c ON c.id=s.course_id WHERE c.slug=$1 AND q.external_key='q-1'`, slug).Scan(&q1)
	pool.QueryRow(ctx, `SELECT q.id FROM questions q JOIN subjects s ON s.id=q.subject_id JOIN courses c ON c.id=s.course_id WHERE c.slug=$1 AND q.external_key='q-2'`, slug).Scan(&q2)
	pool.QueryRow(ctx, `SELECT l.id FROM lessons l JOIN subjects s ON s.id=l.subject_id JOIN courses c ON c.id=s.course_id WHERE c.slug=$1`, slug).Scan(&lessonID)
	if q1 == uuid.Nil || q2 == uuid.Nil {
		t.Fatal("questions were not imported with their keys")
	}

	userID := uuid.New()
	if _, err := pool.Exec(ctx, `INSERT INTO users (id, firebase_uid, email) VALUES ($1,$2,$3)`, userID, "sync-"+userID.String(), userID.String()+"@test.local"); err != nil {
		t.Fatalf("user: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM users WHERE id=$1`, userID) })
	pool.Exec(ctx, `INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct) VALUES ($1,$2,2,true),($1,$3,1,false)`, userID, q1, q2)
	pool.Exec(ctx, `INSERT INTO user_lesson_progress (user_id, lesson_id) VALUES ($1,$2)`, userID, lessonID)

	if _, err := Import(ctx, pool, payload, true); !errors.Is(err, ErrCourseHasProgress) {
		t.Fatalf("replace with progress: got %v, want ErrCourseHasProgress", err)
	}

	edited := keyedPayload(slug)
	q := edited.Subjects[0].Lessons[0].Questions
	q[0].Statement = "Questão válida (enunciado revisado)"
	q[0].Explanation = "Comentário novo"
	for i := range q[0].Options {
		q[0].Options[i].IsCorrect = q[0].Options[i].Position == 4
	}
	q3 := q[1]
	q3.Key = "q-3"
	q3.Statement = "Terceira questão"
	edited.Subjects[0].Lessons[0].Questions = []Question{q[0], q3} // q-2 removed

	stats, err := Sync(ctx, pool, edited, false)
	if err != nil {
		t.Fatalf("sync: %v", err)
	}
	if stats.QuestionsUpdated != 1 || stats.QuestionsCreated != 1 || stats.QuestionsArchived != 1 || stats.AnswerKeysChanged != 1 {
		t.Fatalf("unexpected stats %+v", stats)
	}

	var attempts, progress int
	pool.QueryRow(ctx, `SELECT count(*) FROM user_question_attempts WHERE user_id=$1`, userID).Scan(&attempts)
	pool.QueryRow(ctx, `SELECT count(*) FROM user_lesson_progress WHERE user_id=$1 AND lesson_id=$2`, userID, lessonID).Scan(&progress)
	if attempts != 2 || progress != 1 {
		t.Fatalf("progress lost: attempts=%d lessons=%d", attempts, progress)
	}
	var statement string
	var changed bool
	pool.QueryRow(ctx, `SELECT statement, answer_key_changed_at IS NOT NULL FROM questions WHERE id=$1`, q1).Scan(&statement, &changed)
	if statement != "Questão válida (enunciado revisado)" || !changed {
		t.Fatalf("q-1 not updated in place: %q changed=%v", statement, changed)
	}
	var active bool
	pool.QueryRow(ctx, `SELECT is_active FROM questions WHERE id=$1`, q2).Scan(&active)
	if active {
		t.Fatal("q-2 should be archived, not active")
	}
	var method string
	pool.QueryRow(ctx, `SELECT teaching_method FROM courses WHERE slug=$1`, slug).Scan(&method)
	if method != "QUESTOES_PRIMEIRO" {
		t.Fatalf("teaching method %q", method)
	}

	// Putting q-2 back reactivates the very same row.
	stats, err = Sync(ctx, pool, keyedPayload(slug), false)
	if err != nil {
		t.Fatalf("second sync: %v", err)
	}
	pool.QueryRow(ctx, `SELECT is_active FROM questions WHERE id=$1`, q2).Scan(&active)
	if !active || stats.QuestionsRevived != 1 {
		t.Fatalf("q-2 not reactivated: active=%v stats=%+v", active, stats)
	}
}

func TestSyncAdoptsQuestionsImportedWithoutKeys(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	slug := "test-sync-adopt"
	pool.Exec(ctx, `DELETE FROM courses WHERE slug=$1`, slug)
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE slug=$1`, slug) })

	legacy := keyedPayload(slug)
	for i := range legacy.Subjects[0].Lessons[0].Questions {
		legacy.Subjects[0].Lessons[0].Questions[i].Key = ""
	}
	if _, err := Import(ctx, pool, legacy, false); err != nil {
		t.Fatalf("import: %v", err)
	}
	var before uuid.UUID
	pool.QueryRow(ctx, `SELECT q.id FROM questions q JOIN subjects s ON s.id=q.subject_id JOIN courses c ON c.id=s.course_id WHERE c.slug=$1 AND q.statement='Segunda questão'`, slug).Scan(&before)

	stats, err := Sync(ctx, pool, keyedPayload(slug), false)
	if err != nil {
		t.Fatalf("sync: %v", err)
	}
	if stats.QuestionsAdopted != 2 || stats.QuestionsCreated != 0 {
		t.Fatalf("unexpected stats %+v", stats)
	}
	var after uuid.UUID
	pool.QueryRow(ctx, `SELECT q.id FROM questions q JOIN subjects s ON s.id=q.subject_id JOIN courses c ON c.id=s.course_id WHERE c.slug=$1 AND q.external_key='q-2'`, slug).Scan(&after)
	if before != after {
		t.Fatal("adopted question changed id")
	}
}

// Production case (ensaio de 21/12): questions imported before keys, whose
// alternatives were later reordered or reworded in the manifest, plus
// challenge-channel questions with no lesson. The sync must adopt them, keep
// every saved answer on the alternative the student picked, and leave the
// challenge questions alone.
func TestSyncAdoptsReorderedQuestionsAndRemapsAnswers(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	slug := "test-sync-reordered"
	pool.Exec(ctx, `DELETE FROM courses WHERE slug=$1`, slug)
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE slug=$1`, slug) })

	legacy := keyedPayload(slug)
	for i := range legacy.Subjects[0].Lessons[0].Questions {
		legacy.Subjects[0].Lessons[0].Questions[i].Key = ""
	}
	if _, err := Import(ctx, pool, legacy, false); err != nil {
		t.Fatalf("import: %v", err)
	}
	challenge := validQuestion()
	challenge.Statement = "Questão só de simulado"
	challenge.Difficulty = "DIFICIL"
	challenge.Explanation = "Comentário"
	if _, err := ImportChallengeQuestions(ctx, pool, ChallengePayload{CourseSlug: slug, Batches: []ChallengeBatch{{SubjectTitle: "Disciplina", Questions: []Question{challenge}}}}, false); err != nil {
		t.Fatalf("challenge: %v", err)
	}

	var q1, q2 uuid.UUID
	pool.QueryRow(ctx, `SELECT q.id FROM questions q JOIN subjects s ON s.id=q.subject_id JOIN courses c ON c.id=s.course_id WHERE c.slug=$1 AND q.statement='Questão válida'`, slug).Scan(&q1)
	pool.QueryRow(ctx, `SELECT q.id FROM questions q JOIN subjects s ON s.id=q.subject_id JOIN courses c ON c.id=s.course_id WHERE c.slug=$1 AND q.statement='Segunda questão'`, slug).Scan(&q2)
	userID := uuid.New()
	pool.Exec(ctx, `INSERT INTO users (id, firebase_uid, email) VALUES ($1,$2,$3)`, userID, "re-"+userID.String(), userID.String()+"@test.local")
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM users WHERE id=$1`, userID) })
	// Student picked "D" (position 4, wrong) on q-1 and "B" (position 2, right) on q-2.
	pool.Exec(ctx, `INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct) VALUES ($1,$2,4,false),($1,$3,2,true)`, userID, q1, q2)

	edited := keyedPayload(slug)
	qs := edited.Subjects[0].Lessons[0].Questions
	// q-1: same alternatives, new order (E, D, C, B, A).
	qs[0].Options = []Option{{Body: "E", Position: 1}, {Body: "D", Position: 2}, {Body: "C", Position: 3}, {Body: "B", Position: 4, IsCorrect: true}, {Body: "A", Position: 5}}
	// q-2: distractor "D" reworded, correct answer kept.
	qs[1].Options[3].Body = "D reescrita"
	stats, err := Sync(ctx, pool, edited, false)
	if err != nil {
		t.Fatalf("sync: %v", err)
	}
	if stats.QuestionsAdopted != 2 || stats.QuestionsArchived != 0 || stats.ChallengeQuestionsKept != 1 || stats.AnswerKeysChanged != 0 {
		t.Fatalf("unexpected stats %+v", stats)
	}
	var body string
	pool.QueryRow(ctx, `SELECT o.body FROM user_question_attempts a JOIN question_options o ON o.question_id=a.question_id AND o.position=a.selected_position WHERE a.user_id=$1 AND a.question_id=$2`, userID, q1).Scan(&body)
	if body != "D" {
		t.Fatalf("answer on q-1 now points at %q, want D", body)
	}
	var correct bool
	pool.QueryRow(ctx, `SELECT o.is_correct FROM user_question_attempts a JOIN question_options o ON o.question_id=a.question_id AND o.position=a.selected_position WHERE a.user_id=$1 AND a.question_id=$2`, userID, q2).Scan(&correct)
	if !correct {
		t.Fatal("right answer on q-2 no longer points at the correct alternative")
	}
	var active bool
	pool.QueryRow(ctx, `SELECT is_active FROM questions q JOIN subjects s ON s.id=q.subject_id JOIN courses c ON c.id=s.course_id WHERE c.slug=$1 AND q.statement='Questão só de simulado'`, slug).Scan(&active)
	if !active {
		t.Fatal("challenge question was archived")
	}
}
