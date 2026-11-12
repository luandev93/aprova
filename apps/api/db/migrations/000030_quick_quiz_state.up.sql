CREATE TABLE IF NOT EXISTS user_quick_quiz_state (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    quiz_key TEXT NOT NULL,
    state JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, quiz_key)
);

CREATE INDEX IF NOT EXISTS idx_user_quick_quiz_state_updated_at
    ON user_quick_quiz_state(updated_at DESC);
