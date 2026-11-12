package httpserver

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/luandev93/aprova/apps/api/internal/auth"
	"github.com/luandev93/aprova/apps/api/internal/billing"
)

func TestPublicOfferRetiredBeforeDatabase(t *testing.T) {
	r := chi.NewRouter()
	r.Get("/{courseSlug}", publicOfferHandler(nil))
	res := httptest.NewRecorder()
	r.ServeHTTP(res, httptest.NewRequest("GET", "/"+closedExuPreparationSlug, nil))
	if res.Code != http.StatusNotFound {
		t.Fatalf("status %d: %s", res.Code, res.Body.String())
	}
}

type commercialTestTransport func(*http.Request) (*http.Response, error)

func (f commercialTestTransport) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }

// Requires a disposable database: no production credentials or provider requests.
func TestCommercialLifecycle(t *testing.T) {
	if os.Getenv("APROVA_TEST_ISOLATED") != "true" {
		t.Skip("requires disposable commercial test database")
	}
	pool := testPool(t)
	ctx := context.Background()
	var databaseName string
	if err := pool.QueryRow(ctx, "SELECT current_database()").Scan(&databaseName); err != nil || databaseName != "aprova_commercial_test" {
		t.Fatal("refusing non-disposable database")
	}
	uid := "commercial-" + uuid.NewString()
	userID, exuModule, pmpeModule, exuCourse, pmpeCourse, planID := uuid.New(), uuid.New(), uuid.New(), uuid.New(), uuid.New(), uuid.New()
	exec := func(sql string, args ...any) {
		t.Helper()
		if _, err := pool.Exec(ctx, sql, args...); err != nil {
			t.Fatal(err)
		}
	}
	t.Cleanup(func() {
		for _, sql := range []string{
			"DELETE FROM legal_acceptances WHERE user_id=$1",
			"DELETE FROM module_access_grants WHERE user_id=$1",
			"DELETE FROM user_module_access WHERE user_id=$1",
			"DELETE FROM purchase_orders WHERE user_id=$1",
			"DELETE FROM users WHERE id=$1",
		} {
			if _, err := pool.Exec(ctx, sql, userID); err != nil {
				t.Error(err)
			}
		}
		if _, err := pool.Exec(ctx, "DELETE FROM courses WHERE id=$1 OR id=$2", exuCourse, pmpeCourse); err != nil {
			t.Error(err)
		}
		if _, err := pool.Exec(ctx, "DELETE FROM modules WHERE id=$1 OR id=$2", exuModule, pmpeModule); err != nil {
			t.Error(err)
		}
		if _, err := pool.Exec(ctx, "DELETE FROM plans WHERE id=$1", planID); err != nil {
			t.Error(err)
		}
	})
	exec("INSERT INTO users(id,firebase_uid,email) VALUES($1,$2,$3)", userID, uid, uid+"@example.invalid")
	exec("INSERT INTO modules(id,name,slug,exam_date) VALUES($1,'Retired fixture',$3,'2026-10-18'),($2,'PMPE fixture',$4,'2027-02-21')", exuModule, pmpeModule, "retired-"+uid, "pmpe-"+uid)
	exec("INSERT INTO courses(id,title,slug,module_id,is_published) VALUES($1,'Retired fixture',$3,$5,true),($2,'PMPE fixture',$4,$6,true)", exuCourse, pmpeCourse, closedExuPreparationSlug, "pmpe-qom-clinica-geral-2026", exuModule, pmpeModule)
	exec("INSERT INTO plans(id,name,slug,price_cents) VALUES($1,'Fixture only',$2,12345)", planID, "fixture-"+uid)
	exec("INSERT INTO module_offers(module_id,plan_id) VALUES($1,$3),($2,$3)", exuModule, pmpeModule, planID)
	exec("INSERT INTO user_modules(user_id,module_id) VALUES($1,$2)", userID, exuModule)
	subject, lesson, question := uuid.New(), uuid.New(), uuid.New()
	exec("INSERT INTO subjects(id,course_id,title) VALUES($1,$2,'History fixture')", subject, exuCourse)
	exec("INSERT INTO lessons(id,subject_id,title,content_markdown,position) VALUES($1,$2,'Historic lesson','Preserved',1)", lesson, subject)
	exec("INSERT INTO questions(id,subject_id,statement,explanation,review_status) VALUES($1,$2,'Historic question','Preserved','VALIDADA')", question, subject)
	exec("INSERT INTO question_options(question_id,body,is_correct,position) VALUES($1,'A',true,1),($1,'B',false,2)", question)
	exec("INSERT INTO lesson_questions(lesson_id,question_id,position) VALUES($1,$2,1)", lesson, question)
	exec("INSERT INTO user_lesson_progress(user_id,lesson_id) VALUES($1,$2)", userID, lesson)
	exec("INSERT INTO user_question_attempts(user_id,question_id,selected_position,is_correct) VALUES($1,$2,1,true)", userID, question)
	pendingID, paidID := uuid.New(), uuid.New()
	exec("INSERT INTO purchase_orders(id,user_id,module_id,amount_cents,status,external_reference,access_expires_at) VALUES($1,$3,$4,12345,'pending',$5,now()+interval '1 year'),($2,$3,$4,12345,'paid',$6,now()+interval '1 year')", pendingID, paidID, userID, exuModule, pendingID.String(), paidID.String())

	calls := 0
	client, err := billing.NewAsaasClient("synthetic-test-key", "production", &http.Client{Transport: commercialTestTransport(func(req *http.Request) (*http.Response, error) {
		calls++
		var body struct {
			Items []struct {
				Value json.Number `json:"value"`
			} `json:"items"`
		}
		if err := json.NewDecoder(req.Body).Decode(&body); err != nil || len(body.Items) != 1 || body.Items[0].Value.String() != "123.45" {
			return nil, fmt.Errorf("incorrect canonical checkout amount")
		}
		return &http.Response{StatusCode: 200, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(`{"id":"synthetic-checkout"}`))}, nil
	})})
	if err != nil {
		t.Fatal(err)
	}
	const token = "0123456789abcdef0123456789abcdef"
	runtime := &checkoutRuntime{client: client, callbackBaseURL: "https://example.invalid", webhookToken: token}
	router := ordersRouter(pool, runtime)
	request := func(handler http.Handler, method, path, body string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(method, path, strings.NewReader(body))
		req = req.WithContext(auth.WithUser(ctx, auth.User{UID: uid}))
		res := httptest.NewRecorder()
		handler.ServeHTTP(res, req)
		return res
	}
	retired := request(router, "POST", "/", fmt.Sprintf(`{"request_id":%q,"module_id":%q,"accept_legal":true}`, uuid.NewString(), exuModule.String()))
	if retired.Code != 410 {
		t.Fatalf("retired order: %d %s", retired.Code, retired.Body.String())
	}
	retired = request(router, "POST", "/"+pendingID.String()+"/checkout", "")
	if retired.Code != 410 || calls != 0 {
		t.Fatalf("retired checkout: %d %s, provider calls=%d", retired.Code, retired.Body.String(), calls)
	}
	study := request(courseStudyRouter(pool), "GET", "/"+exuCourse.String(), "")
	if study.Code != 200 || !strings.Contains(study.Body.String(), "Historic lesson") || !strings.Contains(study.Body.String(), `"completed":true`) {
		t.Fatalf("historic access lost: %d %s", study.Code, study.Body.String())
	}
	var historyCount int
	if err := pool.QueryRow(ctx, `SELECT (SELECT count(*) FROM user_modules WHERE user_id=$1 AND module_id=$2)+(SELECT count(*) FROM user_lesson_progress WHERE user_id=$1)+(SELECT count(*) FROM user_question_attempts WHERE user_id=$1)+(SELECT count(*) FROM purchase_orders WHERE user_id=$1 AND module_id=$2)`, userID, exuModule).Scan(&historyCount); err != nil || historyCount != 5 {
		t.Fatalf("history changed: count=%d err=%v", historyCount, err)
	}

	offers := chi.NewRouter()
	offers.Get("/{courseSlug}", publicOfferCheckoutHandler(pool, runtime))
	offer := request(offers, "GET", "/pmpe-qom-clinica-geral-2026", "")
	if offer.Code != 200 || !strings.Contains(offer.Body.String(), `"amount_cents":12345`) {
		t.Fatalf("canonical PMPE offer: %d %s", offer.Code, offer.Body.String())
	}
	orderID := uuid.New()
	order := request(router, "POST", "/", fmt.Sprintf(`{"request_id":%q,"module_id":%q,"accept_legal":true}`, orderID.String(), pmpeModule.String()))
	if order.Code != 201 {
		t.Fatalf("PMPE order: %d %s", order.Code, order.Body.String())
	}
	checkout := request(router, "POST", "/"+orderID.String()+"/checkout", "")
	if checkout.Code != 201 || calls != 1 {
		t.Fatalf("PMPE checkout: %d %s", checkout.Code, checkout.Body.String())
	}
	beforePayment := request(courseStudyRouter(pool), "GET", "/"+pmpeCourse.String(), "")
	if beforePayment.Code != http.StatusNotFound {
		t.Fatalf("checkout alone must not grant access: %d", beforePayment.Code)
	}
	webhook := asaasWebhookHandler(pool, token)
	payload := fmt.Sprintf(`{"id":%q,"event":"CHECKOUT_PAID","checkout":{"id":"synthetic-checkout","externalReference":%q}}`, "event-"+uid, orderID.String())
	for i := 0; i < 2; i++ {
		req := httptest.NewRequest("POST", "/", strings.NewReader(payload))
		req.Header.Set("asaas-access-token", token)
		res := httptest.NewRecorder()
		webhook.ServeHTTP(res, req)
		if res.Code != 200 {
			t.Fatalf("payment webhook: %d %s", res.Code, res.Body.String())
		}
	}
	var grants int
	if err := pool.QueryRow(ctx, "SELECT count(*) FROM module_access_grants WHERE user_id=$1 AND module_id=$2 AND status='active'", userID, pmpeModule).Scan(&grants); err != nil || grants != 1 {
		t.Fatalf("payment must grant exactly one access: %d %v", grants, err)
	}
	afterPayment := request(courseStudyRouter(pool), "GET", "/"+pmpeCourse.String(), "")
	if afterPayment.Code != http.StatusOK {
		t.Fatalf("confirmed payment must grant course access: %d %s", afterPayment.Code, afterPayment.Body.String())
	}
}
