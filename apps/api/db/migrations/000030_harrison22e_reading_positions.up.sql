-- Only Harrison 22E study resume positions, isolated from all prior progress.
-- No existing user, lesson, attempt or completion record is updated.
CREATE TABLE IF NOT EXISTS harrison22e_reading_positions (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    page_index INTEGER NOT NULL DEFAULT 0 CHECK (page_index BETWEEN 0 AND 100000),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, lesson_id)
);

CREATE INDEX IF NOT EXISTS harrison22e_reading_positions_recent_idx
    ON harrison22e_reading_positions (user_id, updated_at DESC);
