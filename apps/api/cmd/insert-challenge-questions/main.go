// Command insert-challenge-questions adds brand-new questions to subjects of
// a course that has already been imported, without ever deleting or
// rewriting anything that exists. It is the safe alternative to
// content-import -replace when the goal is only to add content to a course
// with real student history: no course, subject, lesson, lesson_questions
// row, or existing question is touched. New questions have no lesson link,
// so they only ever surface in mock exams, never in lesson study.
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
	filePath := flag.String("file", "", "path to the challenge-questions JSON file")
	dryRun := flag.Bool("dry-run", false, "validate and simulate without writing to PostgreSQL")
	databaseURL := flag.String("database-url", os.Getenv("DATABASE_URL"), "PostgreSQL connection URL (default: DATABASE_URL)")
	timeout := flag.Duration("timeout", 20*time.Minute, "deadline for the whole run (raise this when connecting through a slow tunnel)")
	flag.Parse()

	if *filePath == "" {
		log.Fatal("-file is required")
	}

	data, err := os.ReadFile(*filePath)
	if err != nil {
		log.Fatalf("read file: %v", err)
	}

	payload, err := contentimport.DecodeChallenge(data)
	if err != nil {
		log.Fatalf("invalid challenge file: %v", err)
	}

	questionCount, optionCount := 0, 0
	for _, batch := range payload.Batches {
		questionCount += len(batch.Questions)
		for _, question := range batch.Questions {
			optionCount += len(question.Options)
		}
	}
	fmt.Printf("File valid: course %q, %d batch(es), %d question(s), %d option(s)\n",
		payload.CourseSlug, len(payload.Batches), questionCount, optionCount)

	if *databaseURL == "" {
		log.Fatal("DATABASE_URL is required (dry-run still needs it, to check subjects and duplicates against the real course)")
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

	stats, err := contentimport.ImportChallengeQuestions(ctx, pool, payload, *dryRun)
	if err != nil {
		log.Fatalf("run failed: %v", err)
	}

	mode := "Imported"
	if *dryRun {
		mode = "Validated (dry-run, nothing written)"
	}
	fmt.Printf("%s: %d question(s) inserted, %d option(s) inserted, %d skipped as already present\n",
		mode, stats.Questions, stats.Options, stats.Skipped)
}
