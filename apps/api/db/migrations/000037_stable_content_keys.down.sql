DROP TABLE IF EXISTS question_answer_key_changes;
ALTER TABLE courses DROP COLUMN IF EXISTS teaching_method;
DROP INDEX IF EXISTS curriculum_topics_subject_external_key_idx;
ALTER TABLE curriculum_topics DROP COLUMN IF EXISTS external_key;
DROP INDEX IF EXISTS questions_subject_external_key_idx;
ALTER TABLE questions DROP COLUMN IF EXISTS answer_key_changed_at, DROP COLUMN IF EXISTS external_key;
