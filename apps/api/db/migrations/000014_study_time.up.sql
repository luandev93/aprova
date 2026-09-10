CREATE TABLE IF NOT EXISTS user_study_time (
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    study_date DATE NOT NULL,
    seconds INTEGER NOT NULL DEFAULT 0 CHECK (seconds >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, study_date)
);

CREATE INDEX IF NOT EXISTS user_study_time_user_id_idx ON user_study_time (user_id);

COMMENT ON TABLE user_study_time IS 'Per-day accumulated study time in seconds, built from client heartbeats sent only while a page is visible and the student has interacted recently.';
