-- Harrison adapted-reference imports stay editorially gated and inactive.
-- Additive metadata only; existing questions are tagged UNTRACKED and are not
-- reclassified as approved or validated by this migration.

ALTER TABLE question_sources
    DROP CONSTRAINT IF EXISTS question_sources_source_type_check;

ALTER TABLE question_sources
    ADD CONSTRAINT question_sources_source_type_check
    CHECK (source_type IN (
        'OFICIAL_IGEDUC',
        'OFICIAL_OUTRA_BANCA',
        'INEDITA_APROVA_VALIDADA',
        'LEGADO_NAO_OFICIAL',
        'MATERIAL_REFERENCIA_ADAPTADO'
    ));

ALTER TABLE questions
    DROP CONSTRAINT IF EXISTS questions_source_type_check;

ALTER TABLE questions
    ADD CONSTRAINT questions_source_type_check
    CHECK (source_type IN (
        'OFICIAL_IGEDUC',
        'OFICIAL_OUTRA_BANCA',
        'INEDITA_APROVA_VALIDADA',
        'MATERIAL_REFERENCIA_ADAPTADO'
    ));

ALTER TABLE question_sources
    ADD COLUMN IF NOT EXISTS source_title TEXT,
    ADD COLUMN IF NOT EXISTS source_edition TEXT,
    ADD COLUMN IF NOT EXISTS source_publication_year INTEGER;

ALTER TABLE questions
    ADD COLUMN IF NOT EXISTS editorial_status TEXT NOT NULL DEFAULT 'UNTRACKED',
    ADD COLUMN IF NOT EXISTS editorial_batch TEXT;

ALTER TABLE questions
    ADD CONSTRAINT questions_editorial_status_check
    CHECK (editorial_status IN (
        'UNTRACKED',
        'PREPARED_QA',
        'APPROVED',
        'REJECTED',
        'SUPERSEDED'
    ));

-- A PREPARED_QA question must never be eligible for student-facing content.
ALTER TABLE questions
    ADD CONSTRAINT questions_prepared_qa_inactive_check
    CHECK (
        editorial_status <> 'PREPARED_QA'
        OR (review_status = 'PENDENTE' AND is_active = false)
    );

ALTER TABLE questions
    ADD CONSTRAINT questions_rejected_or_superseded_inactive_check
    CHECK (
        editorial_status NOT IN ('REJECTED', 'SUPERSEDED')
        OR is_active = false
    );

ALTER TABLE questions
    ADD CONSTRAINT questions_approved_review_validated_check
    CHECK (
        editorial_status <> 'APPROVED'
        OR review_status = 'VALIDADA'
    );

-- Harrison batch files do not establish difficulty. Permit NULL while
-- preserving the existing MEDIO default for legacy question creation flows.
-- The dedicated importer explicitly INSERTs difficulty=NULL, so it does not
-- silently inherit the default. Removing the default globally would regress
-- unrelated APROVA course creation paths.
ALTER TABLE questions
    ALTER COLUMN difficulty DROP NOT NULL;

-- Stable source identity prevents duplicate Harrison source IDs on re-import.
CREATE UNIQUE INDEX questions_harrison_source_ref_uidx
    ON questions (source_question_ref)
    WHERE source_type = 'MATERIAL_REFERENCIA_ADAPTADO'
      AND source_question_ref IS NOT NULL;

CREATE TABLE harrison_import_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    target TEXT NOT NULL CHECK (target = 'staging'),
    source_work TEXT NOT NULL CHECK (source_work = 'HARRISON20E'),
    batch_name TEXT NOT NULL,
    file_sha256 TEXT NOT NULL CHECK (file_sha256 ~ '^[0-9a-f]{64}$'),
    expected_count INTEGER NOT NULL CHECK (expected_count >= 0),
    inserted_count INTEGER NOT NULL CHECK (inserted_count >= 0),
    skipped_count INTEGER NOT NULL CHECK (skipped_count >= 0),
    completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (inserted_count + skipped_count = expected_count)
);

COMMENT ON COLUMN questions.editorial_status IS
    'Editorial workflow state, separate from review_status and is_active.';
COMMENT ON COLUMN questions.editorial_batch IS
    'Stable editorial batch identifier, e.g. a Harrison remediation batch.';
COMMENT ON TABLE harrison_import_runs IS
    'Audit trail for successful Harrison import runs. Importer permits staging only.';
