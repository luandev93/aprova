package contentimport

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strings"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const CurrentSchemaVersion = 3

type Payload struct {
	SchemaVersion int       `json:"schema_version"`
	Course        Course    `json:"course"`
	Subjects      []Subject `json:"subjects"`
}

type Course struct {
	Title       string `json:"title"`
	Slug        string `json:"slug"`
	Description string `json:"description"`
	IsPublished bool   `json:"is_published"`
	ModuleSlug  string `json:"module_slug,omitempty"`
	// TeachingMethod: "" or AULA_PRIMEIRO keeps the lesson-first layout;
	// QUESTOES_PRIMEIRO is the APROVADO method (past-exam questions, each
	// followed by its comment, with the lesson summary collapsed).
	TeachingMethod string `json:"teaching_method,omitempty"`
}

type Subject struct {
	Title     string     `json:"title"`
	Position  int32      `json:"position"`
	Topics    []Topic    `json:"topics,omitempty"`
	Questions []Question `json:"questions,omitempty"`
	Lessons   []Lesson   `json:"lessons,omitempty"`
}

type Lesson struct {
	Title           string     `json:"title"`
	Position        int32      `json:"position"`
	ContentMarkdown string     `json:"content_markdown"`
	Questions       []Question `json:"questions"`
	TopicKeys       []string   `json:"topic_keys,omitempty"`
}

type Question struct {
	// Key is the question's stable identity across edits, reorders and
	// regenerations. Required for -sync; never reuse a key for a different
	// question. See docs/conteudo-edicao-sem-perder-progresso.md.
	Key          string   `json:"key,omitempty"`
	Statement    string   `json:"statement"`
	Explanation  string   `json:"explanation"`
	Options      []Option `json:"options"`
	Source       *Source  `json:"source,omitempty"`
	Difficulty   string   `json:"difficulty,omitempty"`
	ReviewStatus string   `json:"review_status,omitempty"`
	TopicKeys    []string `json:"topic_keys,omitempty"`
}

type Topic struct {
	Key       string `json:"key"`
	ParentKey string `json:"parent_key,omitempty"`
	Title     string `json:"title"`
	Position  int32  `json:"position"`
	// Priority classifies the topic against the official edital matrix.
	// Empty defaults to OFICIAL (schema v3 manifests predating this field
	// are all-official, matching their original intent). COMPLEMENTAR marks
	// reusable content that is not part of the edital's expressed core: it
	// stays studyable but is excluded from official coverage and from the
	// weighted mock exam's per-subject quota.
	Priority string `json:"priority,omitempty"`
}

type Source struct {
	SourceType       string `json:"source_type"`
	Board            string `json:"board,omitempty"`
	ExamTitle        string `json:"exam_title,omitempty"`
	Organization     string `json:"organization,omitempty"`
	Role             string `json:"role,omitempty"`
	ExamYear         *int32 `json:"exam_year,omitempty"`
	QuestionRef      string `json:"question_ref,omitempty"`
	SourceURL        string `json:"source_url,omitempty"`
	DefinitiveAnswer string `json:"definitive_answer,omitempty"`
	Notes            string `json:"notes,omitempty"`
}

type Option struct {
	Body      string `json:"body"`
	IsCorrect bool   `json:"is_correct"`
	Position  int32  `json:"position"`
}

type Stats struct {
	Courses   int
	Subjects  int
	Lessons   int
	Questions int
	Options   int
	Topics    int
	Sources   int
}

func Decode(data []byte) (Payload, error) {
	var payload Payload
	dec := json.NewDecoder(strings.NewReader(string(data)))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&payload); err != nil {
		return Payload{}, fmt.Errorf("decode content: %w", err)
	}
	if err := Validate(payload); err != nil {
		return Payload{}, err
	}
	return payload, nil
}

func Validate(payload Payload) error {
	if payload.SchemaVersion < 1 || payload.SchemaVersion > CurrentSchemaVersion {
		return fmt.Errorf("unsupported schema_version %d (expected 1, 2 or %d)", payload.SchemaVersion, CurrentSchemaVersion)
	}
	if err := validateRequired("course.title", payload.Course.Title); err != nil {
		return err
	}
	if err := validateRequired("course.slug", payload.Course.Slug); err != nil {
		return err
	}
	if len(payload.Subjects) == 0 {
		return errors.New("course must contain at least one subject")
	}
	if m := payload.Course.TeachingMethod; m != "" && m != "AULA_PRIMEIRO" && m != "QUESTOES_PRIMEIRO" {
		return fmt.Errorf("course.teaching_method must be AULA_PRIMEIRO or QUESTOES_PRIMEIRO")
	}
	questionKeys := map[string]string{}

	positions := make(map[int32]struct{}, len(payload.Subjects))
	for si, subject := range payload.Subjects {
		prefix := fmt.Sprintf("subjects[%d]", si)
		if err := validateRequired(prefix+".title", subject.Title); err != nil {
			return err
		}
		if subject.Position < 1 {
			return fmt.Errorf("%s.position must be >= 1", prefix)
		}
		if _, exists := positions[subject.Position]; exists {
			return fmt.Errorf("duplicate subject position %d", subject.Position)
		}
		positions[subject.Position] = struct{}{}

		if payload.SchemaVersion >= 2 {
			topicKeys := map[string]struct{}{}
			if payload.SchemaVersion == 3 {
				if len(subject.Topics) == 0 {
					return fmt.Errorf("%s must contain at least one topic", prefix)
				}
				topicPositions := map[int32]struct{}{}
				for ti, topic := range subject.Topics {
					tpref := fmt.Sprintf("%s.topics[%d]", prefix, ti)
					if err := validateRequired(tpref+".key", topic.Key); err != nil {
						return err
					}
					if err := validateRequired(tpref+".title", topic.Title); err != nil {
						return err
					}
					if topic.Position < 1 {
						return fmt.Errorf("%s.position must be >= 1", tpref)
					}
					if topic.Priority != "" && topic.Priority != "OFICIAL" && topic.Priority != "COMPLEMENTAR" {
						return fmt.Errorf("%s.priority must be OFICIAL or COMPLEMENTAR", tpref)
					}
					if _, ok := topicKeys[topic.Key]; ok {
						return fmt.Errorf("duplicate topic key %q in %s", topic.Key, prefix)
					}
					if _, ok := topicPositions[topic.Position]; ok {
						return fmt.Errorf("duplicate topic position %d in %s", topic.Position, prefix)
					}
					topicKeys[topic.Key], topicPositions[topic.Position] = struct{}{}, struct{}{}
				}
				for ti, topic := range subject.Topics {
					if topic.ParentKey != "" {
						if _, ok := topicKeys[topic.ParentKey]; !ok {
							return fmt.Errorf("%s.topics[%d].parent_key references unknown topic %q", prefix, ti, topic.ParentKey)
						}
						if topic.ParentKey == topic.Key {
							return fmt.Errorf("%s.topics[%d] cannot be its own parent", prefix, ti)
						}
					}
				}
				parents := map[string]string{}
				for _, topic := range subject.Topics {
					parents[topic.Key] = topic.ParentKey
				}
				for key := range parents {
					seen := map[string]bool{}
					for current := key; current != ""; current = parents[current] {
						if seen[current] {
							return fmt.Errorf("%s.topics contains a parent cycle involving %q", prefix, current)
						}
						seen[current] = true
					}
				}
			}
			if len(subject.Lessons) == 0 {
				return fmt.Errorf("%s must contain at least one lesson", prefix)
			}
			lessonPositions := make(map[int32]struct{}, len(subject.Lessons))
			for li, lesson := range subject.Lessons {
				lpref := fmt.Sprintf("%s.lessons[%d]", prefix, li)
				if err := validateRequired(lpref+".title", lesson.Title); err != nil {
					return err
				}
				if err := validateRequired(lpref+".content_markdown", lesson.ContentMarkdown); err != nil {
					return err
				}
				if lesson.Position < 1 {
					return fmt.Errorf("%s.position must be >= 1", lpref)
				}
				if _, exists := lessonPositions[lesson.Position]; exists {
					return fmt.Errorf("duplicate lesson position %d in %s", lesson.Position, prefix)
				}
				lessonPositions[lesson.Position] = struct{}{}
				// Aula-primeiro courses (teoria + banco) admit a lesson with no
				// question bank. The question-first method still requires questions.
				if len(lesson.Questions) == 0 && payload.Course.TeachingMethod == "QUESTOES_PRIMEIRO" {
					return fmt.Errorf("%s must contain at least one question", lpref)
				}
				if payload.SchemaVersion == 3 {
					if err := validateTopicKeys(lpref+".topic_keys", lesson.TopicKeys, topicKeys); err != nil {
						return err
					}
				}
				for qi, question := range lesson.Questions {
					minOptions := 5
					if payload.SchemaVersion == 3 {
						// Schema v3 (Método APROVADO): provas de várias bancas, com 2
						// (certo/errado) a 5 alternativas.
						minOptions = 2
					}
					if err := validateQuestionOptions(fmt.Sprintf("%s.questions[%d]", lpref, qi), question, minOptions); err != nil {
						return err
					}
					if question.Key != "" {
						qpref := fmt.Sprintf("%s.questions[%d]", lpref, qi)
						if strings.TrimSpace(question.Key) != question.Key {
							return fmt.Errorf("%s.key must not have surrounding spaces", qpref)
						}
						if previous, ok := questionKeys[question.Key]; ok {
							return fmt.Errorf("%s.key %q duplicates %s", qpref, question.Key, previous)
						}
						questionKeys[question.Key] = qpref
					}
					if payload.SchemaVersion == 3 {
						qpref := fmt.Sprintf("%s.questions[%d]", lpref, qi)
						if err := validateV3Question(qpref, question, topicKeys); err != nil {
							return err
						}
					}
				}
			}
			if len(subject.Questions) > 0 {
				return fmt.Errorf("%s.questions is only supported by schema_version 1; put questions inside lessons", prefix)
			}
		} else {
			for qi, question := range subject.Questions {
				if err := validateQuestion(fmt.Sprintf("%s.questions[%d]", prefix, qi), question); err != nil {
					return err
				}
			}
			if len(subject.Lessons) > 0 {
				return fmt.Errorf("%s.lessons is not supported by schema_version 1", prefix)
			}
		}
	}
	return nil
}

func validateTopicKeys(field string, keys []string, known map[string]struct{}) error {
	if len(keys) == 0 {
		return fmt.Errorf("%s must contain at least one topic key", field)
	}
	seen := map[string]struct{}{}
	for _, key := range keys {
		if _, ok := known[key]; !ok {
			return fmt.Errorf("%s references unknown topic %q", field, key)
		}
		if _, ok := seen[key]; ok {
			return fmt.Errorf("%s contains duplicate topic %q", field, key)
		}
		seen[key] = struct{}{}
	}
	return nil
}

func validateV3Question(prefix string, question Question, topics map[string]struct{}) error {
	if question.Source == nil {
		return fmt.Errorf("%s.source is required", prefix)
	}
	validSource := map[string]bool{"OFICIAL_IGEDUC": true, "OFICIAL_OUTRA_BANCA": true, "INEDITA_APROVA_VALIDADA": true, "LEGADO_NAO_OFICIAL": true}
	if !validSource[question.Source.SourceType] {
		return fmt.Errorf("%s.source.source_type is invalid", prefix)
	}
	if question.Source.SourceType != "INEDITA_APROVA_VALIDADA" && strings.TrimSpace(question.Source.QuestionRef) == "" && strings.TrimSpace(question.Source.SourceURL) == "" {
		return fmt.Errorf("%s.source requires question_ref or source_url", prefix)
	}
	if question.Difficulty != "FACIL" && question.Difficulty != "MEDIO" && question.Difficulty != "DIFICIL" {
		return fmt.Errorf("%s.difficulty is invalid", prefix)
	}
	if question.ReviewStatus != "PENDENTE" && question.ReviewStatus != "VALIDADA" && question.ReviewStatus != "BLOQUEADA" {
		return fmt.Errorf("%s.review_status is invalid", prefix)
	}
	return validateTopicKeys(prefix+".topic_keys", question.TopicKeys, topics)
}

func validateQuestion(prefix string, question Question) error {
	return validateQuestionOptions(prefix, question, 5)
}

// validateQuestionOptions exige de minOptions a 5 alternativas, nas posições
// 1..n sem buracos, com exatamente uma correta.
func validateQuestionOptions(prefix string, question Question, minOptions int) error {
	if err := validateRequired(prefix+".statement", question.Statement); err != nil {
		return err
	}
	n := len(question.Options)
	if n < minOptions || n > 5 {
		if minOptions == 5 {
			return fmt.Errorf("%s.options must contain exactly 5 alternatives (A-E)", prefix)
		}
		return fmt.Errorf("%s.options must contain %d to 5 alternatives", prefix, minOptions)
	}
	optionPositions := make(map[int32]struct{}, n)
	correct := 0
	for oi, option := range question.Options {
		oprefix := fmt.Sprintf("%s.options[%d]", prefix, oi)
		if err := validateRequired(oprefix+".body", option.Body); err != nil {
			return err
		}
		if option.Position < 1 || option.Position > int32(n) {
			return fmt.Errorf("%s.position must be between 1 and %d", oprefix, n)
		}
		if _, exists := optionPositions[option.Position]; exists {
			return fmt.Errorf("duplicate option position %d in %s", option.Position, prefix)
		}
		optionPositions[option.Position] = struct{}{}
		if option.IsCorrect {
			correct++
		}
	}
	if len(optionPositions) != n || correct != 1 {
		return fmt.Errorf("%s must have positions 1-%d and exactly one correct alternative", prefix, n)
	}
	return nil
}

func validateRequired(field, value string) error {
	if strings.TrimSpace(value) == "" {
		return fmt.Errorf("%s is required", field)
	}
	return nil
}

// Import replaces the course identified by slug when replace is true. The
// entire course tree is written in one transaction. Schema v1 keeps the
// original subject -> questions structure; schema v2 persists explicit
// lessons and links each question to its lesson.
func Import(ctx context.Context, pool *pgxpool.Pool, payload Payload, replace bool) (Stats, error) {
	return ImportWithOptions(ctx, pool, payload, ImportOptions{Replace: replace})
}

// ImportOptions controls the destructive import. AllowProgressLoss must be
// set explicitly to -replace a course that already has student answers or
// completed lessons: replacing deletes the course and, by cascade, every
// attempt. Routine content edits should use Sync instead.
type ImportOptions struct {
	Replace           bool
	AllowProgressLoss bool
}

// ErrCourseHasProgress is returned when -replace would delete student data.
var ErrCourseHasProgress = errors.New("course has student progress; use -sync to update content in place (or -allow-progress-loss to really delete it)")

func ImportWithOptions(ctx context.Context, pool *pgxpool.Pool, payload Payload, opts ImportOptions) (Stats, error) {
	replace := opts.Replace
	if err := Validate(payload); err != nil {
		return Stats{}, err
	}

	tx, err := pool.BeginTx(ctx, pgx.TxOptions{})
	if err != nil {
		return Stats{}, fmt.Errorf("begin transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	var existing uuid.UUID
	var existingModuleID *uuid.UUID
	var existingIsPublished bool
	replacingExisting := false
	err = tx.QueryRow(ctx, `SELECT id, module_id, is_published FROM courses WHERE slug = $1`, payload.Course.Slug).Scan(&existing, &existingModuleID, &existingIsPublished)
	if err == nil {
		if !replace {
			return Stats{}, fmt.Errorf("course slug %q already exists; rerun with --replace to replace it", payload.Course.Slug)
		}
		replacingExisting = true
		if !opts.AllowProgressLoss {
			var progress int64
			if err := tx.QueryRow(ctx, `
				SELECT (SELECT count(*) FROM user_question_attempts a JOIN questions q ON q.id = a.question_id JOIN subjects s ON s.id = q.subject_id WHERE s.course_id = $1)
				     + (SELECT count(*) FROM user_lesson_progress p JOIN lessons l ON l.id = p.lesson_id JOIN subjects s ON s.id = l.subject_id WHERE s.course_id = $1)
			`, existing).Scan(&progress); err != nil {
				return Stats{}, fmt.Errorf("check student progress: %w", err)
			}
			if progress > 0 {
				return Stats{}, fmt.Errorf("course %q: %w", payload.Course.Slug, ErrCourseHasProgress)
			}
		}
		if _, err := tx.Exec(ctx, `DELETE FROM courses WHERE id = $1`, existing); err != nil {
			return Stats{}, fmt.Errorf("remove existing course: %w", err)
		}
	} else if !errors.Is(err, pgx.ErrNoRows) {
		return Stats{}, fmt.Errorf("check existing course: %w", err)
	}

	// Manifests always ship is_published: false (a fresh import must never
	// auto-publish), so --replace must not use it to silently unpublish a
	// course that was already live — that's an operator decision made
	// through the admin UI, not something a content refresh should undo.
	isPublished := payload.Course.IsPublished
	if replacingExisting {
		isPublished = existingIsPublished
	}

	var moduleID any
	if payload.Course.ModuleSlug != "" {
		var resolved uuid.UUID
		if err := tx.QueryRow(ctx, `SELECT id FROM modules WHERE slug = $1`, payload.Course.ModuleSlug).Scan(&resolved); err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return Stats{}, fmt.Errorf("module slug %q does not exist", payload.Course.ModuleSlug)
			}
			return Stats{}, fmt.Errorf("resolve module slug %q: %w", payload.Course.ModuleSlug, err)
		}
		moduleID = resolved
	} else if existingModuleID != nil {
		moduleID = *existingModuleID
	}

	var courseID uuid.UUID
	err = tx.QueryRow(ctx, `
		INSERT INTO courses (title, slug, description, is_published, module_id, teaching_method)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id
	`, payload.Course.Title, payload.Course.Slug, payload.Course.Description, isPublished, moduleID, teachingMethod(payload.Course.TeachingMethod)).Scan(&courseID)
	if err != nil {
		return Stats{}, fmt.Errorf("create course: %w", err)
	}

	stats := Stats{Courses: 1}
	for _, subject := range payload.Subjects {
		var subjectID uuid.UUID
		err := tx.QueryRow(ctx, `
			INSERT INTO subjects (course_id, title, position)
			VALUES ($1, $2, $3)
			RETURNING id
		`, courseID, subject.Title, subject.Position).Scan(&subjectID)
		if err != nil {
			return Stats{}, fmt.Errorf("create subject %q: %w", subject.Title, err)
		}
		stats.Subjects++
		topicIDs := map[string]uuid.UUID{}
		if payload.SchemaVersion == 3 {
			pending := append([]Topic(nil), subject.Topics...)
			for len(pending) > 0 {
				progress := false
				next := pending[:0]
				for _, topic := range pending {
					var parentID any
					if topic.ParentKey != "" {
						id, ok := topicIDs[topic.ParentKey]
						if !ok {
							next = append(next, topic)
							continue
						}
						parentID = id
					}
					var topicID uuid.UUID
					if err := tx.QueryRow(ctx, `
						INSERT INTO curriculum_topics (subject_id, parent_id, title, position, priority, external_key)
						VALUES ($1, $2, $3, $4, $5, $6) RETURNING id
					`, subjectID, parentID, topic.Title, topic.Position, topicPriority(topic.Priority), topic.Key).Scan(&topicID); err != nil {
						return Stats{}, fmt.Errorf("create topic %q: %w", topic.Title, err)
					}
					topicIDs[topic.Key] = topicID
					stats.Topics++
					progress = true
				}
				if !progress {
					return Stats{}, fmt.Errorf("topic hierarchy for subject %q contains a cycle", subject.Title)
				}
				pending = next
			}
		}

		if payload.SchemaVersion == 1 {
			if err := importQuestions(ctx, tx, payload.SchemaVersion, subjectID, uuid.Nil, nil, subject.Questions, &stats); err != nil {
				return Stats{}, err
			}
			continue
		}

		for _, lesson := range subject.Lessons {
			var lessonID uuid.UUID
			err := tx.QueryRow(ctx, `
				INSERT INTO lessons (subject_id, title, content_markdown, position)
				VALUES ($1, $2, $3, $4)
				RETURNING id
			`, subjectID, lesson.Title, lesson.ContentMarkdown, lesson.Position).Scan(&lessonID)
			if err != nil {
				return Stats{}, fmt.Errorf("create lesson %q: %w", lesson.Title, err)
			}
			stats.Lessons++
			if payload.SchemaVersion == 3 {
				for _, key := range lesson.TopicKeys {
					if _, err := tx.Exec(ctx, `INSERT INTO lesson_topics (lesson_id, topic_id) VALUES ($1, $2)`, lessonID, topicIDs[key]); err != nil {
						return Stats{}, fmt.Errorf("link lesson to topic %q: %w", key, err)
					}
				}
			}
			if err := importQuestions(ctx, tx, payload.SchemaVersion, subjectID, lessonID, topicIDs, lesson.Questions, &stats); err != nil {
				return Stats{}, err
			}
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return Stats{}, fmt.Errorf("commit import: %w", err)
	}
	return stats, nil
}

func teachingMethod(method string) string {
	if method == "" {
		return "AULA_PRIMEIRO"
	}
	return method
}

func topicPriority(priority string) string {
	if priority == "" {
		return "OFICIAL"
	}
	return priority
}

func importQuestions(ctx context.Context, tx pgx.Tx, schemaVersion int, subjectID, lessonID uuid.UUID, topicIDs map[string]uuid.UUID, questions []Question, stats *Stats) error {
	for position, question := range questions {
		var questionID uuid.UUID
		var err error
		if schemaVersion == 3 {
			var sourceID uuid.UUID
			s := question.Source
			err = tx.QueryRow(ctx, `
				INSERT INTO question_sources
					(source_type, board, exam_title, organization, role, exam_year, question_ref, source_url, definitive_answer, notes)
				VALUES ($1, NULLIF($2,''), NULLIF($3,''), NULLIF($4,''), NULLIF($5,''), $6, NULLIF($7,''), NULLIF($8,''), NULLIF($9,''), NULLIF($10,''))
				ON CONFLICT (source_type, (COALESCE(question_ref, '')), (COALESCE(source_url, '')))
				DO UPDATE SET board=EXCLUDED.board, exam_title=EXCLUDED.exam_title, organization=EXCLUDED.organization,
					role=EXCLUDED.role, exam_year=EXCLUDED.exam_year, definitive_answer=EXCLUDED.definitive_answer, notes=EXCLUDED.notes
				RETURNING id
			`, s.SourceType, s.Board, s.ExamTitle, s.Organization, s.Role, s.ExamYear, s.QuestionRef, s.SourceURL, s.DefinitiveAnswer, s.Notes).Scan(&sourceID)
			if err == nil {
				stats.Sources++
				err = tx.QueryRow(ctx, `
					INSERT INTO questions (subject_id, statement, explanation, source_id, difficulty, review_status, external_key)
					VALUES ($1, $2, $3, $4, $5, $6, NULLIF($7, '')) RETURNING id
				`, subjectID, question.Statement, question.Explanation, sourceID, question.Difficulty, question.ReviewStatus, question.Key).Scan(&questionID)
			}
		} else {
			err = tx.QueryRow(ctx, `
				INSERT INTO questions (subject_id, statement, explanation)
				VALUES ($1, $2, $3) RETURNING id
			`, subjectID, question.Statement, question.Explanation).Scan(&questionID)
		}
		if err != nil {
			return fmt.Errorf("create question: %w", err)
		}
		stats.Questions++

		if lessonID != uuid.Nil {
			if _, err := tx.Exec(ctx, `
				INSERT INTO lesson_questions (lesson_id, question_id, position)
				VALUES ($1, $2, $3)
			`, lessonID, questionID, position+1); err != nil {
				return fmt.Errorf("link question to lesson: %w", err)
			}
		}
		if schemaVersion == 3 {
			for _, key := range question.TopicKeys {
				if _, err := tx.Exec(ctx, `INSERT INTO question_topics (question_id, topic_id) VALUES ($1, $2)`, questionID, topicIDs[key]); err != nil {
					return fmt.Errorf("link question to topic %q: %w", key, err)
				}
			}
		}

		for _, option := range question.Options {
			if _, err := tx.Exec(ctx, `
				INSERT INTO question_options (question_id, body, is_correct, position)
				VALUES ($1, $2, $3, $4)
			`, questionID, option.Body, option.IsCorrect, option.Position); err != nil {
				return fmt.Errorf("create question option: %w", err)
			}
			stats.Options++
		}
	}
	return nil
}
