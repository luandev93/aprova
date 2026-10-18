package contentimport

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// ChallengeBatch adds brand-new questions to one existing subject. Unlike
// Payload/Lesson, there is no lesson here on purpose: these questions never
// get a lesson_questions row, so they never surface in lesson study
// (course_study.go requires that join) but are picked up by mock exams,
// which select straight from questions by subject_id (mock_exams.go). This
// is the additive channel for content that must reach students without
// touching (or risking) anything already imported.
type ChallengeBatch struct {
	SubjectTitle string     `json:"subject_title"`
	Questions    []Question `json:"questions"`
}

type ChallengePayload struct {
	CourseSlug string           `json:"course_slug"`
	Batches    []ChallengeBatch `json:"batches"`
}

type ChallengeStats struct {
	Questions int
	Options   int
	Skipped   int
}

// DecodeChallenge parses a challenge-questions file. It does not reject
// unknown fields (unlike Decode): authoring files carry an editorial
// "topic_hint" per question that the importer itself has no use for.
func DecodeChallenge(data []byte) (ChallengePayload, error) {
	var payload ChallengePayload
	if err := json.Unmarshal(data, &payload); err != nil {
		return ChallengePayload{}, fmt.Errorf("decode challenge content: %w", err)
	}
	if err := ValidateChallenge(payload); err != nil {
		return ChallengePayload{}, err
	}
	return payload, nil
}

func ValidateChallenge(payload ChallengePayload) error {
	if err := validateRequired("course_slug", payload.CourseSlug); err != nil {
		return err
	}
	if len(payload.Batches) == 0 {
		return errors.New("challenge payload must contain at least one batch")
	}
	for bi, batch := range payload.Batches {
		prefix := fmt.Sprintf("batches[%d]", bi)
		if err := validateRequired(prefix+".subject_title", batch.SubjectTitle); err != nil {
			return err
		}
		if len(batch.Questions) == 0 {
			return fmt.Errorf("%s must contain at least one question", prefix)
		}
		for qi, question := range batch.Questions {
			qprefix := fmt.Sprintf("%s.questions[%d]", prefix, qi)
			if err := validateQuestion(qprefix, question); err != nil {
				return err
			}
			if err := validateRequired(qprefix+".explanation", question.Explanation); err != nil {
				return err
			}
			if question.Difficulty != "FACIL" && question.Difficulty != "MEDIO" && question.Difficulty != "DIFICIL" {
				return fmt.Errorf("%s.difficulty is invalid", qprefix)
			}
		}
	}
	return nil
}

// ImportChallengeQuestions inserts new questions into subjects of a course
// that has already been imported, never touching courses, subjects, lessons,
// lesson_questions, or any pre-existing question — there is no DELETE
// anywhere in this path, and every write is scoped to rows this call creates
// itself. A question is skipped (not duplicated) when one with the same
// statement already exists under the target subject, which makes reruns
// safe. dryRun validates and reports what would happen, then rolls back.
func ImportChallengeQuestions(ctx context.Context, pool *pgxpool.Pool, payload ChallengePayload, dryRun bool) (ChallengeStats, error) {
	var stats ChallengeStats

	tx, err := pool.BeginTx(ctx, pgx.TxOptions{})
	if err != nil {
		return stats, fmt.Errorf("begin transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	var courseID uuid.UUID
	if err := tx.QueryRow(ctx, `SELECT id FROM courses WHERE slug = $1`, payload.CourseSlug).Scan(&courseID); err != nil {
		return stats, fmt.Errorf("course %q not found: %w", payload.CourseSlug, err)
	}

	for _, batch := range payload.Batches {
		var subjectID uuid.UUID
		if err := tx.QueryRow(ctx, `SELECT id FROM subjects WHERE course_id = $1 AND title = $2`, courseID, batch.SubjectTitle).
			Scan(&subjectID); err != nil {
			return stats, fmt.Errorf("subject %q not found in course %q: %w", batch.SubjectTitle, payload.CourseSlug, err)
		}

		for _, question := range batch.Questions {
			var exists bool
			if err := tx.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM questions WHERE subject_id = $1 AND statement = $2)`,
				subjectID, question.Statement).Scan(&exists); err != nil {
				return stats, fmt.Errorf("check duplicate statement: %w", err)
			}
			if exists {
				stats.Skipped++
				continue
			}

			var questionID uuid.UUID
			if err := tx.QueryRow(ctx, `
				INSERT INTO questions (subject_id, statement, explanation, difficulty, review_status, source_type)
				VALUES ($1, $2, $3, $4, 'VALIDADA', 'INEDITA_APROVA_VALIDADA')
				RETURNING id
			`, subjectID, question.Statement, question.Explanation, question.Difficulty).Scan(&questionID); err != nil {
				return stats, fmt.Errorf("insert question: %w", err)
			}
			stats.Questions++

			for _, option := range question.Options {
				if _, err := tx.Exec(ctx, `
					INSERT INTO question_options (question_id, body, is_correct, position)
					VALUES ($1, $2, $3, $4)
				`, questionID, option.Body, option.IsCorrect, option.Position); err != nil {
					return stats, fmt.Errorf("insert option: %w", err)
				}
				stats.Options++
			}
		}
	}

	if dryRun {
		return stats, nil
	}
	if err := tx.Commit(ctx); err != nil {
		return stats, fmt.Errorf("commit: %w", err)
	}
	return stats, nil
}
