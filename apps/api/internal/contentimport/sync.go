package contentimport

import (
	"context"
	"errors"
	"fmt"
	"sort"
	"strings"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// Sync updates an already-imported course in place from its manifest, so the
// content owner can edit questions, comments and answer keys without touching
// what students saved. Unlike Import with -replace it never deletes a course,
// subject, lesson or question:
//
//   - questions are matched by their stable Key; lesson questions imported
//     before keys existed are adopted once by statement plus alternatives
//     (see adoptionScore) and get the key; challenge-channel questions (no
//     lesson, no key) are left alone;
//   - alternatives are matched by text, and saved answers are remapped to
//     the new position of the alternative the student actually picked;
//   - an edited question keeps its id, so attempts, mock exams and quick quiz
//     state keep pointing at it;
//   - a question missing from the manifest is archived (is_active=false) and
//     audited, never deleted; putting it back reactivates the same row;
//   - when the correct alternative changes, the old attempts stay stored but
//     the change is recorded and answer_key_changed_at makes the study view
//     show the question as open again instead of a stale "você errou";
//   - lessons are matched by position and may be added but not removed,
//     because user_lesson_progress points at them.
type SyncStats struct {
	Subjects          int
	LessonsUpdated    int
	LessonsCreated    int
	TopicsCreated     int
	QuestionsCreated  int
	QuestionsUpdated  int
	QuestionsAdopted  int
	QuestionsArchived int
	QuestionsRevived  int
	AnswerKeysChanged int
	// QuestionsReordered counts matched questions whose alternatives moved;
	// AttemptsRemapped counts saved answers moved with them.
	QuestionsReordered     int
	AttemptsRemapped       int
	ChallengeQuestionsKept int
	RunID                  uuid.UUID
}

func normalizeStatement(s string) string {
	return strings.Join(strings.Fields(s), " ")
}

// ValidateForSync checks what Sync needs on top of Validate.
func ValidateForSync(payload Payload) error {
	if err := Validate(payload); err != nil {
		return err
	}
	if payload.SchemaVersion != CurrentSchemaVersion {
		return fmt.Errorf("sync requires schema_version %d", CurrentSchemaVersion)
	}
	missing := 0
	first := ""
	for si, subject := range payload.Subjects {
		for li, lesson := range subject.Lessons {
			for qi, question := range lesson.Questions {
				if question.Key == "" {
					missing++
					if first == "" {
						first = fmt.Sprintf("subjects[%d].lessons[%d].questions[%d]", si, li, qi)
					}
				}
			}
		}
	}
	if missing > 0 {
		return fmt.Errorf("sync requires a stable key on every question: %d without key (first: %s)", missing, first)
	}
	return nil
}

func Sync(ctx context.Context, pool *pgxpool.Pool, payload Payload, dryRun bool) (SyncStats, error) {
	stats := SyncStats{RunID: uuid.New()}
	if err := ValidateForSync(payload); err != nil {
		return stats, err
	}

	tx, err := pool.BeginTx(ctx, pgx.TxOptions{})
	if err != nil {
		return stats, fmt.Errorf("begin transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	var courseID uuid.UUID
	if err := tx.QueryRow(ctx, `SELECT id FROM courses WHERE slug = $1`, payload.Course.Slug).Scan(&courseID); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return stats, fmt.Errorf("course slug %q does not exist yet; run the first import without -sync", payload.Course.Slug)
		}
		return stats, fmt.Errorf("find course: %w", err)
	}
	// is_published is an operator decision made in the admin UI; sync never touches it.
	if _, err := tx.Exec(ctx, `UPDATE courses SET title=$2, description=$3, teaching_method=$4, updated_at=now() WHERE id=$1`,
		courseID, payload.Course.Title, payload.Course.Description, teachingMethod(payload.Course.TeachingMethod)); err != nil {
		return stats, fmt.Errorf("update course: %w", err)
	}
	if payload.Course.ModuleSlug != "" {
		tag, err := tx.Exec(ctx, `UPDATE courses SET module_id=(SELECT id FROM modules WHERE slug=$2) WHERE id=$1 AND EXISTS (SELECT 1 FROM modules WHERE slug=$2)`, courseID, payload.Course.ModuleSlug)
		if err != nil {
			return stats, fmt.Errorf("update course module: %w", err)
		}
		if tag.RowsAffected() == 0 {
			return stats, fmt.Errorf("module slug %q does not exist", payload.Course.ModuleSlug)
		}
	}

	existingSubjects := map[string]uuid.UUID{}
	rows, err := tx.Query(ctx, `SELECT id, title FROM subjects WHERE course_id=$1`, courseID)
	if err != nil {
		return stats, fmt.Errorf("list subjects: %w", err)
	}
	for rows.Next() {
		var id uuid.UUID
		var title string
		if err := rows.Scan(&id, &title); err != nil {
			rows.Close()
			return stats, err
		}
		existingSubjects[title] = id
	}
	rows.Close()
	manifestSubjects := map[string]bool{}
	for _, subject := range payload.Subjects {
		manifestSubjects[subject.Title] = true
	}
	for title := range existingSubjects {
		if !manifestSubjects[title] {
			return stats, fmt.Errorf("subject %q exists in the course but not in the manifest; sync never removes subjects", title)
		}
	}

	for _, subject := range payload.Subjects {
		subjectID, ok := existingSubjects[subject.Title]
		if !ok {
			if err := tx.QueryRow(ctx, `INSERT INTO subjects (course_id, title, position) VALUES ($1,$2,$3) RETURNING id`, courseID, subject.Title, subject.Position).Scan(&subjectID); err != nil {
				return stats, fmt.Errorf("create subject %q: %w", subject.Title, err)
			}
		}
		stats.Subjects++
		topicIDs, err := syncTopics(ctx, tx, subjectID, subject.Topics, &stats)
		if err != nil {
			return stats, fmt.Errorf("subject %q: %w", subject.Title, err)
		}
		if err := syncLessonsAndQuestions(ctx, tx, courseID, subjectID, subject, topicIDs, &stats); err != nil {
			return stats, fmt.Errorf("subject %q: %w", subject.Title, err)
		}
	}

	if dryRun {
		return stats, nil
	}
	if err := tx.Commit(ctx); err != nil {
		return stats, fmt.Errorf("commit sync: %w", err)
	}
	return stats, nil
}

func syncTopics(ctx context.Context, tx pgx.Tx, subjectID uuid.UUID, topics []Topic, stats *SyncStats) (map[string]uuid.UUID, error) {
	type row struct {
		id    uuid.UUID
		key   *string
		title string
	}
	var existing []row
	rows, err := tx.Query(ctx, `SELECT id, external_key, title FROM curriculum_topics WHERE subject_id=$1 ORDER BY position`, subjectID)
	if err != nil {
		return nil, fmt.Errorf("list topics: %w", err)
	}
	for rows.Next() {
		var r row
		if err := rows.Scan(&r.id, &r.key, &r.title); err != nil {
			rows.Close()
			return nil, err
		}
		existing = append(existing, r)
	}
	rows.Close()

	byKey := map[string]uuid.UUID{}
	byTitle := map[string][]uuid.UUID{}
	for _, r := range existing {
		if r.key != nil {
			byKey[*r.key] = r.id
		} else {
			byTitle[r.title] = append(byTitle[r.title], r.id)
		}
	}
	// Free the (subject_id, position) unique slots before rewriting positions.
	if _, err := tx.Exec(ctx, `UPDATE curriculum_topics SET position = position + 1000000 WHERE subject_id=$1`, subjectID); err != nil {
		return nil, fmt.Errorf("shift topic positions: %w", err)
	}
	topicIDs := map[string]uuid.UUID{}
	used := map[uuid.UUID]bool{}
	for _, topic := range topics {
		id, ok := byKey[topic.Key]
		if !ok {
			if candidates := byTitle[topic.Title]; len(candidates) > 0 {
				id, ok = candidates[0], true
				byTitle[topic.Title] = candidates[1:]
			}
		}
		if ok {
			if _, err := tx.Exec(ctx, `UPDATE curriculum_topics SET title=$2, position=$3, priority=$4, external_key=$5, updated_at=now() WHERE id=$1`,
				id, topic.Title, topic.Position, topicPriority(topic.Priority), topic.Key); err != nil {
				return nil, fmt.Errorf("update topic %q: %w", topic.Title, err)
			}
		} else {
			if err := tx.QueryRow(ctx, `INSERT INTO curriculum_topics (subject_id, title, position, priority, external_key) VALUES ($1,$2,$3,$4,$5) RETURNING id`,
				subjectID, topic.Title, topic.Position, topicPriority(topic.Priority), topic.Key).Scan(&id); err != nil {
				return nil, fmt.Errorf("create topic %q: %w", topic.Title, err)
			}
			stats.TopicsCreated++
		}
		topicIDs[topic.Key] = id
		used[id] = true
	}
	for _, topic := range topics {
		var parent any
		if topic.ParentKey != "" {
			parent = topicIDs[topic.ParentKey]
		}
		if _, err := tx.Exec(ctx, `UPDATE curriculum_topics SET parent_id=$2 WHERE id=$1`, topicIDs[topic.Key], parent); err != nil {
			return nil, fmt.Errorf("link topic parent %q: %w", topic.Key, err)
		}
	}
	// Topics no longer in the manifest stay (they hold no student data) but
	// move after the manifest's topics so positions stay unique.
	next := int32(len(topics))
	for _, r := range existing {
		if used[r.id] {
			continue
		}
		next++
		if _, err := tx.Exec(ctx, `UPDATE curriculum_topics SET position=$2 WHERE id=$1`, r.id, next+int32(len(existing))); err != nil {
			return nil, fmt.Errorf("park old topic: %w", err)
		}
	}
	return topicIDs, nil
}

type existingQuestion struct {
	id           uuid.UUID
	key          *string
	statement    string
	isActive     bool
	reviewStatus string
	// linked: the question is shown in a lesson. Questions added through the
	// challenge channel (ImportChallengeQuestions) have no lesson link and no
	// key; they belong to mock exams only, so sync never adopts or archives them.
	linked    bool
	lessonPos int32
}

type optionRow struct {
	id        uuid.UUID
	position  int32
	body      string
	isCorrect bool
}

type manifestRef struct {
	lessonPos int32
	question  Question
}

func foldText(s string) string {
	return strings.ToLower(normalizeStatement(s))
}

// adoptionScore rates how sure we are that an old unkeyed question is the
// manifest question (same statement already established):
//
//	4 identical alternatives in identical positions
//	3 same alternatives (text and answer), only reordered
//	2 same text in the correct alternative (distractors were edited)
//	1 statement is unique on both sides and sits in the same lesson
//	0 no adoption (e.g. generic stems like "Assinale a alternativa correta.")
func adoptionScore(old []optionRow, q Question, oldLesson, newLesson int32, uniquePair bool) int {
	if len(old) == len(q.Options) {
		exact := true
		byPos := map[int32]optionRow{}
		for _, o := range old {
			byPos[o.position] = o
		}
		for _, o := range q.Options {
			e, ok := byPos[o.Position]
			if !ok || e.body != o.Body || e.isCorrect != o.IsCorrect {
				exact = false
				break
			}
		}
		if exact {
			return 4
		}
		oldSet := map[string]int{}
		for _, o := range old {
			oldSet[fmt.Sprintf("%t|%s", o.isCorrect, foldText(o.body))]++
		}
		same := true
		for _, o := range q.Options {
			k := fmt.Sprintf("%t|%s", o.IsCorrect, foldText(o.Body))
			if oldSet[k] == 0 {
				same = false
				break
			}
			oldSet[k]--
		}
		if same {
			return 3
		}
	}
	oldCorrect, newCorrect := "", ""
	for _, o := range old {
		if o.isCorrect {
			oldCorrect = foldText(o.body)
		}
	}
	for _, o := range q.Options {
		if o.IsCorrect {
			newCorrect = foldText(o.Body)
		}
	}
	if oldCorrect != "" && oldCorrect == newCorrect {
		return 2
	}
	if uniquePair && oldLesson == newLesson {
		return 1
	}
	return 0
}

func syncLessonsAndQuestions(ctx context.Context, tx pgx.Tx, courseID, subjectID uuid.UUID, subject Subject, topicIDs map[string]uuid.UUID, stats *SyncStats) error {
	lessonIDs := map[int32]uuid.UUID{}
	rows, err := tx.Query(ctx, `SELECT id, position FROM lessons WHERE subject_id=$1`, subjectID)
	if err != nil {
		return fmt.Errorf("list lessons: %w", err)
	}
	for rows.Next() {
		var id uuid.UUID
		var position int32
		if err := rows.Scan(&id, &position); err != nil {
			rows.Close()
			return err
		}
		lessonIDs[position] = id
	}
	rows.Close()
	inManifest := map[int32]bool{}
	for _, lesson := range subject.Lessons {
		inManifest[lesson.Position] = true
	}
	for position := range lessonIDs {
		if !inManifest[position] {
			return fmt.Errorf("lesson at position %d exists but is missing from the manifest; sync never removes lessons (student progress points at them)", position)
		}
	}

	existing := map[uuid.UUID]*existingQuestion{}
	byKey := map[string]uuid.UUID{}
	qrows, err := tx.Query(ctx, `
		SELECT q.id, q.external_key, q.statement, q.is_active, q.review_status, lq.lesson_id IS NOT NULL, COALESCE(l.position, 0)
		FROM questions q
		LEFT JOIN lesson_questions lq ON lq.question_id = q.id
		LEFT JOIN lessons l ON l.id = lq.lesson_id
		WHERE q.subject_id=$1
		ORDER BY l.position NULLS LAST, lq.position NULLS LAST, q.created_at`, subjectID)
	if err != nil {
		return fmt.Errorf("list questions: %w", err)
	}
	for qrows.Next() {
		q := &existingQuestion{}
		if err := qrows.Scan(&q.id, &q.key, &q.statement, &q.isActive, &q.reviewStatus, &q.linked, &q.lessonPos); err != nil {
			qrows.Close()
			return err
		}
		existing[q.id] = q
		if q.key != nil {
			byKey[*q.key] = q.id
		}
	}
	qrows.Close()

	resolved, err := resolveQuestions(ctx, tx, subject, existing, byKey, stats)
	if err != nil {
		return err
	}

	if _, err := tx.Exec(ctx, `DELETE FROM lesson_questions WHERE lesson_id IN (SELECT id FROM lessons WHERE subject_id=$1)`, subjectID); err != nil {
		return fmt.Errorf("clear lesson links: %w", err)
	}
	if _, err := tx.Exec(ctx, `DELETE FROM lesson_topics WHERE lesson_id IN (SELECT id FROM lessons WHERE subject_id=$1)`, subjectID); err != nil {
		return fmt.Errorf("clear lesson topics: %w", err)
	}

	seen := map[uuid.UUID]bool{}
	for _, lesson := range subject.Lessons {
		lessonID, ok := lessonIDs[lesson.Position]
		if ok {
			if _, err := tx.Exec(ctx, `UPDATE lessons SET title=$2, content_markdown=$3, updated_at=now() WHERE id=$1`, lessonID, lesson.Title, lesson.ContentMarkdown); err != nil {
				return fmt.Errorf("update lesson %q: %w", lesson.Title, err)
			}
			stats.LessonsUpdated++
		} else {
			if err := tx.QueryRow(ctx, `INSERT INTO lessons (subject_id, title, content_markdown, position) VALUES ($1,$2,$3,$4) RETURNING id`,
				subjectID, lesson.Title, lesson.ContentMarkdown, lesson.Position).Scan(&lessonID); err != nil {
				return fmt.Errorf("create lesson %q: %w", lesson.Title, err)
			}
			stats.LessonsCreated++
		}
		for _, key := range lesson.TopicKeys {
			if _, err := tx.Exec(ctx, `INSERT INTO lesson_topics (lesson_id, topic_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`, lessonID, topicIDs[key]); err != nil {
				return fmt.Errorf("link lesson topic %q: %w", key, err)
			}
		}

		for position, question := range lesson.Questions {
			questionID, found := resolved[question.Key]
			if found {
				if seen[questionID] {
					return fmt.Errorf("question %q resolves to a question already used in this sync", question.Key)
				}
				if err := updateQuestion(ctx, tx, questionID, question, existing[questionID], stats); err != nil {
					return fmt.Errorf("question %q: %w", question.Key, err)
				}
			} else {
				id, err := insertQuestion(ctx, tx, subjectID, question)
				if err != nil {
					return fmt.Errorf("question %q: %w", question.Key, err)
				}
				questionID = id
				stats.QuestionsCreated++
			}
			seen[questionID] = true
			if _, err := tx.Exec(ctx, `INSERT INTO lesson_questions (lesson_id, question_id, position) VALUES ($1,$2,$3)`, lessonID, questionID, position+1); err != nil {
				return fmt.Errorf("link question %q: %w", question.Key, err)
			}
			if _, err := tx.Exec(ctx, `DELETE FROM question_topics WHERE question_id=$1`, questionID); err != nil {
				return fmt.Errorf("clear question topics: %w", err)
			}
			for _, key := range question.TopicKeys {
				if _, err := tx.Exec(ctx, `INSERT INTO question_topics (question_id, topic_id) VALUES ($1,$2)`, questionID, topicIDs[key]); err != nil {
					return fmt.Errorf("link question topic %q: %w", key, err)
				}
			}
		}
	}

	for id, q := range existing {
		if seen[id] || !q.isActive {
			continue
		}
		if !q.linked && q.key == nil {
			stats.ChallengeQuestionsKept++
			continue // challenge-channel question (mock exams only): not managed by the manifest
		}
		if _, err := tx.Exec(ctx, `
			INSERT INTO question_rectification_audit (run_id, course_id, question_id, reason, previous_is_active, previous_review_status)
			VALUES ($1,$2,$3,'Arquivada: ausente do manifesto (content-import -sync)', true, $4)
		`, stats.RunID, courseID, id, q.reviewStatus); err != nil {
			return fmt.Errorf("audit archive: %w", err)
		}
		if _, err := tx.Exec(ctx, `UPDATE questions SET is_active=false, updated_at=now() WHERE id=$1`, id); err != nil {
			return fmt.Errorf("archive question: %w", err)
		}
		stats.QuestionsArchived++
	}
	return nil
}

// resolveQuestions maps manifest keys to existing question ids: first by
// stored key, then (once per old question) by adoption of lesson questions
// imported before keys existed, best matches first across the whole subject.
func resolveQuestions(ctx context.Context, tx pgx.Tx, subject Subject, existing map[uuid.UUID]*existingQuestion, byKey map[string]uuid.UUID, stats *SyncStats) (map[string]uuid.UUID, error) {
	resolved := map[string]uuid.UUID{}
	used := map[uuid.UUID]bool{}
	var pending []manifestRef
	manifestByStatement := map[string]int{}
	for _, lesson := range subject.Lessons {
		for _, q := range lesson.Questions {
			if id, ok := byKey[q.Key]; ok {
				resolved[q.Key] = id
				used[id] = true
				continue
			}
			pending = append(pending, manifestRef{lessonPos: lesson.Position, question: q})
			manifestByStatement[normalizeStatement(q.Statement)]++
		}
	}
	candidatesByStatement := map[string][]*existingQuestion{}
	var candidateIDs []uuid.UUID
	for _, q := range existing {
		if q.key != nil || !q.linked || used[q.id] {
			continue
		}
		norm := normalizeStatement(q.statement)
		if manifestByStatement[norm] == 0 {
			continue
		}
		candidatesByStatement[norm] = append(candidatesByStatement[norm], q)
		candidateIDs = append(candidateIDs, q.id)
	}
	if len(candidateIDs) == 0 {
		return resolved, nil
	}
	options := map[uuid.UUID][]optionRow{}
	rows, err := tx.Query(ctx, `SELECT question_id, id, position, body, is_correct FROM question_options WHERE question_id = ANY($1)`, candidateIDs)
	if err != nil {
		return nil, fmt.Errorf("load candidate options: %w", err)
	}
	for rows.Next() {
		var qid uuid.UUID
		var o optionRow
		if err := rows.Scan(&qid, &o.id, &o.position, &o.body, &o.isCorrect); err != nil {
			rows.Close()
			return nil, err
		}
		options[qid] = append(options[qid], o)
	}
	rows.Close()

	type pair struct {
		key   string
		id    uuid.UUID
		score int
		order int
	}
	var pairs []pair
	for i, ref := range pending {
		norm := normalizeStatement(ref.question.Statement)
		candidates := candidatesByStatement[norm]
		unique := len(candidates) == 1 && manifestByStatement[norm] == 1
		for _, c := range candidates {
			score := adoptionScore(options[c.id], ref.question, c.lessonPos, ref.lessonPos, unique)
			if score == 0 {
				continue
			}
			weighted := score * 10
			if c.lessonPos == ref.lessonPos {
				weighted++
			}
			pairs = append(pairs, pair{key: ref.question.Key, id: c.id, score: weighted, order: i})
		}
	}
	sort.SliceStable(pairs, func(a, b int) bool {
		if pairs[a].score != pairs[b].score {
			return pairs[a].score > pairs[b].score
		}
		return pairs[a].order < pairs[b].order
	})
	for _, p := range pairs {
		if used[p.id] {
			continue
		}
		if _, done := resolved[p.key]; done {
			continue
		}
		resolved[p.key] = p.id
		used[p.id] = true
		stats.QuestionsAdopted++
	}
	return resolved, nil
}

func upsertSource(ctx context.Context, tx pgx.Tx, s *Source) (uuid.UUID, error) {
	var sourceID uuid.UUID
	err := tx.QueryRow(ctx, `
		INSERT INTO question_sources
			(source_type, board, exam_title, organization, role, exam_year, question_ref, source_url, definitive_answer, notes)
		VALUES ($1, NULLIF($2,''), NULLIF($3,''), NULLIF($4,''), NULLIF($5,''), $6, NULLIF($7,''), NULLIF($8,''), NULLIF($9,''), NULLIF($10,''))
		ON CONFLICT (source_type, (COALESCE(question_ref, '')), (COALESCE(source_url, '')))
		DO UPDATE SET board=EXCLUDED.board, exam_title=EXCLUDED.exam_title, organization=EXCLUDED.organization,
			role=EXCLUDED.role, exam_year=EXCLUDED.exam_year, definitive_answer=EXCLUDED.definitive_answer, notes=EXCLUDED.notes
		RETURNING id
	`, s.SourceType, s.Board, s.ExamTitle, s.Organization, s.Role, s.ExamYear, s.QuestionRef, s.SourceURL, s.DefinitiveAnswer, s.Notes).Scan(&sourceID)
	return sourceID, err
}

func insertQuestion(ctx context.Context, tx pgx.Tx, subjectID uuid.UUID, question Question) (uuid.UUID, error) {
	sourceID, err := upsertSource(ctx, tx, question.Source)
	if err != nil {
		return uuid.Nil, fmt.Errorf("source: %w", err)
	}
	var id uuid.UUID
	if err := tx.QueryRow(ctx, `
		INSERT INTO questions (subject_id, statement, explanation, source_id, difficulty, review_status, external_key)
		VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id
	`, subjectID, question.Statement, question.Explanation, sourceID, question.Difficulty, question.ReviewStatus, question.Key).Scan(&id); err != nil {
		return uuid.Nil, fmt.Errorf("create: %w", err)
	}
	for _, option := range question.Options {
		if _, err := tx.Exec(ctx, `INSERT INTO question_options (question_id, body, is_correct, position) VALUES ($1,$2,$3,$4)`, id, option.Body, option.IsCorrect, option.Position); err != nil {
			return uuid.Nil, fmt.Errorf("create option: %w", err)
		}
	}
	return id, nil
}

// updateQuestion rewrites a matched question in place. Alternatives are
// matched to the existing option rows by text (exact, then ignoring case and
// spacing, then by order), so a reordered or lightly edited alternative keeps
// its row, and each student's saved answer is remapped to the new position of
// the alternative they actually picked.
func updateQuestion(ctx context.Context, tx pgx.Tx, id uuid.UUID, question Question, previous *existingQuestion, stats *SyncStats) error {
	var rows []optionRow
	r, err := tx.Query(ctx, `SELECT id, position, body, is_correct FROM question_options WHERE question_id=$1 ORDER BY position`, id)
	if err != nil {
		return fmt.Errorf("load options: %w", err)
	}
	for r.Next() {
		var o optionRow
		if err := r.Scan(&o.id, &o.position, &o.body, &o.isCorrect); err != nil {
			r.Close()
			return err
		}
		rows = append(rows, o)
	}
	r.Close()
	if len(rows) != len(question.Options) {
		return fmt.Errorf("has %d alternatives in the database and %d in the manifest; sync only edits alternatives in place", len(rows), len(question.Options))
	}

	newOpts := append([]Option(nil), question.Options...)
	sort.Slice(newOpts, func(a, b int) bool { return newOpts[a].Position < newOpts[b].Position })
	target := map[uuid.UUID]int{} // row id -> index in newOpts
	taken := make([]bool, len(newOpts))
	match := func(eq func(a, b string) bool) {
		for _, row := range rows {
			if _, ok := target[row.id]; ok {
				continue
			}
			for i, o := range newOpts {
				if !taken[i] && eq(row.body, o.Body) {
					target[row.id], taken[i] = i, true
					break
				}
			}
		}
	}
	match(func(a, b string) bool { return a == b })
	match(func(a, b string) bool { return foldText(a) == foldText(b) })
	match(func(a, b string) bool { return true }) // remaining rows, in position order

	oldCorrect := uuid.Nil
	for _, row := range rows {
		if row.isCorrect {
			oldCorrect = row.id
		}
	}
	answerKeyChanged := false
	remap := map[int32]int32{}
	for _, row := range rows {
		o := newOpts[target[row.id]]
		if row.id == oldCorrect && !o.IsCorrect {
			answerKeyChanged = true
		}
		if row.position != o.Position {
			remap[row.position] = o.Position
		}
		if row.position != o.Position || row.body != o.Body || row.isCorrect != o.IsCorrect {
			if _, err := tx.Exec(ctx, `UPDATE question_options SET position=$2, body=$3, is_correct=$4 WHERE id=$1`, row.id, o.Position, o.Body, o.IsCorrect); err != nil {
				return fmt.Errorf("update option: %w", err)
			}
		}
	}
	if oldCorrect == uuid.Nil {
		answerKeyChanged = false
	}
	if len(remap) > 0 {
		from := make([]int32, 0, len(remap))
		to := make([]int32, 0, len(remap))
		for f, t := range remap {
			from = append(from, f)
			to = append(to, t)
		}
		tag, err := tx.Exec(ctx, `
			UPDATE user_question_attempts a SET selected_position = m.new_pos
			FROM unnest($2::int[], $3::int[]) AS m(old_pos, new_pos)
			WHERE a.question_id = $1 AND a.selected_position = m.old_pos
		`, id, from, to)
		if err != nil {
			return fmt.Errorf("remap attempts: %w", err)
		}
		stats.AttemptsRemapped += int(tag.RowsAffected())
		stats.QuestionsReordered++
	}

	sourceID, err := upsertSource(ctx, tx, question.Source)
	if err != nil {
		return fmt.Errorf("source: %w", err)
	}
	if _, err := tx.Exec(ctx, `
		UPDATE questions SET statement=$2, explanation=$3, source_id=$4, difficulty=$5, review_status=$6, external_key=$7,
			is_active=true, updated_at=now(),
			answer_key_changed_at = CASE WHEN $8 THEN now() ELSE answer_key_changed_at END
		WHERE id=$1
	`, id, question.Statement, question.Explanation, sourceID, question.Difficulty, question.ReviewStatus, question.Key, answerKeyChanged); err != nil {
		return fmt.Errorf("update: %w", err)
	}
	if answerKeyChanged {
		var oldPos, newPos int32
		for _, row := range rows {
			if row.id == oldCorrect {
				oldPos = row.position
			}
		}
		for _, o := range newOpts {
			if o.IsCorrect {
				newPos = o.Position
			}
		}
		if _, err := tx.Exec(ctx, `INSERT INTO question_answer_key_changes (run_id, question_id, previous_correct_position, new_correct_position) VALUES ($1,$2,$3,$4)`,
			stats.RunID, id, oldPos, newPos); err != nil {
			return fmt.Errorf("record answer key change: %w", err)
		}
		stats.AnswerKeysChanged++
	}
	if previous != nil && !previous.isActive {
		stats.QuestionsRevived++
	}
	stats.QuestionsUpdated++
	return nil
}
