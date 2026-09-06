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

const CurrentSchemaVersion = 1

type Payload struct {
	SchemaVersion int      `json:"schema_version"`
	Course        Course   `json:"course"`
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
	Questions []Question `json:"questions"`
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
	if payload.SchemaVersion != CurrentSchemaVersion {
		return fmt.Errorf("unsupported schema_version %d (expected %d)", payload.SchemaVersion, CurrentSchemaVersion)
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

		for qi, question := range subject.Questions {
			qprefix := fmt.Sprintf("%s.questions[%d]", prefix, qi)
			if err := validateRequired(qprefix+".statement", question.Statement); err != nil {
				return err
			}
			if len(question.Options) != 5 {
				return fmt.Errorf("%s.options must contain exactly 5 alternatives (A-E)", qprefix)
			}
			optionPositions := make(map[int32]struct{}, 5)
			correct := 0
			for oi, option := range question.Options {
				oprefix := fmt.Sprintf("%s.options[%d]", qprefix, oi)
				if err := validateRequired(oprefix+".body", option.Body); err != nil {
					return err
				}
				if option.Position < 1 || option.Position > 5 {
					return fmt.Errorf("%s.position must be between 1 and 5", oprefix)
				}
				if _, exists := optionPositions[option.Position]; exists {
					return fmt.Errorf("duplicate option position %d in %s", option.Position, qprefix)
				}
				optionPositions[option.Position] = struct{}{}
				if option.IsCorrect {
					correct++
				}
			}
			if len(optionPositions) != 5 || correct != 1 {
				return fmt.Errorf("%s must have positions 1-5 and exactly one correct alternative", qprefix)
			}
		}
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
// entire course tree is written in one transaction; any validation or SQL
// failure rolls the complete import back. Existing children are removed via
// the courses -> subjects -> questions -> question_options cascade.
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

		for _, question := range subject.Questions {
			var questionID uuid.UUID
			err := tx.QueryRow(ctx, `
				INSERT INTO questions (subject_id, statement, explanation)
				VALUES ($1, $2, $3)
				RETURNING id
			`, subjectID, question.Statement, question.Explanation).Scan(&questionID)
			if err != nil {
				return Stats{}, fmt.Errorf("create question: %w", err)
			}
			stats.Questions++

			for _, option := range question.Options {
				if _, err := tx.Exec(ctx, `
					INSERT INTO question_options (question_id, body, is_correct, position)
					VALUES ($1, $2, $3, $4)
				`, questionID, option.Body, option.IsCorrect, option.Position); err != nil {
					return Stats{}, fmt.Errorf("create question option: %w", err)
				}
				stats.Options++
			}
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return Stats{}, fmt.Errorf("commit import: %w", err)
	}
	return stats, nil
}
