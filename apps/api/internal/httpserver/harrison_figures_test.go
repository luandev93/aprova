package httpserver

import (
	"context"
	"net/http"
	"testing"
)

func TestHarrisonFigureAccessRequiresEnrollmentApprovalAndPublication(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	ctx := context.Background()
	t.Setenv("HARRISON_MEDIA_ENABLED", "true")
	t.Setenv("HARRISON_MEDIA_BUCKET", "private-ci-bucket")
	if _, err := pool.Exec(ctx, "UPDATE courses SET slug=$1 WHERE id=$2", harrisonCourseSlug, fx.courseID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `UPDATE questions SET source_type='MATERIAL_REFERENCIA_ADAPTADO',
  source_question_ref='HARRISON20E:I-43', editorial_status='APPROVED',
  review_status='VALIDADA', is_active=true WHERE id=$1`, fx.questionID); err != nil {
		t.Fatal(err)
	}
	source, err := authorizedHarrisonSource(ctx, pool, fx.firebaseUID, fx.courseID, fx.questionID)
	if err != nil || source != "HARRISON20E:I-43" {
		t.Fatalf("seeded authorized source: %q, %v", source, err)
	}
	r := courseStudyRouter(pool)
	url := "/" + fx.courseID.String() + "/questions/" + fx.questionID.String() + "/figures/"
	code, out := doAuthedJSONAs(t, r, fx.firebaseUID, http.MethodGet, url, nil)
	if code != http.StatusOK {
		t.Fatalf("authorized: want 200, got %d, %+v", code, out)
	}
	figs, ok := out["figures"].([]any)
	if !ok || len(figs) != 1 || figs[0].(map[string]any)["id"] != "I-43" {
		t.Fatalf("wrong figure mapping: %+v", out)
	}
	code, _ = doAuthedJSONAs(t, r, "unregistered-harrison-user", http.MethodGet, url, nil)
	if code != http.StatusNotFound {
		t.Fatalf("unauthorized UID should get 404, got %d", code)
	}
	code, _ = doAuthedJSONAs(t, r, fx.firebaseUID, http.MethodGet, url+"II-60", nil)
	if code != http.StatusNotFound {
		t.Fatalf("wrong figure ID should get 404, got %d", code)
	}
	if _, err := pool.Exec(ctx, "UPDATE questions SET editorial_status='PREPARED_QA',review_status='PENDENTE',is_active=false WHERE id=$1", fx.questionID); err != nil {
		t.Fatal(err)
	}
	code, _ = doAuthedJSONAs(t, r, fx.firebaseUID, http.MethodGet, url, nil)
	if code != http.StatusNotFound {
		t.Fatalf("PREPARED_QA should get 404, got %d", code)
	}
	if _, err := pool.Exec(ctx, "UPDATE questions SET editorial_status='APPROVED',review_status='VALIDADA',is_active=true WHERE id=$1", fx.questionID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, "UPDATE courses SET is_published=false WHERE id=$1", fx.courseID); err != nil {
		t.Fatal(err)
	}
	code, _ = doAuthedJSONAs(t, r, fx.firebaseUID, http.MethodGet, url, nil)
	if code != http.StatusNotFound {
		t.Fatalf("unpublished course should get 404, got %d", code)
	}
	if _, err := pool.Exec(ctx, "UPDATE courses SET is_published=true WHERE id=$1", fx.courseID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, "DELETE FROM user_modules WHERE user_id=$1", fx.userID); err != nil {
		t.Fatal(err)
	}
	code, _ = doAuthedJSONAs(t, r, fx.firebaseUID, http.MethodGet, url, nil)
	if code != http.StatusNotFound {
		t.Fatalf("removed module access should get 404, got %d", code)
	}
}

func TestHarrisonFigureAdminReleaseDoesNotRequireEditorialApprovalOrLegacyFeatureFlag(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	t.Setenv("HARRISON_MEDIA_ENABLED", "false")
	t.Setenv("HARRISON_MEDIA_BUCKET", "private-ci-bucket")
	if _, err := pool.Exec(context.Background(), "UPDATE courses SET slug=$1 WHERE id=$2", harrisonCourseSlug, fx.courseID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(context.Background(), `UPDATE questions SET source_type='MATERIAL_REFERENCIA_ADAPTADO',
 source_question_ref='HARRISON20E:I-43',editorial_status='ADMIN_RELEASED',review_status='PENDENTE',is_active=true WHERE id=$1`, fx.questionID); err != nil {
		t.Fatal(err)
	}
	code, _ := doAuthedJSONAs(t, courseStudyRouter(pool), fx.firebaseUID, http.MethodGet,
		"/"+fx.courseID.String()+"/questions/"+fx.questionID.String()+"/figures/", nil)
	if code != http.StatusOK {
		t.Fatalf("admin-authorized pending-review material should be available, got %d", code)
	}
}
