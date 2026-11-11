package httpserver

import (
	"context"
	"net/http"
	"testing"

	"github.com/luandev93/aprova/apps/api/internal/db/sqlc"
)

func TestHarrisonAdminCoursePublicationReleasesWholeBankWithoutClaimingClinicalReview(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	ctx := context.Background()
	if _, err := pool.Exec(ctx, "UPDATE courses SET slug=$1,is_published=false WHERE id=$2", pmpePreparationSlug, fx.courseID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `UPDATE questions SET source_type='MATERIAL_REFERENCIA_ADAPTADO',source_question_ref='HARRISON20E:I-43',review_status='PENDENTE',is_active=false,editorial_status='ADMIN_STAGED' WHERE id=$1`, fx.questionID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, "INSERT INTO user_question_attempts(user_id,question_id,selected_position,is_correct) VALUES($1,$2,1,true)", fx.userID, fx.questionID); err != nil {
		t.Fatal(err)
	}
	admin := coursesRouter(pool, sqlc.New(pool))
	for _, published := range []bool{true, false, true} {
		code, body := doJSON(t, admin, http.MethodPut, "/"+fx.courseID.String(), map[string]any{"title": "PMPE fixture", "slug": pmpePreparationSlug, "description": "Harrison admin-controlled", "is_published": published})
		if code != http.StatusOK {
			t.Fatalf("admin publish %v: %d %+v", published, code, body)
		}
		var active bool
		var editorial, review string
		if err := pool.QueryRow(ctx, "SELECT is_active,editorial_status,review_status FROM questions WHERE id=$1", fx.questionID).Scan(&active, &editorial, &review); err != nil {
			t.Fatal(err)
		}
		want := "ADMIN_STAGED"
		if published {
			want = "ADMIN_RELEASED"
		}
		if active != published || editorial != want || review != "PENDENTE" {
			t.Fatalf("publication must preserve actual review state: active=%v editorial=%s review=%s", active, editorial, review)
		}
		code, _ = doAuthedJSONAs(t, courseStudyRouter(pool), fx.firebaseUID, http.MethodGet, "/"+fx.courseID.String(), nil)
		wantCode := http.StatusNotFound
		if published {
			wantCode = http.StatusOK
		}
		if code != wantCode {
			t.Fatalf("course visibility %v: %d", published, code)
		}
		code, _ = doAuthedJSONAs(t, courseStudyRouter(pool), "unregistered-student", http.MethodGet, "/"+fx.courseID.String(), nil)
		if code != http.StatusNotFound {
			t.Fatalf("ungranted student must not get course: %d", code)
		}
	}
	var attempts int
	if err := pool.QueryRow(ctx, "SELECT count(*) FROM user_question_attempts WHERE user_id=$1 AND question_id=$2", fx.userID, fx.questionID).Scan(&attempts); err != nil || attempts != 1 {
		t.Fatalf("publication must preserve attempts: %d %v", attempts, err)
	}
	if _, err := pool.Exec(ctx, "UPDATE questions SET is_active=false WHERE id=$1", fx.questionID); err != nil {
		t.Fatal(err)
	}
	code, _ := doJSON(t, admin, http.MethodPut, "/"+fx.courseID.String(), map[string]any{"title": "Renamed PMPE", "slug": pmpePreparationSlug, "description": "Text-only update", "is_published": true})
	if code != http.StatusOK {
		t.Fatalf("metadata update: %d", code)
	}
	var active bool
	if err := pool.QueryRow(ctx, "SELECT is_active FROM questions WHERE id=$1", fx.questionID).Scan(&active); err != nil || active {
		t.Fatalf("metadata-only update must preserve explicit admin question setting: %v %v", active, err)
	}
}
