// Command content-import loads a complete course tree from a JSON manifest.
// It is intentionally a CLI rather than an HTTP admin endpoint: production
// imports require explicit operator action and never expose bulk-write power
// through the public API.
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
	filePath := flag.String("file", "", "path to the content JSON manifest")
	replace := flag.Bool("replace", false, "replace an existing course with the same slug")
	dryRun := flag.Bool("dry-run", false, "validate the manifest without writing to PostgreSQL")
	databaseURL := flag.String("database-url", os.Getenv("DATABASE_URL"), "PostgreSQL connection URL (default: DATABASE_URL)")
	timeout := flag.Duration("timeout", 20*time.Minute, "deadline for the whole import (raise this when connecting through a slow tunnel)")
	flag.Parse()

	if *filePath == "" {
		log.Fatal("-file is required")
	}

	data, err := os.ReadFile(*filePath)
	if err != nil {
		log.Fatalf("read manifest: %v", err)
	}

	payload, err := contentimport.Decode(data)
	if err != nil {
		log.Fatalf("invalid manifest: %v", err)
	}

	lessonCount, topicCount, questionCount, optionCount := 0, 0, 0, 0
	for _, subject := range payload.Subjects {
		if payload.SchemaVersion == 1 {
			questionCount += len(subject.Questions)
			for _, question := range subject.Questions {
				optionCount += len(question.Options)
			}
			continue
		}
		lessonCount += len(subject.Lessons)
		topicCount += len(subject.Topics)
		for _, lesson := range subject.Lessons {
			questionCount += len(lesson.Questions)
			for _, question := range lesson.Questions {
				optionCount += len(question.Options)
			}
		}
	}
	fmt.Printf("Manifest valid: %d subject(s), %d lesson(s), %d question(s), %d option(s)\n", len(payload.Subjects), lessonCount, questionCount, optionCount)

	if *dryRun {
		return
	}
	if *databaseURL == "" {
		log.Fatal("DATABASE_URL is required unless -dry-run is used")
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

	stats, err := contentimport.Import(ctx, pool, payload, *replace)
	if err != nil {
		log.Fatalf("import failed: %v", err)
	}

	fmt.Printf("Import complete: %d course, %d subject(s), %d lesson(s), %d question(s), %d option(s)\n",
		stats.Courses, stats.Subjects, stats.Lessons, stats.Questions, stats.Options)
}
