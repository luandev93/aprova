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
	replace := flag.Bool("replace", false, "DESTRUCTIVE: delete and recreate an existing course with the same slug (refused when students have progress)")
	allowProgressLoss := flag.Bool("allow-progress-loss", false, "with -replace: really delete a course that has student answers and completed lessons")
	syncMode := flag.Bool("sync", false, "update an existing course in place by stable question keys, keeping student progress (recommended for every content edit)")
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

	if *syncMode && *replace {
		log.Fatal("-sync and -replace are mutually exclusive")
	}
	if *syncMode {
		if err := contentimport.ValidateForSync(payload); err != nil {
			log.Fatalf("manifest not ready for -sync: %v", err)
		}
	}
	if *dryRun && !*syncMode {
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

	if *syncMode {
		s, err := contentimport.Sync(ctx, pool, payload, *dryRun)
		if err != nil {
			log.Fatalf("sync failed: %v", err)
		}
		verb := "Sync complete"
		if *dryRun {
			verb = "Sync dry-run (rolled back)"
		}
		fmt.Printf("%s (run %s): %d subject(s); lessons %d updated, %d created; questions %d created, %d updated, %d adopted (no key yet), %d archived, %d reactivated, %d challenge-only kept; %d with alternatives reordered, %d saved answer(s) remapped; %d answer key change(s); %d topic(s) created\n",
			verb, s.RunID, s.Subjects, s.LessonsUpdated, s.LessonsCreated, s.QuestionsCreated, s.QuestionsUpdated, s.QuestionsAdopted, s.QuestionsArchived, s.QuestionsRevived, s.ChallengeQuestionsKept, s.QuestionsReordered, s.AttemptsRemapped, s.AnswerKeysChanged, s.TopicsCreated)
		return
	}

	stats, err := contentimport.ImportWithOptions(ctx, pool, payload, contentimport.ImportOptions{Replace: *replace, AllowProgressLoss: *allowProgressLoss})
	if err != nil {
		log.Fatalf("import failed: %v", err)
	}

	fmt.Printf("Import complete: %d course, %d subject(s), %d lesson(s), %d question(s), %d option(s)\n",
		stats.Courses, stats.Subjects, stats.Lessons, stats.Questions, stats.Options)
}
