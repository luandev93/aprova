-- Refuse to erase administrative visibility or audit state on rollback.
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM questions WHERE editorial_status IN ('ADMIN_STAGED','ADMIN_RELEASED'))
       OR EXISTS (SELECT 1 FROM harrison_import_runs WHERE target='production-admin-staged') THEN
        RAISE EXCEPTION 'Administrative Harrison state exists; use a preserving forward migration instead of destructive rollback';
    END IF;
END $$;
ALTER TABLE questions DROP CONSTRAINT questions_admin_staged_inactive_check;
ALTER TABLE questions DROP CONSTRAINT questions_editorial_status_check;
ALTER TABLE questions ADD CONSTRAINT questions_editorial_status_check CHECK (
    editorial_status IN ('UNTRACKED','PREPARED_QA','APPROVED','REJECTED','SUPERSEDED')
);
ALTER TABLE harrison_import_runs DROP CONSTRAINT harrison_import_runs_target_check;
ALTER TABLE harrison_import_runs ADD CONSTRAINT harrison_import_runs_target_check CHECK (target='staging');
