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

const CurrentSchemaVersion = 2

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
}

type Subject struct {
	Title     string     `json:"title"`
	Position  int32      `json:"position"`
	Questions []Question `json:"questions,omitempty"`
	Lessons   []Lesson   `json:"lessons,omitempty"`
}

type Lesson struct {
	Title           string     `json:"title"`
	Position        int32      `json:"position"`
	ContentMarkdown string     `json:"content_markdown"`
	Questions       []Question `json:"questions"`
}

type Question struct {
	Statement   string   `json:"statement"`
	Explanation string   `json:"explanation"`
	Options     []Option `json:"options"`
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
	if payload.SchemaVersion != 1 && payload.SchemaVersion != CurrentSchemaVersion {
		return fmt.Errorf("unsupported schema_version %d (expected 1 or %d)", payload.SchemaVersion, CurrentSchemaVersion)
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

		if payload.SchemaVersion == 2 {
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
				if len(lesson.Questions) == 0 {
					return fmt.Errorf("%s must contain at least one question", lpref)
				}
				for qi, question := range lesson.Questions {
					if err := validateQuestion(fmt.Sprintf("%s.questions[%d]", lpref, qi), question); err != nil {
						return err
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

func validateQuestion(prefix string, question Question) error {
	if err := validateRequired(prefix+".statement", question.Statement); err != nil {
		return err
	}
	if len(question.Options) != 5 {
		return fmt.Errorf("%s.options must contain exactly 5 alternatives (A-E)", prefix)
	}
	optionPositions := make(map[int32]struct{}, 5)
	correct := 0
	for oi, option := range question.Options {
		oprefix := fmt.Sprintf("%s.options[%d]", prefix, oi)
		if err := validateRequired(oprefix+".body", option.Body); err != nil {
			return err
		}
		if option.Position < 1 || option.Position > 5 {
			return fmt.Errorf("%s.position must be between 1 and 5", oprefix)
		}
		if _, exists := optionPositions[option.Position]; exists {
			return fmt.Errorf("duplicate option position %d in %s", option.Position, prefix)
		}
		optionPositions[option.Position] = struct{}{}
		if option.IsCorrect {
			correct++
		}
	}
	if len(optionPositions) != 5 || correct != 1 {
		return fmt.Errorf("%s must have positions 1-5 and exactly one correct alternative", prefix)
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
	if err := Validate(payload); err != nil {
		return Stats{}, err
	}

	tx, err := pool.BeginTx(ctx, pgx.TxOptions{})
	if err != nil {
		return Stats{}, fmt.Errorf("begin transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	var existing uuid.UUID
	err = tx.QueryRow(ctx, `SELECT id FROM courses WHERE slug = $1`, payload.Course.Slug).Scan(&existing)
	if err == nil {
		if !replace {
			return Stats{}, fmt.Errorf("course slug %q already exists; rerun with --replace to replace it", payload.Course.Slug)
		}
		if _, err := tx.Exec(ctx, `DELETE FROM courses WHERE id = $1`, existing); err != nil {
			return Stats{}, fmt.Errorf("remove existing course: %w", err)
		}
	} else if !errors.Is(err, pgx.ErrNoRows) {
		return Stats{}, fmt.Errorf("check existing course: %w", err)
	}

	var courseID uuid.UUID
	err = tx.QueryRow(ctx, `
		INSERT INTO courses (title, slug, description, is_published)
		VALUES ($1, $2, $3, $4)
		RETURNING id
	`, payload.Course.Title, payload.Course.Slug, payload.Course.Description, payload.Course.IsPublished).Scan(&courseID)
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

		if payload.SchemaVersion == 1 {
			if err := importQuestions(ctx, tx, subjectID, uuid.Nil, subject.Questions, &stats); err != nil {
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
			if err := importQuestions(ctx, tx, subjectID, lessonID, lesson.Questions, &stats); err != nil {
				return Stats{}, err
			}
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return Stats{}, fmt.Errorf("commit import: %w", err)
	}
	return stats, nil
}

func importQuestions(ctx context.Context, tx pgx.Tx, subjectID, lessonID uuid.UUID, questions []Question, stats *Stats) error {
	for position, question := range questions {
		var questionID uuid.UUID
		err := tx.QueryRow(ctx, `
			INSERT INTO questions (subject_id, statement, explanation)
			VALUES ($1, $2, $3)
			RETURNING id
		`, subjectID, question.Statement, question.Explanation).Scan(&questionID)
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
