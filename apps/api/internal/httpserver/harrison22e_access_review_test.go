package httpserver

import (
	"context"
	"fmt"
	"github.com/google/uuid"
	"net/http"
	"strings"
	"testing"
)

func TestHarrison22EAdminChangePreservesOtherPaidEntitlement(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	fx := seedStudyFixture(t, pool)
	var other, harrison uuid.UUID
	if err := pool.QueryRow(ctx, "SELECT module_id FROM courses WHERE id=$1", fx.courseID).Scan(&other); err != nil {
		t.Fatal(err)
	}
	if err := pool.QueryRow(ctx, "SELECT id FROM modules WHERE slug='harrison-22e'").Scan(&harrison); err != nil {
		t.Fatal(err)
	}
	order := uuid.New()
	if _, err := pool.Exec(ctx, `INSERT INTO purchase_orders(id,user_id,module_id,amount_cents,external_reference,access_expires_at) VALUES($1,$2,$3,100,$4,now()+interval '7 days')`, order, fx.userID, other, "review-"+order.String()); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _, _ = pool.Exec(context.Background(), "DELETE FROM purchase_orders WHERE id=$1", order) })
	if _, err := pool.Exec(ctx, `UPDATE user_module_access SET source_order_id=$3,access_expires_at=now()+interval '7 days' WHERE user_id=$1 AND module_id=$2`, fx.userID, other, order); err != nil {
		t.Fatal(err)
	}
	read := func() string {
		var row string
		if err := pool.QueryRow(ctx, "SELECT row_to_json(a)::text FROM user_module_access a WHERE user_id=$1 AND module_id=$2", fx.userID, other).Scan(&row); err != nil {
			t.Fatal(err)
		}
		return row
	}
	before := read()
	router := accessRouter(pool, nil)
	path := "/users/" + fx.userID.String() + "/modules"
	for _, ids := range [][]string{{other.String(), harrison.String()}, {other.String()}} {
		code, _ := doAuthedJSONAs(t, router, fx.firebaseUID, http.MethodPut, path, map[string]any{"module_ids": ids})
		if code != http.StatusOK {
			t.Fatalf("change permissions: %d", code)
		}
		if after := read(); after != before {
			t.Fatal("changing Harrison rewrote the unrelated paid entitlement (expiry, source order or creation timestamp)")
		}
	}
}

func TestHarrison22EAdminRejectsStalePermissionSnapshot(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	fx := seedStudyFixture(t, pool)
	var other, harrison uuid.UUID
	if err := pool.QueryRow(ctx, "SELECT module_id FROM courses WHERE id=$1", fx.courseID).Scan(&other); err != nil {
		t.Fatal(err)
	}
	if err := pool.QueryRow(ctx, "SELECT id FROM modules WHERE slug='harrison-22e'").Scan(&harrison); err != nil {
		t.Fatal(err)
	}
	router := accessRouter(pool, nil)
	path := "/users/" + fx.userID.String() + "/modules"
	change := func(ids, base []string) int {
		code, _ := doAuthedJSONAs(t, router, fx.firebaseUID, http.MethodPut, path, map[string]any{"module_ids": ids, "base_module_ids": base})
		return code
	}
	if code := change([]string{other.String(), harrison.String()}, []string{other.String()}); code != http.StatusOK {
		t.Fatalf("fresh snapshot: %d", code)
	}
	if code := change([]string{other.String()}, []string{other.String()}); code != http.StatusConflict {
		t.Fatalf("stale snapshot silently erased Harrison: %d", code)
	}
	var enabled bool
	if err := pool.QueryRow(ctx, "SELECT EXISTS(SELECT 1 FROM user_modules WHERE user_id=$1 AND module_id=$2)", fx.userID, harrison).Scan(&enabled); err != nil || !enabled {
		t.Fatal("stale save erased access")
	}
	// An expired row is not a current assignment. Explicitly checking it again
	// is a new manual grant, while unchanged valid paid rows stay untouched.
	if _, err := pool.Exec(ctx, "UPDATE user_module_access SET access_expires_at=now()-interval '1 day' WHERE user_id=$1 AND module_id=$2", fx.userID, other); err != nil {
		t.Fatal(err)
	}
	if code := change([]string{other.String(), harrison.String()}, []string{harrison.String()}); code != http.StatusOK {
		t.Fatalf("explicit expired regrant: %d", code)
	}
	var manual bool
	if err := pool.QueryRow(ctx, "SELECT access_expires_at IS NULL AND source_order_id IS NULL FROM user_module_access WHERE user_id=$1 AND module_id=$2", fx.userID, other).Scan(&manual); err != nil || !manual {
		t.Fatal("explicit expired manual grant failed")
	}
}

func TestHarrison22EAdminPreservesHiddenInactiveAssignment(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	fx := seedStudyFixture(t, pool)
	var other uuid.UUID
	if err := pool.QueryRow(ctx, "SELECT module_id FROM courses WHERE id=$1", fx.courseID).Scan(&other); err != nil {
		t.Fatal(err)
	}
	hidden := uuid.New()
	if _, err := pool.Exec(ctx, "INSERT INTO modules(id,name,slug,is_active) VALUES($1,'Hidden review fixture',$2,false)", hidden, "review-hidden-"+hidden.String()); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _, _ = pool.Exec(context.Background(), "DELETE FROM modules WHERE id=$1", hidden) })
	if _, err := pool.Exec(ctx, "INSERT INTO user_module_access(user_id,module_id) VALUES($1,$2)", fx.userID, hidden); err != nil {
		t.Fatal(err)
	}
	code, _ := doAuthedJSONAs(t, accessRouter(pool, nil), fx.firebaseUID, http.MethodPut, "/users/"+fx.userID.String()+"/modules", map[string]any{"module_ids": []string{other.String()}, "base_module_ids": []string{other.String()}})
	if code != http.StatusOK {
		t.Fatalf("save visible permissions: %d", code)
	}
	var exists bool
	if err := pool.QueryRow(ctx, "SELECT EXISTS(SELECT 1 FROM user_module_access WHERE user_id=$1 AND module_id=$2)", fx.userID, hidden).Scan(&exists); err != nil || !exists {
		t.Fatal("saving visible modules deleted hidden assignment")
	}
}

func TestHarrison22EAdminDoesNotResurrectConcurrentlyRevokedOtherGrant(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	fx := seedStudyFixture(t, pool)
	var other, harrison uuid.UUID
	if err := pool.QueryRow(ctx, "SELECT module_id FROM courses WHERE id=$1", fx.courseID).Scan(&other); err != nil {
		t.Fatal(err)
	}
	if err := pool.QueryRow(ctx, "SELECT id FROM modules WHERE slug='harrison-22e'").Scan(&harrison); err != nil {
		t.Fatal(err)
	}
	name := "review_refund_" + strings.ReplaceAll(uuid.NewString(), "-", "")
	// Simulate a refund removing the other grant after the snapshot was checked,
	// immediately before the new Harrison assignment is written.
	sql := fmt.Sprintf(`CREATE FUNCTION %s() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
 IF NEW.user_id='%s'::uuid AND NEW.module_id='%s'::uuid THEN
 DELETE FROM user_module_access WHERE user_id=NEW.user_id AND module_id='%s'::uuid;
 END IF; RETURN NEW; END $$;
 CREATE TRIGGER %s BEFORE INSERT ON user_module_access FOR EACH ROW EXECUTE FUNCTION %s()`, name, fx.userID, harrison, other, name, name)
	if _, err := pool.Exec(ctx, sql); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		_, _ = pool.Exec(context.Background(), fmt.Sprintf("DROP TRIGGER IF EXISTS %s ON user_module_access; DROP FUNCTION IF EXISTS %s()", name, name))
	})
	code, _ := doAuthedJSONAs(t, accessRouter(pool, nil), fx.firebaseUID, http.MethodPut, "/users/"+fx.userID.String()+"/modules", map[string]any{"module_ids": []string{harrison.String(), other.String()}, "base_module_ids": []string{other.String()}})
	if code != http.StatusOK {
		t.Fatalf("grant Harrison: %d", code)
	}
	var resurrected bool
	if err := pool.QueryRow(ctx, "SELECT EXISTS(SELECT 1 FROM user_module_access WHERE user_id=$1 AND module_id=$2)", fx.userID, other).Scan(&resurrected); err != nil {
		t.Fatal(err)
	}
	if resurrected {
		t.Fatal("changing Harrison resurrected a concurrently revoked unrelated entitlement")
	}
}
