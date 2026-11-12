package httpserver

import (
    "context"
    "net/http"
    "strings"
    "testing"

    "github.com/google/uuid"
)

// This integration test uses the disposable CI PostgreSQL only. It enables
// the seeded Harrison module temporarily in that database, never production.
func TestHarrison22ESavedPositionRequiresExplicitAccess(t *testing.T) {
    pool := testPool(t)
    ctx := context.Background()
    fixture := seedStudyFixture(t, pool)
    router := harrison22ePositionRouter(pool)

    // A student who can access an unrelated course cannot use its lesson UUID
    // to write a Harrison position.
    path := "/" + fixture.lessonID.String()
    status, _ := doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodGet, path, nil)
    if status != http.StatusNotFound { t.Fatalf("foreign course GET: got %d", status) }
    status, _ = doAuthedJSONAs(t, router, fixture.firebaseUID, http.MethodPut, path, map[string]any{"page":1})
    if status != http.StatusNotFound { t.Fatalf("foreign course PUT: got %d", status) }

    var moduleID, courseID uuid.UUID
    if err := pool.QueryRow(ctx, "SELECT id FROM modules WHERE slug='harrison-22e'").Scan(&moduleID); err != nil {
        t.Fatalf("Harrison schema migration 000029 not applied: %v", err)
    }
    if err := pool.QueryRow(ctx, "SELECT id FROM courses WHERE slug='harrison-22e-medicina'").Scan(&courseID); err != nil {
        t.Fatal(err)
    }
    if _, err := pool.Exec(ctx,"INSERT INTO user_module_access(user_id,module_id) VALUES($1,$2)",fixture.userID,moduleID); err != nil {
        t.Fatal(err)
    }

    var subjectID, lessonID uuid.UUID
    if err := pool.QueryRow(ctx,
        "INSERT INTO subjects(course_id,title,position) VALUES($1,'Temporary CI test',999) RETURNING id",
        courseID).Scan(&subjectID); err != nil { t.Fatal(err) }
    t.Cleanup(func(){ _,_ = pool.Exec(context.Background(),"DELETE FROM subjects WHERE id=$1",subjectID) })
    pages := make([]string, 950)
    for i := range pages { pages[i] = "Synthetic test line" }
    if err := pool.QueryRow(ctx,
        "INSERT INTO lessons(subject_id,title,content_markdown,position) VALUES($1,'Synthetic CI chapter',$2,1) RETURNING id",
        subjectID,strings.Join(pages,"\n")).Scan(&lessonID); err != nil { t.Fatal(err) }
    harrisonPath := "/" + lessonID.String()

    // Even with an assignment, publication and module activation are required.
    status, _ = doAuthedJSONAs(t,router,fixture.firebaseUID,http.MethodGet,harrisonPath,nil)
    if status != http.StatusNotFound { t.Fatalf("inactive Harrison accessible: %d",status) }
    if _,err := pool.Exec(ctx,"UPDATE modules SET is_active=true WHERE id=$1",moduleID);err!=nil{t.Fatal(err)}
    t.Cleanup(func(){_,_=pool.Exec(context.Background(),"UPDATE modules SET is_active=false WHERE id=$1",moduleID)})
    status, _ = doAuthedJSONAs(t,router,fixture.firebaseUID,http.MethodGet,harrisonPath,nil)
    if status != http.StatusNotFound { t.Fatalf("unpublished Harrison accessible: %d",status) }
    if _,err := pool.Exec(ctx,"UPDATE courses SET is_published=true WHERE id=$1",courseID);err!=nil{t.Fatal(err)}
    t.Cleanup(func(){_,_=pool.Exec(context.Background(),"UPDATE courses SET is_published=false WHERE id=$1",courseID)})

    status, response := doAuthedJSONAs(t,router,fixture.firebaseUID,http.MethodGet,harrisonPath,nil)
    if status != http.StatusOK || response["page"] != float64(0) || response["total_pages"] != float64(3) {
        t.Fatalf("initial position: %d %v",status,response)
    }
    status, response = doAuthedJSONAs(t,router,fixture.firebaseUID,http.MethodPut,harrisonPath,map[string]any{"page":2})
    if status != http.StatusOK || response["page"] != float64(2) {
        t.Fatalf("save position: %d %v",status,response)
    }
    status, response = doAuthedJSONAs(t,router,fixture.firebaseUID,http.MethodGet,harrisonPath,nil)
    if status != http.StatusOK || response["page"] != float64(2) {
        t.Fatalf("cross-request resume: %d %v",status,response)
    }
    status, _ = doAuthedJSONAs(t,router,fixture.firebaseUID,http.MethodPut,harrisonPath,map[string]any{"page":3})
    if status != http.StatusBadRequest { t.Fatalf("out-of-range page accepted: %d",status) }

    // Bookmark is in a separate table; legacy lesson completion and answers
    // must remain untouched by all of these operations.
    var completions, attempts int
    if err:=pool.QueryRow(ctx,"SELECT count(*) FROM user_lesson_progress WHERE user_id=$1",fixture.userID).Scan(&completions);err!=nil{t.Fatal(err)}
    if err:=pool.QueryRow(ctx,"SELECT count(*) FROM user_question_attempts WHERE user_id=$1",fixture.userID).Scan(&attempts);err!=nil{t.Fatal(err)}
    if completions != 0 || attempts != 0 {t.Fatalf("other progress modified: %d completions %d answers",completions,attempts)}
}
