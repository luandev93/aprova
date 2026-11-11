-- Refuse destructive rollback if the migration has been used for Harrison
-- content or if NULL difficulty was preserved. This avoids silently losing
-- provenance or inventing a difficulty value during rollback.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM questions
        WHERE source_type = 'MATERIAL_REFERENCIA_ADAPTADO'
    ) OR EXISTS (
        SELECT 1 FROM question_sources
        WHERE source_type = 'MATERIAL_REFERENCIA_ADAPTADO'
    ) THEN
        RAISE EXCEPTION 'Cannot roll back Harrison metadata while adapted-reference provenance exists';
    END IF;

    IF EXISTS (SELECT 1 FROM questions WHERE difficulty IS NULL) THEN
        RAISE EXCEPTION 'Cannot roll back nullable difficulty while NULL values exist; assign editorially reviewed values first';
    END IF;
END $$;

DROP TABLE IF EXISTS harrison_import_runs;

DROP INDEX IF EXISTS questions_harrison_source_ref_uidx;

ALTER TABLE questions
    DROP CONSTRAINT IF EXISTS questions_approved_review_validated_check,
    DROP CONSTRAINT IF EXISTS questions_rejected_or_superseded_inactive_check,
    DROP CONSTRAINT IF EXISTS questions_prepared_qa_inactive_check,
    DROP CONSTRAINT IF EXISTS questions_editorial_status_check;

ALTER TABLE questions
    DROP COLUMN IF EXISTS editorial_batch,
    DROP COLUMN IF EXISTS editorial_status;

ALTER TABLE question_sources
    DROP COLUMN IF EXISTS source_publication_year,
    DROP COLUMN IF EXISTS source_edition,
    DROP COLUMN IF EXISTS source_title;

ALTER TABLE questions
    DROP CONSTRAINT IF EXISTS questions_source_type_check;

ALTER TABLE questions
    ADD CONSTRAINT questions_source_type_check
    CHECK (source_type IN (
        'OFICIAL_IGEDUC',
        'OFICIAL_OUTRA_BANCA',
        'INEDITA_APROVA_VALIDADA'
    ));

ALTER TABLE question_sources
    DROP CONSTRAINT IF EXISTS question_sources_source_type_check;

ALTER TABLE question_sources
    ADD CONSTRAINT question_sources_source_type_check
    CHECK (source_type IN (
        'OFICIAL_IGEDUC',
        'OFICIAL_OUTRA_BANCA',
        'INEDITA_APROVA_VALIDADA',
        'LEGADO_NAO_OFICIAL'
    ));

ALTER TABLE questions
    ALTER COLUMN difficulty SET DEFAULT 'MEDIO',
    ALTER COLUMN difficulty SET NOT NULL;
