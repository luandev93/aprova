ALTER TABLE user_question_attempts DROP COLUMN IF EXISTS mock_exam_id;
DROP TABLE IF EXISTS mock_exam_questions;
DROP TABLE IF EXISTS mock_exams;
ALTER TABLE subjects DROP COLUMN IF EXISTS exam_weight_percent;
