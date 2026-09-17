package contentimport

import (
	"context"
	"fmt"
	"sort"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// ReorderAnswerKey applies the alternative order recorded in a manifest
// (content/*-v3.json, already corrected by content/tools/rebalance-answer-key.mjs)
// to a course that was already imported into production. Unlike Import and
// ImportChallengeQuestions, this never creates or deletes a question, a
// course, a subject, a lesson or an option: it only rewrites
// question_options.position for options that already exist, matched to the
// manifest by body text, and remaps user_question_attempts.selected_position
// so a student's historical review still points at the alternative they
// actually picked. is_correct on both tables is never written — grading
// never depended on position, only on which option carried is_correct, so
// past scores and mock exam results are unaffected either way.
//
// A question is matched to the database the same way ImportChallengeQuestions
// checks for a duplicate: by (subject_id, statement) — subject resolved by
// (course_id, subject.title). Any manifest question that does not resolve to
// exactly one database question, or whose five alternative bodies are not
// exactly the five bodies already in the database, aborts the whole run
// before anything is written: this tool assumes the additive-content
// invariant (statement, explanation and alternative text never change, only
// their order) and refuses to guess when that invariant looks broken, rather
// than silently reordering the wrong thing.
type ReorderStats struct {
	QuestionsMatched   int
	QuestionsReordered int
	QuestionsUnchanged int
	OptionsUpdated     int
	AttemptsRemapped   int
	// SubjectsSkipped lists subject titles present in the manifest but not
	// found under the course — e.g. a subject that exists only in a course
	// variant not yet imported. Nothing about these subjects is touched.
	SubjectsSkipped []string
}

type existingOptionRow struct {
	id        uuid.UUID
	body      string
	position  int32
	isCorrect bool
}

func loadOptions(ctx context.Context, tx pgx.Tx, questionID uuid.UUID) ([]existingOptionRow, error) {
	rows, err := tx.Query(ctx, `SELECT id, body, position, is_correct FROM question_options WHERE question_id = $1`, questionID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var result []existingOptionRow
	for rows.Next() {
		var row existingOptionRow
		if err := rows.Scan(&row.id, &row.body, &row.position, &row.isCorrect); err != nil {
			return nil, fmt.Errorf("scan option: %w", err)
		}
		result = append(result, row)
	}
	return result, rows.Err()
}

// ReorderAnswerKey requires schema v2 or v3 manifests (questions live inside
// lessons); the six real course manifests are all v3.
func ReorderAnswerKey(ctx context.Context, pool *pgxpool.Pool, payload Payload, dryRun bool) (ReorderStats, error) {
	var stats ReorderStats

	if payload.SchemaVersion < 2 {
		return stats, fmt.Errorf("reorder requires schema_version >= 2 (questions inside lessons), got %d", payload.SchemaVersion)
	}

	tx, err := pool.BeginTx(ctx, pgx.TxOptions{})
	if err != nil {
		return stats, fmt.Errorf("begin transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	var courseID uuid.UUID
	if err := tx.QueryRow(ctx, `SELECT id FROM courses WHERE slug = $1`, payload.Course.Slug).Scan(&courseID); err != nil {
		return stats, fmt.Errorf("course %q not found: %w", payload.Course.Slug, err)
	}

	for _, subject := range payload.Subjects {
		var subjectID uuid.UUID
		err := tx.QueryRow(ctx, `SELECT id FROM subjects WHERE course_id = $1 AND title = $2`, courseID, subject.Title).Scan(&subjectID)
		if err == pgx.ErrNoRows {
			stats.SubjectsSkipped = append(stats.SubjectsSkipped, subject.Title)
			continue
		}
		if err != nil {
			return stats, fmt.Errorf("resolve subject %q: %w", subject.Title, err)
		}

		for _, lesson := range subject.Lessons {
			for _, question := range lesson.Questions {
				if err := reorderQuestion(ctx, tx, subjectID, subject.Title, question, &stats); err != nil {
					return stats, err
				}
			}
		}
	}

	if err := verify(ctx, tx, courseID); err != nil {
		return stats, fmt.Errorf("post-reorder verification failed, rolling back: %w", err)
	}

	if dryRun {
		return stats, nil
	}
	if err := tx.Commit(ctx); err != nil {
		return stats, fmt.Errorf("commit: %w", err)
	}
	return stats, nil
}

func reorderQuestion(ctx context.Context, tx pgx.Tx, subjectID uuid.UUID, subjectTitle string, question Question, stats *ReorderStats) error {
	// statement alone is not always unique within a subject — a handful of
	// baseline questions share a generic prompt ("Assinale a alternativa
	// correta:") across unrelated questions (see
	// docs/content-authoring-handoff.md, seção 6, "antipadrão real"). Fetch
	// every candidate with that statement; only when there's more than one do
	// we need to disambiguate, by comparing the five alternative bodies as a
	// set. This never creates or renames anything — a question that fails to
	// resolve this way just aborts the run for manual review instead of
	// guessing.
	candidateRows, err := tx.Query(ctx, `SELECT id FROM questions WHERE subject_id = $1 AND statement = $2`, subjectID, question.Statement)
	if err != nil {
		return fmt.Errorf("subject %q: look up question %q: %w", subjectTitle, truncate(question.Statement, 80), err)
	}
	var candidateIDs []uuid.UUID
	for candidateRows.Next() {
		var id uuid.UUID
		if err := candidateRows.Scan(&id); err != nil {
			candidateRows.Close()
			return fmt.Errorf("scan candidate question id: %w", err)
		}
		candidateIDs = append(candidateIDs, id)
	}
	candidateRows.Close()
	if err := candidateRows.Err(); err != nil {
		return fmt.Errorf("iterate candidate questions: %w", err)
	}
	if len(candidateIDs) == 0 {
		return fmt.Errorf("subject %q: question %q not found by statement (additive policy requires it to already exist)",
			subjectTitle, truncate(question.Statement, 80))
	}

	var questionID uuid.UUID
	var existingRows []existingOptionRow // full rows for the single matched candidate, in DB order
	if len(candidateIDs) == 1 {
		questionID = candidateIDs[0]
		existingRows, err = loadOptions(ctx, tx, questionID)
		if err != nil {
			return fmt.Errorf("load options for question %q: %w", truncate(question.Statement, 80), err)
		}
	} else {
		wantBodies := make(map[string]bool, len(question.Options))
		for _, option := range question.Options {
			wantBodies[option.Body] = true
		}
		matches := 0
		for _, candidateID := range candidateIDs {
			rows, err := loadOptions(ctx, tx, candidateID)
			if err != nil {
				return fmt.Errorf("load options for candidate question: %w", err)
			}
			candidateBodies := map[string]bool{}
			for _, row := range rows {
				candidateBodies[row.body] = true
			}
			if len(candidateBodies) != len(wantBodies) {
				continue
			}
			sameSet := true
			for body := range wantBodies {
				if !candidateBodies[body] {
					sameSet = false
					break
				}
			}
			if !sameSet {
				continue
			}
			matches++
			questionID = candidateID
			existingRows = rows
		}
		if matches == 0 {
			return fmt.Errorf("subject %q: question %q — %d candidate(s) share this statement in the database but none has the manifest's five alternative bodies (content drift, not just reorder); refusing to touch this question",
				subjectTitle, truncate(question.Statement, 80), len(candidateIDs))
		}
		if matches > 1 {
			return fmt.Errorf("subject %q: question %q — %d candidates share both this statement and this exact set of alternative bodies; cannot disambiguate safely, refusing to touch any of them",
				subjectTitle, truncate(question.Statement, 80), matches)
		}
	}

	if len(existingRows) != 5 || len(question.Options) != 5 {
		return fmt.Errorf("subject %q: question %q has %d option(s) in the database, manifest has %d — refusing to reorder",
			subjectTitle, truncate(question.Statement, 80), len(existingRows), len(question.Options))
	}

	stats.QuestionsMatched++

	// Fast path, checked before requiring the five bodies to be pairwise
	// distinct: if the database already has, position by position, the exact
	// (body, is_correct) the manifest wants, there is nothing to reorder —
	// true even for a question whose alternatives are not all unique text
	// (a pre-existing authoring typo, e.g. two identical wrong alternatives),
	// as long as it's already sitting in its target order. Only an actual
	// change requires identifying alternatives by body below.
	sort.Slice(existingRows, func(i, j int) bool { return existingRows[i].position < existingRows[j].position })
	manifestByPosition := make([]Option, 5)
	for _, option := range question.Options {
		if option.Position < 1 || option.Position > 5 {
			return fmt.Errorf("subject %q: question %q has an alternative with position %d outside 1-5", subjectTitle, truncate(question.Statement, 80), option.Position)
		}
		manifestByPosition[option.Position-1] = option
	}
	alreadyExact := true
	for i, row := range existingRows {
		want := manifestByPosition[i]
		if row.position != want.Position || row.body != want.Body || row.isCorrect != want.IsCorrect {
			alreadyExact = false
			break
		}
	}
	if alreadyExact {
		stats.QuestionsUnchanged++
		return nil
	}

	existing := map[string]existingOptionRow{} // body -> row; only needed once we know a real reorder is happening
	positionOf := map[uuid.UUID]int32{}         // option id -> current position, for the attempt remap below
	for _, row := range existingRows {
		existing[row.body] = row
		positionOf[row.id] = row.position
	}
	if len(existing) != 5 {
		return fmt.Errorf("subject %q: question %q has two alternatives with identical text in the database, and its order needs to change — cannot safely tell them apart to reorder; fix the duplicate text by hand first",
			subjectTitle, truncate(question.Statement, 80))
	}

	targetPositionByOptionID := map[uuid.UUID]int32{}
	for _, option := range question.Options {
		row, ok := existing[option.Body]
		if !ok {
			return fmt.Errorf("subject %q: question %q — manifest alternative %q has no matching alternative in the database (content drift, not just reorder); refusing to touch this question",
				subjectTitle, truncate(question.Statement, 80), truncate(option.Body, 60))
		}
		if row.isCorrect != option.IsCorrect {
			return fmt.Errorf("subject %q: question %q — alternative %q changed is_correct between manifest and database; refusing to touch this question",
				subjectTitle, truncate(question.Statement, 80), truncate(option.Body, 60))
		}
		targetPositionByOptionID[row.id] = option.Position
	}

	oldPositionToOptionID := map[int32]uuid.UUID{}
	for id, pos := range positionOf {
		oldPositionToOptionID[pos] = id
	}

	batch := &pgx.Batch{}
	optionIDs := make([]uuid.UUID, 0, 5)
	for id, target := range targetPositionByOptionID {
		optionIDs = append(optionIDs, id)
		batch.Queue(`UPDATE question_options SET position = $1 WHERE id = $2`, target, id)
	}
	// Deterministic order only matters for readability of errors, not correctness.
	sort.Slice(optionIDs, func(i, j int) bool { return optionIDs[i].String() < optionIDs[j].String() })

	results := tx.SendBatch(ctx, batch)
	for range targetPositionByOptionID {
		if _, err := results.Exec(); err != nil {
			results.Close()
			return fmt.Errorf("update option position for question %q: %w", truncate(question.Statement, 80), err)
		}
	}
	if err := results.Close(); err != nil {
		return fmt.Errorf("close option update batch for question %q: %w", truncate(question.Statement, 80), err)
	}
	stats.OptionsUpdated += len(targetPositionByOptionID)
	stats.QuestionsReordered++

	attemptRows, err := tx.Query(ctx, `SELECT id, selected_position FROM user_question_attempts WHERE question_id = $1`, questionID)
	if err != nil {
		return fmt.Errorf("load attempts for question %q: %w", truncate(question.Statement, 80), err)
	}
	type attemptUpdate struct {
		id          uuid.UUID
		newPosition int32
	}
	var updates []attemptUpdate
	for attemptRows.Next() {
		var attemptID uuid.UUID
		var selectedPosition int32
		if err := attemptRows.Scan(&attemptID, &selectedPosition); err != nil {
			attemptRows.Close()
			return fmt.Errorf("scan attempt: %w", err)
		}
		optionID, ok := oldPositionToOptionID[selectedPosition]
		if !ok {
			attemptRows.Close()
			return fmt.Errorf("question %q: attempt %s has selected_position %d that matches no known alternative — refusing to touch this question's attempts",
				truncate(question.Statement, 80), attemptID, selectedPosition)
		}
		updates = append(updates, attemptUpdate{id: attemptID, newPosition: targetPositionByOptionID[optionID]})
	}
	attemptRows.Close()
	if err := attemptRows.Err(); err != nil {
		return fmt.Errorf("iterate attempts: %w", err)
	}

	if len(updates) > 0 {
		attemptBatch := &pgx.Batch{}
		for _, u := range updates {
			attemptBatch.Queue(`UPDATE user_question_attempts SET selected_position = $1 WHERE id = $2`, u.newPosition, u.id)
		}
		attemptResults := tx.SendBatch(ctx, attemptBatch)
		for range updates {
			if _, err := attemptResults.Exec(); err != nil {
				attemptResults.Close()
				return fmt.Errorf("remap attempt for question %q: %w", truncate(question.Statement, 80), err)
			}
		}
		if err := attemptResults.Close(); err != nil {
			return fmt.Errorf("close attempt remap batch for question %q: %w", truncate(question.Statement, 80), err)
		}
		stats.AttemptsRemapped += len(updates)
	}

	return nil
}

// verify re-reads the database (inside the same transaction, so it sees this
// run's own writes) and asserts the invariants that must hold regardless of
// what ReorderAnswerKey changed: every question still has exactly five
// options with positions 1-5 and exactly one is_correct, and no attempt is
// left pointing at a position outside that range. Anything else means a bug
// in this tool, not a data problem to route around — the caller rolls back.
func verify(ctx context.Context, tx pgx.Tx, courseID uuid.UUID) error {
	var badQuestions int
	err := tx.QueryRow(ctx, `
		SELECT count(*) FROM (
			SELECT q.id
			FROM questions q
			JOIN subjects s ON s.id = q.subject_id
			JOIN question_options qo ON qo.question_id = q.id
			WHERE s.course_id = $1
			GROUP BY q.id
			HAVING count(*) != 5
				OR count(*) FILTER (WHERE qo.is_correct) != 1
				OR count(DISTINCT qo.position) != 5
				OR min(qo.position) != 1
				OR max(qo.position) != 5
		) bad
	`, courseID).Scan(&badQuestions)
	if err != nil {
		return fmt.Errorf("check option invariants: %w", err)
	}
	if badQuestions > 0 {
		return fmt.Errorf("%d question(s) no longer have exactly 5 options with positions 1-5 and one correct alternative", badQuestions)
	}

	var orphanAttempts int
	err = tx.QueryRow(ctx, `
		SELECT count(*)
		FROM user_question_attempts a
		JOIN questions q ON q.id = a.question_id
		JOIN subjects s ON s.id = q.subject_id
		WHERE s.course_id = $1
			AND NOT EXISTS (
				SELECT 1 FROM question_options qo WHERE qo.question_id = a.question_id AND qo.position = a.selected_position
			)
	`, courseID).Scan(&orphanAttempts)
	if err != nil {
		return fmt.Errorf("check attempt invariants: %w", err)
	}
	if orphanAttempts > 0 {
		return fmt.Errorf("%d attempt(s) reference a selected_position with no matching alternative", orphanAttempts)
	}

	return nil
}

func truncate(s string, n int) string {
	r := []rune(s)
	if len(r) <= n {
		return s
	}
	return string(r[:n]) + "…"
}
