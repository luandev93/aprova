-- Administrative visibility is independent of clinical review and copyright
-- assertions. Existing review_status values and all source records are retained.
ALTER TABLE questions DROP CONSTRAINT questions_editorial_status_check;
ALTER TABLE questions ADD CONSTRAINT questions_editorial_status_check CHECK (
    editorial_status IN ('UNTRACKED','PREPARED_QA','APPROVED','REJECTED','SUPERSEDED','ADMIN_STAGED','ADMIN_RELEASED')
);
ALTER TABLE questions ADD CONSTRAINT questions_admin_staged_inactive_check CHECK (
    editorial_status <> 'ADMIN_STAGED' OR is_active = false
);

ALTER TABLE harrison_import_runs DROP CONSTRAINT harrison_import_runs_target_check;
ALTER TABLE harrison_import_runs ADD CONSTRAINT harrison_import_runs_target_check CHECK (
    target IN ('staging','production-admin-staged')
);
COMMENT ON COLUMN questions.editorial_status IS
    'Editorial workflow or administrative visibility state. ADMIN_STAGED/ADMIN_RELEASED do not assert clinical validation or distribution rights.';
COMMENT ON TABLE harrison_import_runs IS
    'Auditable additive Harrison imports: legacy staging or explicitly authorized administrative staging into an unpublished PMPE course.';
