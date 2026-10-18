// Command reorder-answer-key applies the alternative order from a corrected
// content manifest (content/*-v3.json, after
// content/tools/rebalance-answer-key.mjs) to a course already imported into
// production, without the data loss that content-import -replace would
// cause. It only ever runs UPDATE on question_options.position and
// user_question_attempts.selected_position for rows that already exist — see
// internal/contentimport/reorder.go for the exact guarantees and the checks
// that abort the whole run rather than guess.
package main

import (
	"context"
	"flag"
	"fmt"
	"log"
	"os"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/luandev93/aprova/apps/api/internal/contentimport"
)

func main() {
	filePath := flag.String("file", "", "path to the corrected content JSON manifest (content/<curso>-v3.json)")
	dryRun := flag.Bool("dry-run", false, "run inside a transaction, report what would change, then roll back")
	databaseURL := flag.String("database-url", os.Getenv("DATABASE_URL"), "PostgreSQL connection URL (default: DATABASE_URL)")
	timeout := flag.Duration("timeout", 20*time.Minute, "deadline for the whole run (raise this when connecting through a slow tunnel)")
	flag.Parse()

	if *filePath == "" {
		log.Fatal("-file is required")
	}
	if *databaseURL == "" {
		log.Fatal("-database-url or DATABASE_URL is required (this tool always talks to the database, even in -dry-run)")
	}

	data, err := os.ReadFile(*filePath)
	if err != nil {
		log.Fatalf("read manifest: %v", err)
	}

	payload, err := contentimport.Decode(data)
	if err != nil {
		log.Fatalf("invalid manifest: %v", err)
	}

	ctx, cancel := context.WithTimeout(context.Background(), *timeout)
	defer cancel()

	pool, err := pgxpool.New(ctx, *databaseURL)
	if err != nil {
		log.Fatalf("connect database: %v", err)
	}
	defer pool.Close()

	if err := pool.Ping(ctx); err != nil {
		log.Fatalf("ping database: %v", err)
	}

	stats, err := contentimport.ReorderAnswerKey(ctx, pool, payload, *dryRun)
	if err != nil {
		log.Fatalf("reorder failed, nothing was written: %v", err)
	}

	mode := "Applied"
	if *dryRun {
		mode = "Dry-run (rolled back, nothing written)"
	}
	fmt.Printf("%s: %d question(s) matched, %d reordered, %d already correct, %d option(s) updated, %d attempt(s) remapped\n",
		mode, stats.QuestionsMatched, stats.QuestionsReordered, stats.QuestionsUnchanged, stats.OptionsUpdated, stats.AttemptsRemapped)
	if len(stats.SubjectsSkipped) > 0 {
		fmt.Printf("Subjects in manifest but not found in the database (untouched): %v\n", stats.SubjectsSkipped)
	}
}
