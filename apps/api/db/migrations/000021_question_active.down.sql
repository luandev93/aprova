DROP INDEX IF EXISTS question_rectification_audit_course_run_idx;
DROP TABLE IF EXISTS question_rectification_audit;
DROP INDEX IF EXISTS questions_subject_active_idx;
ALTER TABLE questions DROP COLUMN IF EXISTS is_active;
