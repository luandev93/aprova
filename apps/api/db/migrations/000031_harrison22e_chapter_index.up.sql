-- Harrison 22E source table of contents. Index metadata only, not 505 lesson bodies.
-- This migration is additive, does not touch any existing student record,
-- and must be exercised in isolated staging before any production authorization.
CREATE TABLE IF NOT EXISTS harrison22e_chapter_index (
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
    chapter_number SMALLINT NOT NULL CHECK (chapter_number BETWEEN 1 AND 505),
    title TEXT NOT NULL CHECK (length(trim(title)) > 0),
    source_pdf_page INTEGER NOT NULL CHECK (source_pdf_page > 0),
    source_markdown_sha256 VARCHAR(64) NOT NULL CHECK (source_markdown_sha256 ~ '^[a-f0-9]{64}$'),
    editorial_status TEXT NOT NULL DEFAULT 'UNREVIEWED'
        CHECK (editorial_status IN ('UNREVIEWED','IN_REVIEW','APPROVED')),
    body_span_verified BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (course_id, chapter_number),
    UNIQUE (subject_id, chapter_number)
);

CREATE INDEX IF NOT EXISTS harrison22e_chapter_index_subject_order_idx
    ON harrison22e_chapter_index(subject_id, chapter_number);
