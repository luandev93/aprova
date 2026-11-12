package main

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"net/url"
	"os"
	"regexp"
	"sort"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const (
	expectedSchema    = "aprova.harrison-remediation.v1"
	preparedQA        = "PREPARED_QA"
	adminStaged       = "ADMIN_STAGED"
	adminStagedTarget = "production-admin-staged"
	pmpeCourseSlug    = "pmpe-qom-clinica-geral-2026"
	sourceType        = "MATERIAL_REFERENCIA_ADAPTADO"
	sourceWork        = "HARRISON20E"
	sourceTitle       = "Harrison's Principles of Internal Medicine — Self-Assessment and Board Review"
	sourceEdition     = "20th Edition"
	sourceYear        = 2021
)

var sourceIDPattern = regexp.MustCompile(`^[IVX]+-[1-9][0-9]*$`)

type Batch struct {
	Schema    string     `json:"schema"`
	Batch     string     `json:"batch"`
	Status    string     `json:"status"`
	Counts    BatchCount `json:"counts"`
	Questions []Question `json:"questions"`
}

type BatchCount struct {
	Total       int `json:"total"`
	KeepAdapted int `json:"keep_adapted"`
	Discarded   int `json:"discarded"`
}

type Question struct {
	SourceID    string   `json:"source_id"`
	Topic       string   `json:"topic"`
	Statement   string   `json:"statement"`
	Options     []Option `json:"options"`
	Explanation string   `json:"explanation"`
	Status      string   `json:"status"`
}

type Option struct {
	Body      string `json:"body"`
	IsCorrect bool   `json:"is_correct"`
	Position  int32  `json:"position"`
}

type Summary struct {
	Mode            string `json:"mode"`
	Target          string `json:"target"`
	Batch           string `json:"batch"`
	SourceWork      string `json:"source_work"`
	FileSHA256      string `json:"file_sha256"`
	Expected        int    `json:"expected"`
	Inserted        int    `json:"inserted"`
	Skipped         int    `json:"skipped"`
	Database        string `json:"database,omitempty"`
	EditorialStatus string `json:"editorial_status,omitempty"`
	Section         string `json:"section,omitempty"`
}

func main() {
	if err := run(); err != nil {
		fmt.Fprintln(os.Stderr, "harrison-import:", err)
		os.Exit(1)
	}
}

func run() error {
	flags := flag.NewFlagSet("harrison-import", flag.ContinueOnError)
	batchPath := flags.String("batch", "", "path to a single Harrison remediation JSON batch")
	courseID := flags.String("course-id", "", "existing unpublished staging course UUID")
	subjectID := flags.String("subject-id", "", "existing staging subject UUID within that course")
	lessonID := flags.String("lesson-id", "", "optional existing unpublished staging lesson ID to attach questions, preserving answer history")
	target := flags.String("target", "", "staging or production-admin-staged; required when -apply is supplied")
	apply := flags.Bool("apply", false, "add inactive questions to an explicitly allowlisted database; default is validation-only")
	confirmAdminStaged := flags.Bool("confirm-admin-staged", false, "explicitly confirm additive administrative staging into an unpublished PMPE course")
	section := flags.String("section", "", "complete Harrison section I-X; required for production-admin-staged")
	timeout := flags.Duration("timeout", 2*time.Minute, "database operation timeout; administrative IAP imports may explicitly use 30m")
	if err := flags.Parse(os.Args[1:]); err != nil {
		return err
	}
	if *batchPath == "" {
		return errors.New("-batch is required")
	}
	if *timeout <= 0 || *timeout > time.Hour {
		return errors.New("-timeout must be positive and at most 1h")
	}
	raw, err := os.ReadFile(*batchPath)
	if err != nil {
		return fmt.Errorf("read batch: %w", err)
	}
	digest := sha256.Sum256(raw)
	fileHash := hex.EncodeToString(digest[:])

	var batch Batch
	if err := json.Unmarshal(raw, &batch); err != nil {
		return fmt.Errorf("decode batch JSON: %w", err)
	}
	if err := validateBatch(batch); err != nil {
		return err
	}
	adminMode := *target == adminStagedTarget
	editorialStatus := preparedQA
	if adminMode {
		editorialStatus = adminStaged
		if err := validateAdminSection(batch, *section); err != nil {
			return err
		}
	}

	if !*apply {
		if *target != "" && *target != "staging" && !adminMode {
			return errors.New("target must be staging or production-admin-staged; default mode never connects to a database")
		}
		return writeSummary(Summary{
			Mode:            "DRY_RUN_VALIDATED_NO_DATABASE_CONNECTION",
			Target:          "NONE",
			Batch:           batch.Batch,
			SourceWork:      sourceWork,
			FileSHA256:      fileHash,
			Expected:        len(batch.Questions),
			EditorialStatus: editorialStatus,
			Section:         *section,
		})
	}

	if *target != "staging" && !adminMode {
		return errors.New("refusing write: target staging or production-admin-staged must be explicit")
	}
	if strings.TrimSpace(*courseID) == "" || strings.TrimSpace(*subjectID) == "" {
		return errors.New("refusing write: both -course-id and -subject-id are required; the importer never creates or publishes a course")
	}
	dbURL := os.Getenv("DATABASE_URL")
	if strings.TrimSpace(dbURL) == "" {
		return errors.New("refusing write: DATABASE_URL is not set")
	}
	if err := validateImportEnvironment(dbURL, *target, *confirmAdminStaged); err != nil {
		return err
	}
	if adminMode && strings.TrimSpace(*lessonID) == "" {
		return errors.New("refusing administrative staging without a lesson-id")
	}

	ctx, cancel := context.WithTimeout(context.Background(), *timeout)
	defer cancel()
	pool, err := pgxpool.New(ctx, dbURL)
	if err != nil {
		return errors.New("could not create staging database pool")
	}
	defer pool.Close()
	if err := pool.Ping(ctx); err != nil {
		return errors.New("could not connect to the allowlisted staging database")
	}
	var dbName string
	if err := pool.QueryRow(ctx, "SELECT current_database()").Scan(&dbName); err != nil {
		return fmt.Errorf("read staging database identity: %w", err)
	}
	if adminMode && !containsCSV(os.Getenv("APROVA_ADMIN_STAGED_DATABASE_NAMES"), dbName) {
		return errors.New("refusing write: connected administrative database identity is not allowlisted")
	}

	var coursePublished bool
	var courseSlug string
	err = pool.QueryRow(ctx, `
		SELECT c.is_published, c.slug
		FROM courses c
		JOIN subjects s ON s.course_id = c.id
		WHERE c.id = $1::uuid AND s.id = $2::uuid
	`, *courseID, *subjectID).Scan(&coursePublished, &courseSlug)
	if errors.Is(err, pgx.ErrNoRows) {
		return errors.New("refusing write: course/subject pair does not exist in staging")
	}
	if err != nil {
		return fmt.Errorf("verify staging course and subject: %w", err)
	}
	if coursePublished {
		return errors.New("refusing write: target course is published; the importer requires an unpublished staging course")
	}
	if adminMode && courseSlug != pmpeCourseSlug {
		return errors.New("refusing administrative staging outside the PMPE course")
	}
	if *lessonID != "" {
		var belongs bool
		err = pool.QueryRow(ctx, `SELECT EXISTS (
			SELECT 1 FROM lessons l JOIN subjects s ON s.id=l.subject_id
			WHERE l.id=$1::uuid AND s.id=$2::uuid AND s.course_id=$3::uuid
		)`, *lessonID, *subjectID, *courseID).Scan(&belongs)
		if err != nil || !belongs {
			return errors.New("refusing write: lesson does not belong to supplied course and subject")
		}
	}

	tx, err := pool.Begin(ctx)
	if err != nil {
		return errors.New("could not begin staging transaction")
	}
	defer tx.Rollback(ctx)
	// Serialize with course publication, so a concurrent admin release cannot
	// turn this inactive import into a partial visible course.
	if err := tx.QueryRow(ctx, "SELECT is_published FROM courses WHERE id=$1::uuid FOR UPDATE", *courseID).Scan(&coursePublished); err != nil {
		return fmt.Errorf("lock unpublished course: %w", err)
	}
	if coursePublished {
		return errors.New("refusing write: course was published during import preflight")
	}

	inserted, skipped := 0, 0
	fastPath := false
	if adminMode {
		inserted, fastPath, err = insertNewAdminSection(ctx, tx, *subjectID, *lessonID, batch)
		if err != nil {
			return fmt.Errorf("insert new administrative section: %w", err)
		}
	}
	if !fastPath {
		for _, question := range batch.Questions {
			existing, err := checkExistingQuestion(ctx, tx, *subjectID, question)
			if err != nil {
				return fmt.Errorf("source %s: %w", question.SourceID, err)
			}
			if existing {
				if adminMode {
					// Identical legacy prepared items may become admin-staged, but
					// never overwrite existing released/reviewed or active states.
					if _, err := tx.Exec(ctx, `UPDATE questions SET editorial_status=$3 WHERE source_type=$1 AND source_question_ref=$2 AND editorial_status='PREPARED_QA' AND is_active=false`, sourceType, sourceWork+":"+question.SourceID, adminStaged); err != nil {
						return fmt.Errorf("administrative staging state: %w", err)
					}
				}
				if *lessonID != "" {
					var currentID string
					err = tx.QueryRow(ctx, "SELECT id::text FROM questions WHERE source_type=$1 AND source_question_ref=$2",
						sourceType, sourceWork+":"+question.SourceID).Scan(&currentID)
					if err != nil {
						return fmt.Errorf("resolve existing %s: %w", question.SourceID, err)
					}
					if err = ensureLessonLink(ctx, tx, *lessonID, currentID); err != nil {
						return fmt.Errorf("link existing %s: %w", question.SourceID, err)
					}
				}
				skipped++
				continue
			}
			sourceRef := sourceWork + ":" + question.SourceID
			sourceRowID, err := getOrCreateSource(ctx, tx, sourceRef)
			if err != nil {
				return fmt.Errorf("source %s provenance: %w", question.SourceID, err)
			}
			var questionDBID string
			err = tx.QueryRow(ctx, `
			INSERT INTO questions (
				subject_id, statement, explanation, source_type, source_id,
				source_question_ref, topic, difficulty, review_status,
				is_active, editorial_status, editorial_batch
			)
			VALUES ($1::uuid, $2, $3, $4, $5::uuid, $6, $7, NULL,
			        'PENDENTE', false, $9, $8)
			RETURNING id::text
		`, *subjectID, question.Statement, question.Explanation, sourceType,
				sourceRowID, sourceRef, question.Topic, batch.Batch, editorialStatus).Scan(&questionDBID)
			if err != nil {
				return fmt.Errorf("insert question %s: %w", question.SourceID, err)
			}
			options := sortedOptions(question.Options)
			for _, option := range options {
				_, err := tx.Exec(ctx, `
				INSERT INTO question_options (question_id, body, is_correct, position)
				VALUES ($1::uuid, $2, $3, $4)
			`, questionDBID, option.Body, option.IsCorrect, option.Position)
				if err != nil {
					return fmt.Errorf("insert option for %s: %w", question.SourceID, err)
				}
			}
			if *lessonID != "" {
				if err = ensureLessonLink(ctx, tx, *lessonID, questionDBID); err != nil {
					return fmt.Errorf("link %s: %w", question.SourceID, err)
				}
			}
			inserted++
		}
	}

	_, err = tx.Exec(ctx, `
		INSERT INTO harrison_import_runs
			(target, source_work, batch_name, file_sha256, expected_count, inserted_count, skipped_count)
		VALUES ($7, $1, $2, $3, $4, $5, $6)
	`, sourceWork, batch.Batch, fileHash, len(batch.Questions), inserted, skipped, *target)
	if err != nil {
		return fmt.Errorf("write staging import audit: %w", err)
	}
	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("commit staging batch: %w", err)
	}

	return writeSummary(Summary{
		Mode:            importSummaryMode(*target),
		Target:          *target,
		Batch:           batch.Batch,
		SourceWork:      sourceWork,
		FileSHA256:      fileHash,
		Expected:        len(batch.Questions),
		Inserted:        inserted,
		Skipped:         skipped,
		Database:        dbName,
		EditorialStatus: editorialStatus,
		Section:         *section,
	})
}

// Fast path is deliberately all-or-nothing: a section with any existing source
// or question uses the original content/provenance comparison path instead.
// New sections pipeline all dependent INSERTs, avoiding per-option IAP trips.
func insertNewAdminSection(ctx context.Context, tx pgx.Tx, subjectID, lessonID string, batch Batch) (int, bool, error) {
	refs := make([]string, len(batch.Questions))
	for i, question := range batch.Questions {
		refs[i] = sourceWork + ":" + question.SourceID
	}
	var existing bool
	if err := tx.QueryRow(ctx, `SELECT
		EXISTS (SELECT 1 FROM questions WHERE source_type=$1 AND source_question_ref=ANY($2::text[]))
		OR EXISTS (SELECT 1 FROM question_sources WHERE source_type=$1 AND question_ref=ANY($2::text[]))`, sourceType, refs).Scan(&existing); err != nil {
		return 0, false, err
	}
	if existing {
		return 0, false, nil
	}
	// Lock the lesson before allocating positions. The course is already locked
	// by the caller, and foreign-key writers cannot insert competing links.
	var lockedLesson string
	if err := tx.QueryRow(ctx, "SELECT id::text FROM lessons WHERE id=$1::uuid AND subject_id=$2::uuid FOR UPDATE", lessonID, subjectID).Scan(&lockedLesson); err != nil {
		return 0, false, err
	}
	var basePosition int
	if err := tx.QueryRow(ctx, "SELECT COALESCE(MAX(position),0) FROM lesson_questions WHERE lesson_id=$1::uuid", lessonID).Scan(&basePosition); err != nil {
		return 0, false, err
	}
	queued := &pgx.Batch{}
	for i, question := range batch.Questions {
		options, err := json.Marshal(sortedOptions(question.Options))
		if err != nil {
			return 0, false, err
		}
		queued.Queue(`WITH inserted_source AS (
			INSERT INTO question_sources(source_type,question_ref,source_title,source_edition,source_publication_year,notes)
			VALUES($1,$2,$3,$4,$5,'Adapted and rewritten editorial item; not an official exam question. Original source ID retained for traceability.') RETURNING id
		), inserted_question AS (
			INSERT INTO questions(subject_id,statement,explanation,source_type,source_id,source_question_ref,topic,difficulty,review_status,is_active,editorial_status,editorial_batch)
			SELECT $6::uuid,$7,$8,$1,inserted_source.id,$2,$9,NULL,'PENDENTE',false,'ADMIN_STAGED',$10 FROM inserted_source RETURNING id
		), inserted_options AS (
			INSERT INTO question_options(question_id,body,is_correct,position)
			SELECT inserted_question.id,opt.body,opt.is_correct,opt.position FROM inserted_question
			CROSS JOIN jsonb_to_recordset($11::jsonb) AS opt(body text,is_correct boolean,position integer) RETURNING question_id
		), inserted_link AS (
			INSERT INTO lesson_questions(lesson_id,question_id,position)
			SELECT $12::uuid,inserted_question.id,$13 FROM inserted_question RETURNING question_id
		) SELECT inserted_question.id::text,(SELECT count(*) FROM inserted_options),(SELECT count(*) FROM inserted_link) FROM inserted_question`,
			sourceType, sourceWork+":"+question.SourceID, sourceTitle, sourceEdition, sourceYear, subjectID, question.Statement, question.Explanation, question.Topic, batch.Batch, options, lessonID, basePosition+i+1)
	}
	results := tx.SendBatch(ctx, queued)
	for range batch.Questions {
		var id string
		var options, links int
		if err := results.QueryRow().Scan(&id, &options, &links); err != nil {
			_ = results.Close()
			return 0, false, err
		}
		if id == "" || options != 5 || links != 1 {
			_ = results.Close()
			return 0, false, errors.New("new section insert count mismatch; refusing partial import")
		}
	}
	if err := results.Close(); err != nil {
		return 0, false, err
	}
	return len(batch.Questions), true, nil
}

// Link an unpublished, inactive question to an existing staging lesson.
// Existing links are preserved; a conflicting lesson is not silently replaced.
func ensureLessonLink(ctx context.Context, tx pgx.Tx, lessonID, questionID string) error {
	var attachedTo *string
	err := tx.QueryRow(ctx, "SELECT lesson_id::text FROM lesson_questions WHERE question_id=$1::uuid", questionID).Scan(&attachedTo)
	if err == nil {
		if attachedTo != nil && *attachedTo == lessonID {
			return nil
		}
		return errors.New("question already linked to another lesson; refusing reassignment")
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		return err
	}
	var next int
	if err = tx.QueryRow(ctx, "SELECT COALESCE(MAX(position),0)+1 FROM lesson_questions WHERE lesson_id=$1::uuid", lessonID).Scan(&next); err != nil {
		return err
	}
	_, err = tx.Exec(ctx, "INSERT INTO lesson_questions(lesson_id,question_id,position) VALUES ($1::uuid,$2::uuid,$3)", lessonID, questionID, next)
	return err
}

func validateBatch(batch Batch) error {
	if batch.Schema != expectedSchema {
		return fmt.Errorf("unsupported schema %q", batch.Schema)
	}
	if strings.TrimSpace(batch.Batch) == "" {
		return errors.New("batch identifier is empty")
	}
	if batch.Status != preparedQA {
		return fmt.Errorf("root status must be %s, got %q", preparedQA, batch.Status)
	}
	if batch.Counts.Total != len(batch.Questions) {
		return fmt.Errorf("counts.total=%d does not match questions.length=%d", batch.Counts.Total, len(batch.Questions))
	}
	if batch.Counts.Discarded != 0 {
		return fmt.Errorf("batch declares discarded=%d; refusing silent item loss", batch.Counts.Discarded)
	}
	if len(batch.Questions) == 0 {
		return errors.New("batch contains no questions")
	}

	seen := make(map[string]struct{}, len(batch.Questions))
	for i, q := range batch.Questions {
		if !sourceIDPattern.MatchString(q.SourceID) {
			return fmt.Errorf("question %d has invalid source_id %q", i+1, q.SourceID)
		}
		if _, ok := seen[q.SourceID]; ok {
			return fmt.Errorf("duplicate source_id %q within batch", q.SourceID)
		}
		seen[q.SourceID] = struct{}{}
		if q.Status != preparedQA {
			return fmt.Errorf("%s status must be %s, got %q", q.SourceID, preparedQA, q.Status)
		}
		if strings.TrimSpace(q.Topic) == "" || strings.TrimSpace(q.Statement) == "" || strings.TrimSpace(q.Explanation) == "" {
			return fmt.Errorf("%s has empty topic, statement, or explanation", q.SourceID)
		}
		if len(q.Options) != 5 {
			return fmt.Errorf("%s must have exactly five options, got %d", q.SourceID, len(q.Options))
		}
		positions := make(map[int32]struct{}, 5)
		correctCount := 0
		for _, option := range q.Options {
			if strings.TrimSpace(option.Body) == "" {
				return fmt.Errorf("%s has an empty option body", q.SourceID)
			}
			if option.Position < 1 || option.Position > 5 {
				return fmt.Errorf("%s has invalid option position %d", q.SourceID, option.Position)
			}
			if _, ok := positions[option.Position]; ok {
				return fmt.Errorf("%s repeats option position %d", q.SourceID, option.Position)
			}
			positions[option.Position] = struct{}{}
			if option.IsCorrect {
				correctCount++
			}
		}
		if correctCount != 1 {
			return fmt.Errorf("%s must have exactly one correct option, got %d", q.SourceID, correctCount)
		}
	}
	return nil
}

func validateStagingEnvironment(dbURL, target string) error {
	if target != "staging" || os.Getenv("APROVA_IMPORT_TARGET") != "staging" {
		return errors.New("refusing write: both -target=staging and APROVA_IMPORT_TARGET=staging are required")
	}
	parsed, err := url.Parse(dbURL)
	if err != nil || (parsed.Scheme != "postgres" && parsed.Scheme != "postgresql") || parsed.Hostname() == "" {
		return errors.New("refusing write: DATABASE_URL is not a supported PostgreSQL URL")
	}
	host := strings.ToLower(parsed.Hostname())
	if host == "aprova-db" || strings.Contains(host, "production") || strings.Contains(host, "prod-db") {
		return errors.New("refusing write: database host matches a production-style hostname")
	}
	if !containsCSV(os.Getenv("APROVA_STAGING_DATABASE_HOSTS"), host) {
		return errors.New("refusing write: database host is not in APROVA_STAGING_DATABASE_HOSTS")
	}
	if containsCSV(os.Getenv("APROVA_PRODUCTION_DATABASE_HOSTS"), host) {
		return errors.New("refusing write: database host is explicitly denylisted as production")
	}
	dbName := strings.TrimPrefix(parsed.Path, "/")
	if dbName == "" || !containsCSV(os.Getenv("APROVA_STAGING_DATABASE_NAMES"), dbName) {
		return errors.New("refusing write: database name is not in APROVA_STAGING_DATABASE_NAMES")
	}
	return nil
}

func importSummaryMode(target string) string {
	if target == adminStagedTarget {
		return "ADMIN_STAGED_BATCH_COMMITTED"
	}
	return "STAGING_BATCH_COMMITTED"
}

func validateImportEnvironment(dbURL, target string, confirmed bool) error {
	if target != adminStagedTarget {
		return validateStagingEnvironment(dbURL, target)
	}
	if !confirmed || os.Getenv("APROVA_IMPORT_TARGET") != adminStagedTarget {
		return errors.New("refusing write: admin staging requires -confirm-admin-staged and APROVA_IMPORT_TARGET=production-admin-staged")
	}
	parsed, err := url.Parse(dbURL)
	if err != nil || (parsed.Scheme != "postgres" && parsed.Scheme != "postgresql") || parsed.Hostname() == "" {
		return errors.New("refusing write: DATABASE_URL is not a supported PostgreSQL URL")
	}
	connection, err := pgx.ParseConfig(dbURL)
	if err != nil {
		return errors.New("refusing write: could not parse administrative PostgreSQL connection")
	}
	if !containsCSV(os.Getenv("APROVA_ADMIN_STAGED_DATABASE_HOSTS"), connection.Host) {
		return errors.New("refusing write: administrative database host is not explicitly allowlisted")
	}
	for _, fallback := range connection.Fallbacks {
		if !containsCSV(os.Getenv("APROVA_ADMIN_STAGED_DATABASE_HOSTS"), fallback.Host) {
			return errors.New("refusing write: administrative fallback database host is not explicitly allowlisted")
		}
	}
	if !containsCSV(os.Getenv("APROVA_ADMIN_STAGED_DATABASE_NAMES"), connection.Database) {
		return errors.New("refusing write: administrative database name is not explicitly allowlisted")
	}
	return nil
}

// Administrative staging imports complete sections, with exact source IDs,
// while the original 57-batch staging-only workflow remains supported.
func validateAdminSection(batch Batch, section string) error {
	counts := map[string]int{"I": 156, "II": 95, "III": 286, "IV": 171, "V": 95, "VI": 46, "VII": 118, "VIII": 95, "IX": 123, "X": 96}
	expected, known := counts[section]
	if !known {
		return errors.New("admin staging requires -section I through X")
	}
	if len(batch.Questions) != expected {
		return fmt.Errorf("section %s requires exactly %d questions, got %d", section, expected, len(batch.Questions))
	}
	seen := make(map[string]bool, expected)
	for _, question := range batch.Questions {
		seen[question.SourceID] = true
	}
	for n := 1; n <= expected; n++ {
		if !seen[fmt.Sprintf("%s-%d", section, n)] {
			return fmt.Errorf("section %s is missing source ID %s-%d", section, section, n)
		}
	}
	return nil
}

func containsCSV(csv, target string) bool {
	for _, value := range strings.Split(csv, ",") {
		if strings.EqualFold(strings.TrimSpace(value), target) && target != "" {
			return true
		}
	}
	return false
}

func getOrCreateSource(ctx context.Context, tx pgx.Tx, sourceRef string) (string, error) {
	var id string
	var metadataMatches bool
	err := tx.QueryRow(ctx, `
		SELECT id::text,
		       source_title IS NOT DISTINCT FROM $3
		       AND source_edition IS NOT DISTINCT FROM $4
		       AND source_publication_year IS NOT DISTINCT FROM $5
		FROM question_sources
		WHERE source_type = $1 AND question_ref = $2 AND source_url IS NULL
		FOR UPDATE
	`, sourceType, sourceRef, sourceTitle, sourceEdition, sourceYear).Scan(&id, &metadataMatches)
	if err == nil {
		if !metadataMatches {
			return "", errors.New("existing source reference has conflicting bibliographic metadata")
		}
		return id, nil
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		return "", err
	}
	err = tx.QueryRow(ctx, `
		INSERT INTO question_sources
			(source_type, question_ref, source_title, source_edition, source_publication_year, notes)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id::text
	`, sourceType, sourceRef, sourceTitle, sourceEdition, sourceYear,
		"Adapted and rewritten editorial item; not an official exam question. Original source ID retained for traceability.").Scan(&id)
	return id, err
}

func checkExistingQuestion(ctx context.Context, tx pgx.Tx, subjectID string, q Question) (bool, error) {
	sourceRef := sourceWork + ":" + q.SourceID
	var id, existingSubject, statement, explanation, topic string
	var sourceMatches bool
	err := tx.QueryRow(ctx, `
		SELECT q.id::text, q.subject_id::text, q.statement, q.explanation,
		       COALESCE(q.topic, ''),
		       (src.source_title IS NOT DISTINCT FROM $3
		        AND src.source_edition IS NOT DISTINCT FROM $4
		        AND src.source_publication_year IS NOT DISTINCT FROM $5)
		FROM questions q
		LEFT JOIN question_sources src ON src.id = q.source_id
		WHERE q.source_type = $1 AND q.source_question_ref = $2
		FOR UPDATE OF q
	`, sourceType, sourceRef, sourceTitle, sourceEdition, sourceYear).Scan(
		&id, &existingSubject, &statement, &explanation, &topic, &sourceMatches)
	if errors.Is(err, pgx.ErrNoRows) {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	if existingSubject != subjectID || statement != q.Statement || explanation != q.Explanation || topic != q.Topic || !sourceMatches {
		return false, errors.New("existing source ID has divergent content, topic, subject, or provenance; refusing overwrite")
	}
	rows, err := tx.Query(ctx, `
		SELECT body, is_correct, position
		FROM question_options
		WHERE question_id = $1::uuid
		ORDER BY position ASC
	`, id)
	if err != nil {
		return false, err
	}
	defer rows.Close()
	var current []Option
	for rows.Next() {
		var option Option
		if err := rows.Scan(&option.Body, &option.IsCorrect, &option.Position); err != nil {
			return false, err
		}
		current = append(current, option)
	}
	if err := rows.Err(); err != nil {
		return false, err
	}
	expected := sortedOptions(q.Options)
	if len(current) != len(expected) {
		return false, errors.New("existing source ID has a different option count; refusing overwrite")
	}
	for i := range expected {
		if current[i] != expected[i] {
			return false, errors.New("existing source ID has divergent options; refusing overwrite")
		}
	}
	// Preserve any human-reviewed state on an identical re-import.
	return true, nil
}

func sortedOptions(options []Option) []Option {
	out := append([]Option(nil), options...)
	sort.Slice(out, func(i, j int) bool { return out[i].Position < out[j].Position })
	return out
}

func writeSummary(s Summary) error {
	encoder := json.NewEncoder(os.Stdout)
	encoder.SetIndent("", "  ")
	return encoder.Encode(s)
}
