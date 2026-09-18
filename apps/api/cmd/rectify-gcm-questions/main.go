// Command rectify-gcm-questions safely deactivates exact editorial variants
// in an already imported GCM course. It never deletes questions, options,
// attempts, lessons, or progress. Historical attempts remain readable.
package main

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"flag"
	"fmt"
	"log"
	"os"
	"sort"
	"strings"
	"time"
	"unicode"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type candidate struct {
	ID uuid.UUID
	SubjectID uuid.UUID
	Subject string
	Statement string
	Explanation string
	CreatedAt time.Time
	Attempts int64
	Fingerprint string
}
type option struct { Body string; IsCorrect bool }

func normalizeText(value string) string {
	return strings.Join(strings.FieldsFunc(strings.ToLower(strings.TrimSpace(value)), unicode.IsSpace), " ")
}

func editorialFingerprint(explanation string, options []option) string {
	parts := make([]string, 0, len(options)+1)
	parts = append(parts, normalizeText(explanation))
	for _, o := range options {
		parts = append(parts, fmt.Sprintf("%t:%s", o.IsCorrect, normalizeText(o.Body)))
	}
	sort.Strings(parts[1:])
	sum := sha256.Sum256([]byte(strings.Join(parts, "\x1f")))
	return hex.EncodeToString(sum[:])
}

func main() {
	slug := flag.String("course-slug", "guarda-civil-municipal-trindade-pe-2026", "course slug to rectify")
	apply := flag.Bool("apply", false, "commit changes; without this flag the command always rolls back")
	databaseURL := flag.String("database-url", os.Getenv("DATABASE_URL"), "PostgreSQL connection URL")
	timeout := flag.Duration("timeout", 20*time.Minute, "deadline for the operation")
	flag.Parse()
	if *databaseURL == "" { log.Fatal("-database-url or DATABASE_URL is required") }

	ctx, cancel := context.WithTimeout(context.Background(), *timeout)
	defer cancel()
	pool, err := pgxpool.New(ctx, *databaseURL)
	if err != nil { log.Fatalf("connect database: %v", err) }
	defer pool.Close()
	if err := pool.Ping(ctx); err != nil { log.Fatalf("ping database: %v", err) }

	tx, err := pool.BeginTx(ctx, pgx.TxOptions{})
	if err != nil { log.Fatalf("begin transaction: %v", err) }
	defer tx.Rollback(ctx)

	var courseID uuid.UUID
	if err := tx.QueryRow(ctx, "SELECT id FROM courses WHERE slug=$1", *slug).Scan(&courseID); err != nil {
		log.Fatalf("resolve course %q: %v", *slug, err)
	}
	runID := uuid.New()

	rows, err := tx.Query(ctx, `
		SELECT q.id, s.id, s.title, q.statement, q.explanation, q.created_at,
		       count(DISTINCT a.id)
		FROM questions q
		JOIN subjects s ON s.id=q.subject_id
		LEFT JOIN user_question_attempts a ON a.question_id=q.id
		WHERE s.course_id=$1 AND q.is_active=true
		GROUP BY q.id,s.id,s.title,q.statement,q.explanation,q.created_at
		ORDER BY s.position,q.created_at,q.id
	`, courseID)
	if err != nil { log.Fatalf("load questions: %v", err) }
	var questions []candidate
	for rows.Next() {
		var q candidate
		if err := rows.Scan(&q.ID,&q.SubjectID,&q.Subject,&q.Statement,&q.Explanation,&q.CreatedAt,&q.Attempts); err != nil {
			rows.Close(); log.Fatalf("scan question: %v", err)
		}
		questions=append(questions,q)
	}
	rows.Close()
	if err := rows.Err(); err != nil { log.Fatalf("iterate questions: %v", err) }

	for i := range questions {
		orows, err := tx.Query(ctx, "SELECT body,is_correct FROM question_options WHERE question_id=$1 ORDER BY position", questions[i].ID)
		if err != nil { log.Fatalf("load options: %v", err) }
		var opts []option
		for orows.Next() {
			var o option
			if err:=orows.Scan(&o.Body,&o.IsCorrect); err!=nil { orows.Close(); log.Fatal(err) }
			opts=append(opts,o)
		}
		orows.Close()
		if err:=orows.Err(); err!=nil { log.Fatalf("iterate options: %v",err) }
		if len(opts)!=5 { log.Fatalf("question %s has %d options, expected 5",questions[i].ID,len(opts)) }
		correct:=0
		for _,o:=range opts { if o.IsCorrect { correct++ } }
		if correct!=1 { log.Fatalf("question %s has %d correct options, expected 1",questions[i].ID,correct) }
		questions[i].Fingerprint=editorialFingerprint(questions[i].Explanation,opts)
	}

	groups:=map[string][]candidate{}
	totalBySubject:=map[string]int{}
	for _,q:=range questions {
		groups[q.SubjectID.String()+":"+q.Fingerprint]=append(groups[q.SubjectID.String()+":"+q.Fingerprint],q)
		totalBySubject[q.Subject]++
	}
	minimumActive:=map[string]int{
		"Língua Portuguesa": 250,
		"Informática": 250,
		"Conhecimentos Profissionais — Guarda Civil Municipal": 321,
		"Legislação Complementar": 321,
	}
	duplicateGroups:=0
	duplicatesBySubject:=map[string][]candidate{}
	for _,group:=range groups {
		sort.Slice(group,func(i,j int)bool{
			if group[i].Attempts!=group[j].Attempts { return group[i].Attempts>group[j].Attempts }
			if !group[i].CreatedAt.Equal(group[j].CreatedAt) { return group[i].CreatedAt.Before(group[j].CreatedAt) }
			return group[i].ID.String()<group[j].ID.String()
		})
		if len(group)>1 {
			duplicateGroups++
			duplicatesBySubject[group[0].Subject]=append(duplicatesBySubject[group[0].Subject],group[1:]...)
		}
	}
	var deactivate []uuid.UUID
	keptBySubject:=map[string]int{}
	disabledBySubject:=map[string]int{}
	for subject,total:=range totalBySubject {
		floor,ok:=minimumActive[subject]
		if !ok { log.Fatalf("missing minimum-active policy for subject %q",subject) }
		if total<floor { log.Fatalf("subject %q has %d active questions, below required floor %d",subject,total,floor) }
		candidates:=duplicatesBySubject[subject]
		sort.Slice(candidates,func(i,j int)bool{
			if candidates[i].Attempts!=candidates[j].Attempts { return candidates[i].Attempts<candidates[j].Attempts }
			if !candidates[i].CreatedAt.Equal(candidates[j].CreatedAt) { return candidates[i].CreatedAt.After(candidates[j].CreatedAt) }
			return candidates[i].ID.String()>candidates[j].ID.String()
		})
		limit:=total-floor
		if limit>len(candidates) { limit=len(candidates) }
		for _,q:=range candidates[:limit] { deactivate=append(deactivate,q.ID) }
		disabledBySubject[subject]=limit
		keptBySubject[subject]=total-limit
	}
	sort.Slice(deactivate,func(i,j int)bool{return deactivate[i].String()<deactivate[j].String()})
	for _,id:=range deactivate {
		tag,err:=tx.Exec(ctx,`
			INSERT INTO question_rectification_audit
				(run_id,course_id,question_id,reason,previous_is_active,previous_review_status)
			SELECT $1,$2,id,'exact_editorial_variant',is_active,review_status
			FROM questions WHERE id=$3 AND is_active=true
		`,runID,courseID,id)
		if err!=nil { log.Fatalf("audit %s: %v",id,err) }
		if tag.RowsAffected()!=1 { log.Fatalf("audit %s affected %d rows, expected 1",id,tag.RowsAffected()) }
		tag,err=tx.Exec(ctx,"UPDATE questions SET is_active=false, review_status='BLOQUEADA', updated_at=now() WHERE id=$1 AND is_active=true",id)
		if err!=nil { log.Fatalf("deactivate %s: %v",id,err) }
		if tag.RowsAffected()!=1 { log.Fatalf("deactivate %s affected %d rows, expected 1",id,tag.RowsAffected()) }
	}

	var activeAfter int
	if err:=tx.QueryRow(ctx,`SELECT count(*) FROM questions q JOIN subjects s ON s.id=q.subject_id WHERE s.course_id=$1 AND q.is_active=true`,courseID).Scan(&activeAfter);err!=nil{log.Fatal(err)}
	expectedActive:=len(questions)-len(deactivate)\n\tif activeAfter!=expectedActive{log.Fatalf("verification failed: %d active, expected %d",activeAfter,expectedActive)}

	mode:="DRY-RUN (rolled back)"
	if *apply {
		if err:=tx.Commit(ctx);err!=nil{log.Fatalf("commit: %v",err)}
		mode="APPLIED"
	}
	fmt.Printf("%s run_id=%s course=%s before=%d active_after=%d duplicate_groups=%d deactivated=%d\n",mode,runID,*slug,len(questions),activeAfter,duplicateGroups,len(deactivate))
	subjects:=make([]string,0,len(keptBySubject))
	for s:=range keptBySubject{subjects=append(subjects,s)}
	sort.Strings(subjects)
	for _,s:=range subjects{fmt.Printf("  %s: kept=%d deactivated=%d\n",s,keptBySubject[s],disabledBySubject[s])}
}
