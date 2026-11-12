package httpserver

import (
	"context"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/luandev93/aprova/apps/api/internal/db/sqlc"
)

// The admin course-publication action controls Harrison visibility. Editorial
// review remains factual metadata, never rewritten as a clinical approval.
func updateCourseWithAdminRelease(ctx context.Context, pool *pgxpool.Pool, q *sqlc.Queries, params sqlc.UpdateCourseParams) (sqlc.Course, error) {
	current, err := q.GetCourse(ctx, params.ID)
	if err != nil {
		return sqlc.Course{}, err
	}
	if current.Slug != pmpePreparationSlug && params.Slug != pmpePreparationSlug {
		return q.UpdateCourse(ctx, params)
	}
	tx, err := pool.Begin(ctx)
	if err != nil {
		return sqlc.Course{}, err
	}
	defer tx.Rollback(ctx)
	var previousPublished bool
	if err := tx.QueryRow(ctx, "SELECT is_published FROM courses WHERE id=$1 FOR UPDATE", params.ID).Scan(&previousPublished); err != nil {
		return sqlc.Course{}, err
	}
	course, err := q.WithTx(tx).UpdateCourse(ctx, params)
	if err != nil {
		return sqlc.Course{}, err
	}
	status := "ADMIN_STAGED"
	if params.IsPublished {
		status = "ADMIN_RELEASED"
	}
	if previousPublished != params.IsPublished {
		if _, err := tx.Exec(ctx, `
		UPDATE questions q SET is_active=$2, editorial_status=$3, updated_at=now()
		FROM subjects s WHERE q.subject_id=s.id AND s.course_id=$1
		AND q.source_type='MATERIAL_REFERENCIA_ADAPTADO'
		AND q.source_question_ref LIKE 'HARRISON20E:%'
		AND q.editorial_status IN ('ADMIN_STAGED','ADMIN_RELEASED')
	`, params.ID, params.IsPublished, status); err != nil {
			return sqlc.Course{}, err
		}
	}
	if err := tx.Commit(ctx); err != nil {
		return sqlc.Course{}, err
	}
	return course, nil
}
