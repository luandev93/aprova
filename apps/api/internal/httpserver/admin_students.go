package httpserver

import (
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type adminStudentSummary struct {
	ID                 uuid.UUID  `json:"id"`
	Email              string     `json:"email"`
	DisplayName        string     `json:"display_name"`
	CreatedAt          time.Time  `json:"created_at"`
	PaymentStatus      string     `json:"payment_status"`
	ModuleCount        int        `json:"module_count"`
	StudySecondsTotal  int        `json:"study_seconds_total"`
	StudySecondsToday  int        `json:"study_seconds_today"`
	StudySeconds7Days  int        `json:"study_seconds_7_days"`
	StudySeconds30Days int        `json:"study_seconds_30_days"`
	LastActivityAt     *time.Time `json:"last_activity_at"`
	IsOnline           bool       `json:"is_online"`
}

type adminStudentListResponse struct {
	Students []adminStudentSummary `json:"students"`
	Page     int                   `json:"page"`
	PageSize int                   `json:"page_size"`
	Total    int                   `json:"total"`
}

type adminStudentMetrics struct {
	StudySecondsTotal  int        `json:"study_seconds_total"`
	StudySecondsToday  int        `json:"study_seconds_today"`
	StudySeconds7Days  int        `json:"study_seconds_7_days"`
	StudySeconds30Days int        `json:"study_seconds_30_days"`
	CompletedLessons   int        `json:"completed_lessons"`
	AnsweredQuestions  int        `json:"answered_questions"`
	CorrectQuestions   int        `json:"correct_questions"`
	SubmittedExams     int        `json:"submitted_exams"`
	LastActivityAt     *time.Time `json:"last_activity_at"`
}

type adminStudentModule struct {
	ID                uuid.UUID `json:"id"`
	Name              string    `json:"name"`
	Slug              string    `json:"slug"`
	CourseCount       int       `json:"course_count"`
	TotalLessons      int       `json:"total_lessons"`
	CompletedLessons  int       `json:"completed_lessons"`
	TotalQuestions    int       `json:"total_questions"`
	AnsweredQuestions int       `json:"answered_questions"`
	CorrectQuestions  int       `json:"correct_questions"`
}

type adminStudyDay struct {
	Date    string `json:"date"`
	Seconds int    `json:"seconds"`
}

type adminStudentDetailResponse struct {
	Student adminStudentSummary  `json:"student"`
	Metrics adminStudentMetrics  `json:"metrics"`
	Modules []adminStudentModule `json:"modules"`
	ByDay   []adminStudyDay      `json:"by_day"`
}

func positiveInt(raw string, fallback, maximum int) int {
	n, err := strconv.Atoi(raw)
	if err != nil || n < 1 {
		return fallback
	}
	if n > maximum {
		return maximum
	}
	return n
}

func validPaymentStatus(status string) bool {
	switch status {
	case "pending", "partial", "paid", "test":
		return true
	default:
		return false
	}
}

func adminStudentsRouter(pool *pgxpool.Pool) chi.Router {
	r := chi.NewRouter()

	r.Put("/{userID}/payment-status", func(w http.ResponseWriter, req *http.Request) {
		userID, err := uuid.Parse(chi.URLParam(req, "userID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid user id")
			return
		}
		var input struct {
			PaymentStatus string `json:"payment_status"`
		}
		if err := decodeJSON(req, &input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}
		input.PaymentStatus = strings.TrimSpace(strings.ToLower(input.PaymentStatus))
		if !validPaymentStatus(input.PaymentStatus) {
			writeError(w, http.StatusBadRequest, "invalid payment status")
			return
		}

		var paymentStatus string
		err = pool.QueryRow(req.Context(), `
			UPDATE users
			SET payment_status = $2, updated_at = now()
			WHERE id = $1 AND role = 'student' AND LOWER(email) <> LOWER($3)
			RETURNING payment_status
		`, userID, input.PaymentStatus, adminAccountEmail()).Scan(&paymentStatus)
		if err != nil {
			if err == pgx.ErrNoRows {
				writeError(w, http.StatusNotFound, "student not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "update payment status")
			return
		}
		writeJSON(w, http.StatusOK, map[string]string{"payment_status": paymentStatus})
	})

	r.Get("/", func(w http.ResponseWriter, req *http.Request) {
		page := positiveInt(req.URL.Query().Get("page"), 1, 1000000)
		pageSize := positiveInt(req.URL.Query().Get("page_size"), 20, 100)
		query := strings.TrimSpace(req.URL.Query().Get("q"))

		rows, err := pool.Query(req.Context(), `
			WITH study AS (
				SELECT user_id,
					COALESCE(SUM(seconds), 0)::int AS total,
					COALESCE(SUM(seconds) FILTER (WHERE study_date = CURRENT_DATE), 0)::int AS today,
					COALESCE(SUM(seconds) FILTER (WHERE study_date >= CURRENT_DATE - 6), 0)::int AS seven_days,
					COALESCE(SUM(seconds) FILTER (WHERE study_date >= CURRENT_DATE - 29), 0)::int AS thirty_days,
					MAX(updated_at) AS last_study
				FROM user_study_time GROUP BY user_id
			), activity AS (
				SELECT u.id AS user_id, MAX(a.happened_at) AS last_activity
				FROM users u
				LEFT JOIN LATERAL (
					SELECT MAX(updated_at) AS happened_at FROM user_lesson_progress WHERE user_id = u.id
					UNION ALL
					SELECT MAX(answered_at) FROM user_question_attempts WHERE user_id = u.id
					UNION ALL
					SELECT MAX(updated_at) FROM user_study_time WHERE user_id = u.id
				) a ON true
				GROUP BY u.id
			), filtered AS (
				SELECT u.id, u.email, u.display_name, u.created_at, COALESCE(u.payment_status, 'pending') AS payment_status,
					(SELECT COUNT(*)::int FROM user_modules um WHERE um.user_id = u.id) AS module_count,
					COALESCE(s.total, 0) AS study_total,
					COALESCE(s.today, 0) AS study_today,
					COALESCE(s.seven_days, 0) AS study_seven_days,
					COALESCE(s.thirty_days, 0) AS study_thirty_days,
					a.last_activity,
					COALESCE(s.last_study >= now() - INTERVAL '90 seconds', false) AS is_online
				FROM users u
				LEFT JOIN study s ON s.user_id = u.id
				LEFT JOIN activity a ON a.user_id = u.id
				WHERE u.role = 'student'
					AND u.is_active
					AND LOWER(u.email) <> LOWER($4)
					AND ($1 = '' OR u.email ILIKE '%' || $1 || '%' OR u.display_name ILIKE '%' || $1 || '%')
			)
			SELECT id, email, display_name, created_at, payment_status, module_count,
				study_total, study_today, study_seven_days, study_thirty_days,
				last_activity, is_online, COUNT(*) OVER()::int
			FROM filtered
			ORDER BY last_activity DESC NULLS LAST, LOWER(email) ASC
			LIMIT $2 OFFSET $3`, query, pageSize, (page-1)*pageSize, adminAccountEmail())
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list students")
			return
		}
		defer rows.Close()

		out := adminStudentListResponse{Students: make([]adminStudentSummary, 0), Page: page, PageSize: pageSize}
		for rows.Next() {
			var student adminStudentSummary
			if err := rows.Scan(&student.ID, &student.Email, &student.DisplayName, &student.CreatedAt, &student.PaymentStatus,
				&student.ModuleCount, &student.StudySecondsTotal, &student.StudySecondsToday,
				&student.StudySeconds7Days, &student.StudySeconds30Days, &student.LastActivityAt, &student.IsOnline, &out.Total); err != nil {
				writeError(w, http.StatusInternalServerError, "decode students")
				return
			}
			out.Students = append(out.Students, student)
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate students")
			return
		}
		writeJSON(w, http.StatusOK, out)
	})

	r.Get("/{userID}", func(w http.ResponseWriter, req *http.Request) {
		userID, err := uuid.Parse(chi.URLParam(req, "userID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid user id")
			return
		}
		days := positiveInt(req.URL.Query().Get("days"), 30, 365)

		out := adminStudentDetailResponse{Modules: make([]adminStudentModule, 0), ByDay: make([]adminStudyDay, 0)}
		err = pool.QueryRow(req.Context(), `
			SELECT u.id, u.email, u.display_name, u.created_at, COALESCE(u.payment_status, 'pending') AS payment_status,
				(SELECT COUNT(*)::int FROM user_modules um WHERE um.user_id = u.id),
				COALESCE((SELECT MAX(updated_at) >= now() - INTERVAL '90 seconds' FROM user_study_time WHERE user_id = u.id), false)
			FROM users u WHERE u.id = $1 AND u.role = 'student' AND u.is_active AND LOWER(u.email) <> LOWER($2)`, userID, adminAccountEmail()).Scan(
			&out.Student.ID, &out.Student.Email, &out.Student.DisplayName, &out.Student.CreatedAt, &out.Student.PaymentStatus, &out.Student.ModuleCount, &out.Student.IsOnline)
		if err != nil {
			if err == pgx.ErrNoRows {
				writeError(w, http.StatusNotFound, "student not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "get student")
			return
		}

		err = pool.QueryRow(req.Context(), `
			WITH latest_answers AS (
				SELECT DISTINCT ON (question_id) question_id, is_correct
				FROM user_question_attempts WHERE user_id = $1
				ORDER BY question_id, answered_at DESC, id DESC
			), activity AS (
				SELECT MAX(happened_at) AS last_activity FROM (
					SELECT MAX(updated_at) AS happened_at FROM user_lesson_progress WHERE user_id = $1
					UNION ALL SELECT MAX(answered_at) FROM user_question_attempts WHERE user_id = $1
					UNION ALL SELECT MAX(updated_at) FROM user_study_time WHERE user_id = $1
				) events
			)
			SELECT
				COALESCE((SELECT SUM(seconds) FROM user_study_time WHERE user_id = $1), 0)::int,
				COALESCE((SELECT SUM(seconds) FROM user_study_time WHERE user_id = $1 AND study_date = CURRENT_DATE), 0)::int,
				COALESCE((SELECT SUM(seconds) FROM user_study_time WHERE user_id = $1 AND study_date >= CURRENT_DATE - 6), 0)::int,
				COALESCE((SELECT SUM(seconds) FROM user_study_time WHERE user_id = $1 AND study_date >= CURRENT_DATE - 29), 0)::int,
				(SELECT COUNT(*)::int FROM user_lesson_progress WHERE user_id = $1),
				(SELECT COUNT(*)::int FROM latest_answers),
				(SELECT COUNT(*)::int FROM latest_answers WHERE is_correct),
				(SELECT COUNT(*)::int FROM mock_exams WHERE user_id = $1 AND submitted_at IS NOT NULL),
				(SELECT last_activity FROM activity)`, userID).Scan(
			&out.Metrics.StudySecondsTotal, &out.Metrics.StudySecondsToday,
			&out.Metrics.StudySeconds7Days, &out.Metrics.StudySeconds30Days,
			&out.Metrics.CompletedLessons, &out.Metrics.AnsweredQuestions,
			&out.Metrics.CorrectQuestions, &out.Metrics.SubmittedExams, &out.Metrics.LastActivityAt)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "get student metrics")
			return
		}
		out.Student.StudySecondsTotal = out.Metrics.StudySecondsTotal
		out.Student.StudySecondsToday = out.Metrics.StudySecondsToday
		out.Student.StudySeconds7Days = out.Metrics.StudySeconds7Days
		out.Student.StudySeconds30Days = out.Metrics.StudySeconds30Days
		out.Student.LastActivityAt = out.Metrics.LastActivityAt

		moduleRows, err := pool.Query(req.Context(), `
			SELECT m.id, m.name, m.slug,
				(SELECT COUNT(*)::int FROM courses c WHERE c.module_id = m.id AND c.is_published),
				(SELECT COUNT(*)::int FROM lessons l JOIN subjects s ON s.id = l.subject_id JOIN courses c ON c.id = s.course_id WHERE c.module_id = m.id AND c.is_published),
				(SELECT COUNT(*)::int FROM user_lesson_progress ulp JOIN lessons l ON l.id = ulp.lesson_id JOIN subjects s ON s.id = l.subject_id JOIN courses c ON c.id = s.course_id WHERE ulp.user_id = $1 AND c.module_id = m.id AND c.is_published),
				(SELECT COUNT(*)::int FROM questions q JOIN subjects s ON s.id = q.subject_id JOIN courses c ON c.id = s.course_id WHERE c.module_id = m.id AND c.is_published AND q.is_active),
				(SELECT COUNT(DISTINCT uqa.question_id)::int FROM user_question_attempts uqa JOIN questions q ON q.id = uqa.question_id JOIN subjects s ON s.id = q.subject_id JOIN courses c ON c.id = s.course_id WHERE uqa.user_id = $1 AND c.module_id = m.id AND c.is_published AND q.is_active),
				(SELECT COUNT(*)::int FROM (SELECT DISTINCT ON (uqa.question_id) uqa.is_correct FROM user_question_attempts uqa JOIN questions q ON q.id = uqa.question_id JOIN subjects s ON s.id = q.subject_id JOIN courses c ON c.id = s.course_id WHERE uqa.user_id = $1 AND c.module_id = m.id AND c.is_published AND q.is_active ORDER BY uqa.question_id, uqa.answered_at DESC, uqa.id DESC) latest WHERE latest.is_correct)
			FROM user_modules um JOIN modules m ON m.id = um.module_id
			WHERE um.user_id = $1
			ORDER BY m.name ASC`, userID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list student modules")
			return
		}
		for moduleRows.Next() {
			var module adminStudentModule
			if err := moduleRows.Scan(&module.ID, &module.Name, &module.Slug, &module.CourseCount,
				&module.TotalLessons, &module.CompletedLessons, &module.TotalQuestions,
				&module.AnsweredQuestions, &module.CorrectQuestions); err != nil {
				moduleRows.Close()
				writeError(w, http.StatusInternalServerError, "decode student modules")
				return
			}
			out.Modules = append(out.Modules, module)
		}
		if err := moduleRows.Err(); err != nil {
			moduleRows.Close()
			writeError(w, http.StatusInternalServerError, "iterate student modules")
			return
		}
		moduleRows.Close()

		dayRows, err := pool.Query(req.Context(), `
			SELECT study_date::text, seconds FROM user_study_time
			WHERE user_id = $1 AND study_date >= CURRENT_DATE - ($2::int - 1)
			ORDER BY study_date ASC`, userID, days)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list student study time")
			return
		}
		for dayRows.Next() {
			var day adminStudyDay
			if err := dayRows.Scan(&day.Date, &day.Seconds); err != nil {
				dayRows.Close()
				writeError(w, http.StatusInternalServerError, "decode student study time")
				return
			}
			out.ByDay = append(out.ByDay, day)
		}
		if err := dayRows.Err(); err != nil {
			dayRows.Close()
			writeError(w, http.StatusInternalServerError, "iterate student study time")
			return
		}
		dayRows.Close()

		writeJSON(w, http.StatusOK, out)
	})

	return r
}
