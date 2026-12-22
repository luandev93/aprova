package httpserver

import (
	"encoding/json"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

type studentDashboardResponse struct {
	TotalLessons       int     `json:"total_lessons"`
	CompletedLessons   int     `json:"completed_lessons"`
	TotalQuestions     int     `json:"total_questions"`
	AnsweredQuestions  int     `json:"answered_questions"`
	CorrectAnswers     int     `json:"correct_answers"`
	ProgressPercent    float64 `json:"progress_percent"`
	RemainingLessons   int     `json:"remaining_lessons"`
	RemainingQuestions int     `json:"remaining_questions"`
	DaysUntilExam      *int    `json:"days_until_exam"`
	ExamDate           *string `json:"exam_date"`
	DailyLessonGoal    int     `json:"daily_lesson_goal"`
	DailyQuestionGoal  int     `json:"daily_question_goal"`
}
type studentSubjectProgress struct {
	ID                uuid.UUID `json:"id"`
	Title             string    `json:"title"`
	Position          int32     `json:"position"`
	ExamWeightPercent *float64  `json:"exam_weight_percent"`
	TotalLessons      int       `json:"total_lessons"`
	CompletedLessons  int       `json:"completed_lessons"`
	RemainingLessons  int       `json:"remaining_lessons"`
	TotalQuestions    int       `json:"total_questions"`
	// AnsweredQuestions counts distinct active questions of this subject with
	// at least one attempt (a retried question counts once). It is kept apart
	// from lesson completion so a section is never declared 100% while
	// mandatory questions remain unanswered.
	AnsweredQuestions int `json:"answered_questions"`
	// CorrectAnswers/WrongAnswers count distinct questions of this subject
	// by their latest attempt (a retried question only counts once, as
	// whatever it resolved to most recently) — a simple per-subject
	// performance signal, not the full per-topic adaptive diagnostic.
	CorrectAnswers int `json:"correct_answers"`
	WrongAnswers   int `json:"wrong_answers"`
	// Split percentages and the combined activity percentage are computed by
	// the server so API, database counters and every client agree.
	LessonsPercent   float64 `json:"lessons_percent"`
	QuestionsPercent float64 `json:"questions_percent"`
	ProgressPercent  float64 `json:"progress_percent"`
	Completed        bool    `json:"completed"`
	// TeachingMethod of the subject's course. In QUESTOES_PRIMEIRO (Método
	// APROVADO) there is no lesson before the questions, so progress is the
	// share of answered questions and an assunto completes by itself.
	TeachingMethod string `json:"teaching_method"`
}
type studentTopicPerformanceItem struct {
	SubjectTitle string `json:"subject_title"`
	TopicTitle   string `json:"topic_title"`
	Count        int    `json:"count"`
}

type studentTopicPerformanceResponse struct {
	Correct []studentTopicPerformanceItem `json:"correct"`
	Wrong   []studentTopicPerformanceItem `json:"wrong"`
}

type studentPreferences struct {
	Theme     string `json:"theme"`
	AvatarURL string `json:"avatar_url"`
}

func studentExperienceRouter(pool *pgxpool.Pool) chi.Router {
	r := chi.NewRouter()
	r.Get("/dashboard", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		// module_id scopes every figure below to one module — omitting it
		// falls back to summing across every module the student has, which
		// is only correct for an account with exactly one (mixing two
		// modules' lesson/question counts into one total, and picking
		// MAX(exam_date) across them, is exactly the multi-module bug this
		// parameter exists to avoid).
		var moduleID *uuid.UUID
		if raw := req.URL.Query().Get("module_id"); raw != "" {
			id, err := uuid.Parse(raw)
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid module id")
				return
			}
			moduleID = &id
		}
		var out studentDashboardResponse
		var examDate *time.Time
		// Questions are counted from their subject, not from lesson_questions.
		// A valid active question may belong to the course bank without being
		// attached to a lesson carousel yet; excluding those rows understates
		// remaining_questions and produces a daily goal that cannot finish the
		// full bank before the exam. COUNT(DISTINCT ...) keeps the lesson x
		// question cross-product from inflating either side of the dashboard.
		err := pool.QueryRow(req.Context(), `SELECT COUNT(DISTINCT l.id),COUNT(DISTINCT ulp.lesson_id),COUNT(DISTINCT q.id),COUNT(DISTINCT uqa.id),COUNT(DISTINCT CASE WHEN uqa.is_correct THEN uqa.id END),MAX(m.exam_date) FROM users u JOIN user_modules um ON um.user_id=u.id JOIN modules m ON m.id=um.module_id AND m.is_active=true JOIN courses c ON c.module_id=m.id AND c.is_published=true JOIN subjects s ON s.course_id=c.id JOIN lessons l ON l.subject_id=s.id LEFT JOIN user_lesson_progress ulp ON ulp.user_id=u.id AND ulp.lesson_id=l.id LEFT JOIN questions q ON q.subject_id=s.id AND q.is_active=true LEFT JOIN LATERAL(SELECT id,is_correct FROM user_question_attempts WHERE user_id=u.id AND question_id=q.id ORDER BY answered_at DESC LIMIT 1) uqa ON true WHERE u.firebase_uid=$1 AND ($2::uuid IS NULL OR m.id=$2)`, user.UID, moduleID).Scan(&out.TotalLessons, &out.CompletedLessons, &out.TotalQuestions, &out.AnsweredQuestions, &out.CorrectAnswers, &examDate)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "get student dashboard")
			return
		}
		out.RemainingLessons = out.TotalLessons - out.CompletedLessons
		if out.RemainingLessons < 0 {
			out.RemainingLessons = 0
		}
		out.RemainingQuestions = out.TotalQuestions - out.AnsweredQuestions
		if out.RemainingQuestions < 0 {
			out.RemainingQuestions = 0
		}
		// Module progress counts every mandatory activity, not only lessons:
		// a section is not done while its active questions remain unanswered.
		if totalActivities := out.TotalLessons + out.TotalQuestions; totalActivities > 0 {
			out.ProgressPercent = float64(out.CompletedLessons+out.AnsweredQuestions) / float64(totalActivities) * 100
		}
		if examDate != nil {
			date := examDate.Format("2006-01-02")
			out.ExamDate = &date
			days := int(time.Until(time.Date(examDate.Year(), examDate.Month(), examDate.Day(), 23, 59, 59, 0, time.Local)).Hours() / 24)
			if days < 0 {
				days = 0
			}
			out.DaysUntilExam = &days
			divisor := days
			if divisor < 1 {
				divisor = 1
			}
			out.DailyLessonGoal = (out.RemainingLessons + divisor - 1) / divisor
			out.DailyQuestionGoal = (out.RemainingQuestions + divisor - 1) / divisor
		}
		writeJSON(w, http.StatusOK, out)
	})
	r.Get("/progress", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		// Same module_id scoping as /dashboard: without it, subjects from
		// every module the student has get grouped into one flat list —
		// fine for one module, meaningless once weights and matérias from
		// two different editais are mixed together.
		var moduleID *uuid.UUID
		if raw := req.URL.Query().Get("module_id"); raw != "" {
			id, err := uuid.Parse(raw)
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid module id")
				return
			}
			moduleID = &id
		}
		rows, err := pool.Query(req.Context(), `
			SELECT s.id, s.title, s.position, s.exam_weight_percent, c.teaching_method,
				COUNT(DISTINCT l.id),
				COUNT(DISTINCT ulp.lesson_id),
				COUNT(DISTINCT q.id),
				COUNT(DISTINCT latest.question_id),
				COUNT(DISTINCT CASE WHEN latest.is_correct = true THEN latest.question_id END),
				COUNT(DISTINCT CASE WHEN latest.is_correct = false THEN latest.question_id END)
			FROM users u
			JOIN user_modules um ON um.user_id = u.id
			JOIN modules m ON m.id = um.module_id AND m.is_active = true
			JOIN courses c ON c.module_id = m.id AND c.is_published = true
			JOIN subjects s ON s.course_id = c.id
			JOIN lessons l ON l.subject_id = s.id
			LEFT JOIN user_lesson_progress ulp ON ulp.user_id = u.id AND ulp.lesson_id = l.id
			LEFT JOIN questions q ON q.subject_id = s.id AND q.is_active = true
			LEFT JOIN LATERAL (
				SELECT question_id, is_correct FROM user_question_attempts
				WHERE user_id = u.id AND question_id = q.id
				ORDER BY answered_at DESC LIMIT 1
			) latest ON q.id IS NOT NULL
			WHERE u.firebase_uid = $1 AND ($2::uuid IS NULL OR m.id = $2)
			GROUP BY s.id, s.title, s.position, c.teaching_method
			ORDER BY s.position ASC, s.created_at ASC`, user.UID, moduleID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "get student progress")
			return
		}
		defer rows.Close()
		out := make([]studentSubjectProgress, 0)
		for rows.Next() {
			var item studentSubjectProgress
			if err := rows.Scan(&item.ID, &item.Title, &item.Position, &item.ExamWeightPercent, &item.TeachingMethod, &item.TotalLessons, &item.CompletedLessons, &item.TotalQuestions, &item.AnsweredQuestions, &item.CorrectAnswers, &item.WrongAnswers); err != nil {
				writeError(w, http.StatusInternalServerError, "decode student progress")
				return
			}
			item.RemainingLessons = item.TotalLessons - item.CompletedLessons
			if item.RemainingLessons < 0 {
				item.RemainingLessons = 0
			}
			if item.TotalLessons > 0 {
				item.LessonsPercent = float64(item.CompletedLessons) / float64(item.TotalLessons) * 100
			}
			if item.TotalQuestions > 0 {
				item.QuestionsPercent = float64(item.AnsweredQuestions) / float64(item.TotalQuestions) * 100
			}
			// Combined activity progress: lessons + active questions. A section
			// only reports Completed when both mandatory activity types are done.
			if totalActivities := item.TotalLessons + item.TotalQuestions; totalActivities > 0 {
				item.ProgressPercent = float64(item.CompletedLessons+item.AnsweredQuestions) / float64(totalActivities) * 100
				item.Completed = item.CompletedLessons >= item.TotalLessons && item.AnsweredQuestions >= item.TotalQuestions
			}
			if item.TeachingMethod == "QUESTOES_PRIMEIRO" && item.TotalQuestions > 0 {
				// Método APROVADO: progress counts answered questions only, the
				// same source as the "Matérias" panel and the stats cards.
				item.ProgressPercent = item.QuestionsPercent
				item.Completed = item.AnsweredQuestions >= item.TotalQuestions
			}
			out = append(out, item)
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate student progress")
			return
		}
		writeJSON(w, http.StatusOK, out)
	})
	r.Get("/progress/topics", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}

		// Zero module_id params means "Todos". Repeating module_id enables a
		// multi-cargo view without changing or duplicating any saved attempt.
		moduleIDs := make([]uuid.UUID, 0)
		seenModules := make(map[uuid.UUID]struct{})
		for _, raw := range req.URL.Query()["module_id"] {
			raw = strings.TrimSpace(raw)
			if raw == "" {
				continue
			}
			id, err := uuid.Parse(raw)
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid module id")
				return
			}
			if _, exists := seenModules[id]; exists {
				continue
			}
			seenModules[id] = struct{}{}
			moduleIDs = append(moduleIDs, id)
		}

		rows, err := pool.Query(req.Context(), `
			WITH student AS (
				SELECT id FROM users WHERE firebase_uid = $1
			),
			latest_attempt AS (
				SELECT DISTINCT ON (uqa.question_id)
					uqa.question_id, uqa.is_correct
				FROM user_question_attempts uqa
				JOIN student st ON st.id = uqa.user_id
				ORDER BY uqa.question_id, uqa.answered_at DESC, uqa.id DESC
			)
			SELECT
				la.is_correct,
				s.title,
				COALESCE(parent_topic.title, selected_topic.title, 'Sem tópico do edital') AS topic_title,
				COUNT(DISTINCT la.question_id)
			FROM latest_attempt la
			JOIN questions q ON q.id = la.question_id AND q.is_active = true
			JOIN subjects s ON s.id = q.subject_id
			JOIN courses c ON c.id = s.course_id AND c.is_published = true
			JOIN user_modules um ON um.module_id = c.module_id
			JOIN student st ON st.id = um.user_id
			LEFT JOIN LATERAL (
				SELECT ct.title, ct.parent_id
				FROM question_topics qt
				JOIN curriculum_topics ct ON ct.id = qt.topic_id
				WHERE qt.question_id = q.id
				ORDER BY qt.relevance DESC, ct.position ASC, ct.id ASC
				LIMIT 1
			) selected_topic ON true
			LEFT JOIN curriculum_topics parent_topic ON parent_topic.id = selected_topic.parent_id
			WHERE cardinality($2::uuid[]) = 0 OR c.module_id = ANY($2::uuid[])
			GROUP BY la.is_correct, s.title,
				COALESCE(parent_topic.title, selected_topic.title, 'Sem tópico do edital')
			ORDER BY la.is_correct DESC, COUNT(DISTINCT la.question_id) DESC, s.title ASC, topic_title ASC`,
			user.UID, moduleIDs,
		)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "get topic performance")
			return
		}
		defer rows.Close()

		out := studentTopicPerformanceResponse{
			Correct: make([]studentTopicPerformanceItem, 0),
			Wrong:   make([]studentTopicPerformanceItem, 0),
		}
		for rows.Next() {
			var isCorrect bool
			var item studentTopicPerformanceItem
			if err := rows.Scan(&isCorrect, &item.SubjectTitle, &item.TopicTitle, &item.Count); err != nil {
				writeError(w, http.StatusInternalServerError, "decode topic performance")
				return
			}
			if isCorrect {
				out.Correct = append(out.Correct, item)
			} else {
				out.Wrong = append(out.Wrong, item)
			}
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate topic performance")
			return
		}
		writeJSON(w, http.StatusOK, out)
	})

	r.Put("/lessons/{lessonID}/complete", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		lessonID, err := uuid.Parse(chi.URLParam(req, "lessonID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid lesson id")
			return
		}
		var userID uuid.UUID
		if err := pool.QueryRow(req.Context(), "SELECT id FROM users WHERE firebase_uid=$1", user.UID).Scan(&userID); err != nil {
			writeError(w, http.StatusInternalServerError, "get user")
			return
		}
		var allowed bool
		if err := pool.QueryRow(req.Context(), `SELECT EXISTS(SELECT 1 FROM lessons l JOIN subjects s ON s.id=l.subject_id JOIN courses c ON c.id=s.course_id AND c.is_published=true JOIN user_modules um ON um.module_id=c.module_id WHERE l.id=$1 AND um.user_id=$2)`, lessonID, userID).Scan(&allowed); err != nil || !allowed {
			writeError(w, http.StatusNotFound, "lesson not accessible")
			return
		}
		_, err = pool.Exec(req.Context(), `INSERT INTO user_lesson_progress(user_id,lesson_id) VALUES($1,$2) ON CONFLICT(user_id,lesson_id) DO UPDATE SET updated_at=now()`, userID, lessonID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "complete lesson")
			return
		}
		writeJSON(w, http.StatusOK, map[string]bool{"completed": true})
	})
	// Undoes a PUT .../complete — marking a lesson done has no confirmation
	// step in the UI, so a stray click needs a way back.
	r.Delete("/lessons/{lessonID}/complete", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		lessonID, err := uuid.Parse(chi.URLParam(req, "lessonID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid lesson id")
			return
		}
		var userID uuid.UUID
		if err := pool.QueryRow(req.Context(), "SELECT id FROM users WHERE firebase_uid=$1", user.UID).Scan(&userID); err != nil {
			writeError(w, http.StatusInternalServerError, "get user")
			return
		}
		var allowed bool
		if err := pool.QueryRow(req.Context(), `SELECT EXISTS(SELECT 1 FROM lessons l JOIN subjects s ON s.id=l.subject_id JOIN courses c ON c.id=s.course_id AND c.is_published=true JOIN user_modules um ON um.module_id=c.module_id WHERE l.id=$1 AND um.user_id=$2)`, lessonID, userID).Scan(&allowed); err != nil || !allowed {
			writeError(w, http.StatusNotFound, "lesson not accessible")
			return
		}
		if _, err := pool.Exec(req.Context(), `DELETE FROM user_lesson_progress WHERE user_id=$1 AND lesson_id=$2`, userID, lessonID); err != nil {
			writeError(w, http.StatusInternalServerError, "uncomplete lesson")
			return
		}
		writeJSON(w, http.StatusOK, map[string]bool{"completed": false})
	})
	// Clears just this lesson's answered questions — narrower than
	// DELETE /progress/answers (which wipes the whole account) — so a
	// student can redo one lesson's questions from scratch without losing
	// everything else they've answered.
	r.Delete("/lessons/{lessonID}/answers", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		lessonID, err := uuid.Parse(chi.URLParam(req, "lessonID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid lesson id")
			return
		}
		var userID uuid.UUID
		if err := pool.QueryRow(req.Context(), "SELECT id FROM users WHERE firebase_uid=$1", user.UID).Scan(&userID); err != nil {
			writeError(w, http.StatusInternalServerError, "get user")
			return
		}
		var allowed bool
		if err := pool.QueryRow(req.Context(), `SELECT EXISTS(SELECT 1 FROM lessons l JOIN subjects s ON s.id=l.subject_id JOIN courses c ON c.id=s.course_id AND c.is_published=true JOIN user_modules um ON um.module_id=c.module_id WHERE l.id=$1 AND um.user_id=$2)`, lessonID, userID).Scan(&allowed); err != nil || !allowed {
			writeError(w, http.StatusNotFound, "lesson not accessible")
			return
		}
		commandTag, err := pool.Exec(req.Context(), `
			DELETE FROM user_question_attempts
			WHERE user_id = $1 AND question_id IN (
				SELECT question_id FROM lesson_questions WHERE lesson_id = $2
			)`, userID, lessonID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "reset lesson answers")
			return
		}
		writeJSON(w, http.StatusOK, map[string]int64{"attempts_deleted": commandTag.RowsAffected()})
	})
	r.Delete("/progress/answers", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}

		var attemptsDeleted, mockExamsDeleted int
		err := pool.QueryRow(req.Context(), `
			WITH student AS (
				SELECT id FROM users WHERE firebase_uid = $1
			),
			deleted_attempts AS (
				DELETE FROM user_question_attempts
				WHERE user_id IN (SELECT id FROM student)
				RETURNING 1
			),
			deleted_mock_exams AS (
				DELETE FROM mock_exams
				WHERE user_id IN (SELECT id FROM student)
				RETURNING 1
			)
			SELECT
				(SELECT COUNT(*) FROM deleted_attempts),
				(SELECT COUNT(*) FROM deleted_mock_exams)`,
			user.UID,
		).Scan(&attemptsDeleted, &mockExamsDeleted)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "reset saved answers")
			return
		}

		writeJSON(w, http.StatusOK, map[string]int{
			"attempts_deleted":   attemptsDeleted,
			"mock_exams_deleted": mockExamsDeleted,
		})
	})

	// Isolated reset: clears only simulado history (mock_exams and the
	// attempts recorded while taking one), leaving lesson-practice
	// attempts (user_question_attempts with mock_exam_id NULL) untouched.
	// Deleting the attempts explicitly, rather than relying on
	// mock_exams' ON DELETE CASCADE, matters here: user_question_attempts
	// references mock_exams with ON DELETE SET NULL, not CASCADE, so
	// deleting only mock_exams would strand those attempt rows with
	// mock_exam_id set to NULL — keeping the questions marked "seen" for
	// selectRandomQuestionIDs' avoidRepeats check instead of freeing them
	// back up for a fresh simulado.
	r.Delete("/progress/mock-exams", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}

		var attemptsDeleted, mockExamsDeleted int
		err := pool.QueryRow(req.Context(), `
			WITH student AS (
				SELECT id FROM users WHERE firebase_uid = $1
			),
			deleted_attempts AS (
				DELETE FROM user_question_attempts
				WHERE user_id IN (SELECT id FROM student) AND mock_exam_id IS NOT NULL
				RETURNING 1
			),
			deleted_mock_exams AS (
				DELETE FROM mock_exams
				WHERE user_id IN (SELECT id FROM student)
				RETURNING 1
			)
			SELECT
				(SELECT COUNT(*) FROM deleted_attempts),
				(SELECT COUNT(*) FROM deleted_mock_exams)`,
			user.UID,
		).Scan(&attemptsDeleted, &mockExamsDeleted)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "reset mock exams")
			return
		}

		writeJSON(w, http.StatusOK, map[string]int{
			"attempts_deleted":   attemptsDeleted,
			"mock_exams_deleted": mockExamsDeleted,
		})
	})

	r.Get("/preferences", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		var out studentPreferences
		err := pool.QueryRow(req.Context(), `SELECT COALESCE(up.theme,'system'),COALESCE(up.avatar_url,'') FROM users u LEFT JOIN user_preferences up ON up.user_id=u.id WHERE u.firebase_uid=$1`, user.UID).Scan(&out.Theme, &out.AvatarURL)
		if err == pgx.ErrNoRows {
			writeJSON(w, http.StatusOK, studentPreferences{Theme: "system"})
			return
		}
		if err != nil {
			writeError(w, http.StatusInternalServerError, "get preferences")
			return
		}
		writeJSON(w, http.StatusOK, out)
	})
	r.Put("/preferences", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		var input studentPreferences
		if err := decodeJSON(req, &input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}
		if input.Theme != "system" && input.Theme != "light" && input.Theme != "dark" {
			writeError(w, http.StatusBadRequest, "invalid theme")
			return
		}
		var userID uuid.UUID
		if err := pool.QueryRow(req.Context(), "SELECT id FROM users WHERE firebase_uid=$1", user.UID).Scan(&userID); err != nil {
			writeError(w, http.StatusInternalServerError, "get user")
			return
		}
		_, err := pool.Exec(req.Context(), `INSERT INTO user_preferences(user_id,theme,avatar_url,updated_at) VALUES($1,$2,$3,now()) ON CONFLICT(user_id) DO UPDATE SET theme=EXCLUDED.theme,avatar_url=EXCLUDED.avatar_url,updated_at=now()`, userID, input.Theme, input.AvatarURL)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "save preferences")
			return
		}
		writeJSON(w, http.StatusOK, input)
	})
	r.Get("/avatar", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		var data []byte
		var contentType string
		err := pool.QueryRow(req.Context(), `SELECT up.avatar_data,up.avatar_content_type FROM users u JOIN user_preferences up ON up.user_id=u.id WHERE u.firebase_uid=$1`, user.UID).Scan(&data, &contentType)
		if err == pgx.ErrNoRows {
			writeError(w, http.StatusNotFound, "avatar not found")
			return
		}
		if err != nil {
			writeError(w, http.StatusInternalServerError, "get avatar")
			return
		}
		w.Header().Set("Content-Type", contentType)
		w.Header().Set("Cache-Control", "private,max-age=300")
		_, _ = w.Write(data)
	})
	r.Put("/avatar", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		if err := req.ParseMultipartForm(2 * 1024 * 1024); err != nil {
			writeError(w, http.StatusBadRequest, "avatar must be <= 2MB")
			return
		}
		file, _, err := req.FormFile("avatar")
		if err != nil {
			writeError(w, http.StatusBadRequest, "avatar file required")
			return
		}
		defer file.Close()
		data, err := io.ReadAll(io.LimitReader(file, 2*1024*1024+1))
		if err != nil || len(data) > 2*1024*1024 {
			writeError(w, http.StatusBadRequest, "avatar must be <= 2MB")
			return
		}
		contentType := http.DetectContentType(data)
		if !strings.HasPrefix(contentType, "image/") || contentType == "image/svg+xml" {
			writeError(w, http.StatusBadRequest, "avatar must be a raster image")
			return
		}
		var userID uuid.UUID
		if err := pool.QueryRow(req.Context(), "SELECT id FROM users WHERE firebase_uid=$1", user.UID).Scan(&userID); err != nil {
			writeError(w, http.StatusInternalServerError, "get user")
			return
		}
		_, err = pool.Exec(req.Context(), `INSERT INTO user_preferences(user_id,theme,avatar_url,avatar_data,avatar_content_type,updated_at) VALUES($1,'system','',$2,$3,now()) ON CONFLICT(user_id) DO UPDATE SET avatar_data=EXCLUDED.avatar_data,avatar_content_type=EXCLUDED.avatar_content_type,updated_at=now()`, userID, data, contentType)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "save avatar")
			return
		}
		writeJSON(w, http.StatusOK, map[string]bool{"uploaded": true})
	})

	// The client flushes accumulated active-study seconds roughly every 30s,
	// only while the tab is visible and the student has interacted recently
	// (see components/study-time-tracker.tsx) — this just persists the
	// running total per calendar day, it doesn't decide what counts as
	// "studying".
	r.Post("/study-time/heartbeat", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		var input struct {
			Seconds int `json:"seconds"`
		}
		if err := json.NewDecoder(req.Body).Decode(&input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}
		// Clamped defensively against a buggy or malicious client claiming an
		// implausibly large chunk in one call — the client's own heartbeat
		// interval is 30s, so anything past double that is rejected outright
		// rather than silently truncated.
		if input.Seconds < 1 || input.Seconds > 60 {
			writeError(w, http.StatusBadRequest, "seconds must be between 1 and 60")
			return
		}
		var userID uuid.UUID
		if err := pool.QueryRow(req.Context(), "SELECT id FROM users WHERE firebase_uid=$1", user.UID).Scan(&userID); err != nil {
			writeError(w, http.StatusInternalServerError, "get user")
			return
		}
		if _, err := pool.Exec(req.Context(), `
			INSERT INTO user_study_time (user_id, study_date, seconds)
			VALUES ($1, CURRENT_DATE, $2)
			ON CONFLICT (user_id, study_date) DO UPDATE SET seconds = user_study_time.seconds + EXCLUDED.seconds, updated_at = now()
		`, userID, input.Seconds); err != nil {
			writeError(w, http.StatusInternalServerError, "record study time")
			return
		}
		writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
	})
	r.Get("/study-time", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		rows, err := pool.Query(req.Context(), `
			SELECT ust.study_date::text, ust.seconds
			FROM user_study_time ust
			JOIN users u ON u.id = ust.user_id
			WHERE u.firebase_uid = $1 AND ust.study_date >= CURRENT_DATE - INTERVAL '29 days'
			ORDER BY ust.study_date ASC`, user.UID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list study time")
			return
		}
		defer rows.Close()
		type studyTimeDay struct {
			Date    string `json:"date"`
			Seconds int    `json:"seconds"`
		}
		byDay := make([]studyTimeDay, 0)
		for rows.Next() {
			var d studyTimeDay
			if err := rows.Scan(&d.Date, &d.Seconds); err != nil {
				writeError(w, http.StatusInternalServerError, "decode study time")
				return
			}
			byDay = append(byDay, d)
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate study time")
			return
		}
		var total int
		if err := pool.QueryRow(req.Context(), `
			SELECT COALESCE(SUM(ust.seconds), 0)
			FROM user_study_time ust
			JOIN users u ON u.id = ust.user_id
			WHERE u.firebase_uid = $1`, user.UID).Scan(&total); err != nil {
			writeError(w, http.StatusInternalServerError, "sum study time")
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"total_seconds": total, "by_day": byDay})
	})
	return r
}
