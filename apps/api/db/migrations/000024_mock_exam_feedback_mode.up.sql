ALTER TABLE mock_exams
    ADD COLUMN IF NOT EXISTS feedback_mode TEXT NOT NULL DEFAULT 'immediate';

ALTER TABLE mock_exams
    DROP CONSTRAINT IF EXISTS mock_exams_feedback_mode_check;

ALTER TABLE mock_exams
    ADD CONSTRAINT mock_exams_feedback_mode_check
    CHECK (feedback_mode IN ('immediate', 'traditional'));

COMMENT ON COLUMN mock_exams.feedback_mode IS
    'immediate = mostra acerto/erro e explicação após cada resposta; traditional = registra respostas sem feedback durante o simulado.';
