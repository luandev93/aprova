package httpserver

import (
	"context"
	"math/rand"
	"net/http"
	"sort"
	"strconv"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

const (
	mockExamModeComplete = "complete"
	mockExamModeSubject  = "subject"
	mockExamModeWrong    = "wrong"

	mockExamFeedbackImmediate   = "immediate"
	mockExamFeedbackTraditional = "traditional"

	mockExamMaxQuestions = 200
)

var mockExamDifficulties = map[string]bool{"FACIL": true, "MEDIO": true, "DIFICIL": true}

type mockExamQuestionOut struct {
	ID        uuid.UUID             `json:"id"`
	SubjectID uuid.UUID             `json:"subject_id"`
	Statement string                `json:"statement"`
	Options   []studyQuestionOption `json:"options"`
	Source    *studyQuestionSource  `json:"source"`
}

type mockExamAnswerOut struct {
	QuestionID            uuid.UUID `json:"question_id"`
	SelectedPosition      int32     `json:"selected_position"`
	Correct               *bool     `json:"correct,omitempty"`
	CorrectOptionPosition *int32    `json:"correct_option_position,omitempty"`
	Explanation           *string   `json:"explanation,omitempty"`
}

type mockExamSubjectResult struct {
	SubjectID    uuid.UUID `json:"subject_id"`
	SubjectTitle string    `json:"subject_title"`
	Total        int       `json:"total"`
	Correct      int       `json:"correct"`
	Wrong        int       `json:"wrong"`
}

type mockExamResult struct {
	Total      int                     `json:"total"`
	Correct    int                     `json:"correct"`
	Wrong      int                     `json:"wrong"`
	Unanswered int                     `json:"unanswered"`
	BySubject  []mockExamSubjectResult `json:"by_subject"`
}

type mockExamOut struct {
	ID              uuid.UUID             `json:"id"`
	CourseID        uuid.UUID             `json:"course_id"`
	Mode            string                `json:"mode"`
	FeedbackMode    string                `json:"feedback_mode"`
	QuestionCount   int                   `json:"question_count"`
	DurationMinutes *int32                `json:"duration_minutes"`
	SubmittedAt     *string               `json:"submitted_at"`
	Questions       []mockExamQuestionOut `json:"questions"`
	Answers         []mockExamAnswerOut   `json:"answers"`
	Result          *mockExamResult       `json:"result"`
}

type mockExamListItem struct {
	ID            uuid.UUID `json:"id"`
	CourseID      uuid.UUID `json:"course_id"`
	CourseTitle   string    `json:"course_title"`
	Mode          string    `json:"mode"`
	FeedbackMode  string    `json:"feedback_mode"`
	QuestionCount int       `json:"question_count"`
	AnsweredCount int       `json:"answered_count"`
	CorrectCount  int       `json:"correct_count"`
	CreatedAt     string    `json:"created_at"`
	SubmittedAt   *string   `json:"submitted_at"`
}

// mockExamsRouter is mounted at /api/student/mock-exams. It generates,
// serves, grades and finalizes simulados: "complete" honors each subject's
// official edital weight (subjects.exam_weight_percent), "subject" draws
// only from one subject, "wrong" reuses questions the student previously
// missed. Grading is always server-side, same discipline as course_study.go.
func mockExamsRouter(pool *pgxpool.Pool) chi.Router {
	r := chi.NewRouter()

	r.Post("/", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}

		var input struct {
			CourseID        string  `json:"course_id"`
			Mode            string  `json:"mode"`
			FeedbackMode    string  `json:"feedback_mode"`
			SubjectID       *string `json:"subject_id"`
			Difficulty      *string `json:"difficulty"`
			Quantity        int     `json:"quantity"`
			DurationMinutes *int32  `json:"duration_minutes"`
			// RepeatAnswered opts into drawing questions the student already
			// answered before (in this course). Defaults to false: a fresh
			// simulado avoids repeats where the subject has enough unseen
			// questions, falling back to repeats only to fill the quota.
			RepeatAnswered bool `json:"repeat_answered"`
		}
		if err := decodeJSON(req, &input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}

		courseID, err := uuid.Parse(input.CourseID)
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid course id")
			return
		}
		if input.Mode != mockExamModeComplete && input.Mode != mockExamModeSubject && input.Mode != mockExamModeWrong {
			writeError(w, http.StatusBadRequest, "mode must be complete, subject or wrong")
			return
		}
		if input.FeedbackMode == "" {
			input.FeedbackMode = mockExamFeedbackImmediate
		}
		if input.FeedbackMode != mockExamFeedbackImmediate && input.FeedbackMode != mockExamFeedbackTraditional {
			writeError(w, http.StatusBadRequest, "feedback_mode must be immediate or traditional")
			return
		}
		if input.Quantity < 1 || input.Quantity > mockExamMaxQuestions {
			writeError(w, http.StatusBadRequest, "quantity out of range")
			return
		}
		if input.Difficulty != nil && *input.Difficulty != "" && !mockExamDifficulties[*input.Difficulty] {
			writeError(w, http.StatusBadRequest, "invalid difficulty")
			return
		}
		difficulty := input.Difficulty
		if difficulty != nil && *difficulty == "" {
			difficulty = nil
		}

		var subjectFilter *uuid.UUID
		if input.SubjectID != nil && *input.SubjectID != "" {
			id, err := uuid.Parse(*input.SubjectID)
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid subject id")
				return
			}
			subjectFilter = &id
		}
		if input.Mode == mockExamModeSubject && subjectFilter == nil {
			writeError(w, http.StatusBadRequest, "subject_id is required for mode=subject")
			return
		}

		var userID uuid.UUID
		if err := pool.QueryRow(req.Context(), "SELECT id FROM users WHERE firebase_uid = $1", user.UID).Scan(&userID); err != nil {
			writeError(w, http.StatusInternalServerError, "get user")
			return
		}

		// Course must be published and covered by a module the student has
		// access to — same entitlement check as everywhere else in the
		// student-facing API.
		var courseOK bool
		if err := pool.QueryRow(req.Context(), `
			SELECT EXISTS(
				SELECT 1 FROM courses c
				JOIN modules m ON m.id = c.module_id AND m.is_active = true
				JOIN user_modules um ON um.module_id = m.id
				WHERE c.id = $1 AND c.is_published = true AND um.user_id = $2
			)`, courseID, userID).Scan(&courseOK); err != nil || !courseOK {
			writeError(w, http.StatusNotFound, "course not found")
			return
		}

		if subjectFilter != nil {
			var subjectOK bool
			if err := pool.QueryRow(req.Context(),
				`SELECT EXISTS(SELECT 1 FROM subjects WHERE id = $1 AND course_id = $2)`,
				*subjectFilter, courseID).Scan(&subjectOK); err != nil || !subjectOK {
				writeError(w, http.StatusBadRequest, "subject does not belong to this course")
				return
			}
		}

		type selected struct {
			questionID uuid.UUID
			subjectID  uuid.UUID
		}
		var picks []selected

		switch input.Mode {
		case mockExamModeComplete:
			rows, err := pool.Query(req.Context(),
				`SELECT id, exam_weight_percent FROM subjects WHERE course_id = $1 ORDER BY position ASC, created_at ASC`,
				courseID)
			if err != nil {
				writeError(w, http.StatusInternalServerError, "list subjects")
				return
			}
			var weights []subjectWeight
			for rows.Next() {
				var sw subjectWeight
				if err := rows.Scan(&sw.SubjectID, &sw.Percent); err != nil {
					rows.Close()
					writeError(w, http.StatusInternalServerError, "decode subjects")
					return
				}
				weights = append(weights, sw)
			}
			rows.Close()
			if len(weights) == 0 {
				writeError(w, http.StatusBadRequest, "course has no subjects")
				return
			}

			targets := distributeQuestionCounts(weights, input.Quantity)
			for _, sw := range weights {
				target := targets[sw.SubjectID]
				if target == 0 {
					continue
				}
				ids, err := selectRandomQuestionIDs(req.Context(), pool, sw.SubjectID, difficulty, target, userID, !input.RepeatAnswered, true)
				if err != nil {
					writeError(w, http.StatusInternalServerError, "select questions")
					return
				}
				for _, id := range ids {
					picks = append(picks, selected{questionID: id, subjectID: sw.SubjectID})
				}
			}

		case mockExamModeSubject:
			ids, err := selectRandomQuestionIDs(req.Context(), pool, *subjectFilter, difficulty, input.Quantity, userID, !input.RepeatAnswered, false)
			if err != nil {
				writeError(w, http.StatusInternalServerError, "select questions")
				return
			}
			for _, id := range ids {
				picks = append(picks, selected{questionID: id, subjectID: *subjectFilter})
			}

		case mockExamModeWrong:
			query := `
				SELECT q.id, q.subject_id
				FROM questions q
				JOIN subjects s ON s.id = q.subject_id AND s.course_id = $1
				JOIN LATERAL (
					SELECT is_correct FROM user_question_attempts
					WHERE user_id = $2 AND question_id = q.id
					ORDER BY answered_at DESC LIMIT 1
				) latest ON true
				WHERE q.is_active = true AND latest.is_correct = false`
			args := []any{courseID, userID}
			if subjectFilter != nil {
				args = append(args, *subjectFilter)
				query += ` AND s.id = $` + strconv.Itoa(len(args))
			}
			if difficulty != nil {
				args = append(args, *difficulty)
				query += ` AND q.difficulty = $` + strconv.Itoa(len(args))
			}
			args = append(args, input.Quantity)
			query += ` ORDER BY random() LIMIT $` + strconv.Itoa(len(args))

			rows, err := pool.Query(req.Context(), query, args...)
			if err != nil {
				writeError(w, http.StatusInternalServerError, "select wrong questions")
				return
			}
			for rows.Next() {
				var s selected
				if err := rows.Scan(&s.questionID, &s.subjectID); err != nil {
					rows.Close()
					writeError(w, http.StatusInternalServerError, "decode wrong questions")
					return
				}
				picks = append(picks, s)
			}
			rows.Close()
		}

		if len(picks) == 0 {
			writeError(w, http.StatusBadRequest, "no questions available for the requested filters")
			return
		}

		rand.Shuffle(len(picks), func(i, j int) { picks[i], picks[j] = picks[j], picks[i] })

		tx, err := pool.Begin(req.Context())
		if err != nil {
			writeError(w, http.StatusInternalServerError, "start transaction")
			return
		}
		defer tx.Rollback(req.Context())

		var examID uuid.UUID
		if err := tx.QueryRow(req.Context(), `
			INSERT INTO mock_exams (user_id, course_id, mode, feedback_mode, subject_id, difficulty, question_count, duration_minutes)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
			userID, courseID, input.Mode, input.FeedbackMode, subjectFilter, difficulty, len(picks), input.DurationMinutes,
		).Scan(&examID); err != nil {
			writeError(w, http.StatusInternalServerError, "create mock exam")
			return
		}

		for i, p := range picks {
			if _, err := tx.Exec(req.Context(), `
				INSERT INTO mock_exam_questions (mock_exam_id, question_id, subject_id, position)
				VALUES ($1, $2, $3, $4)`,
				examID, p.questionID, p.subjectID, i+1,
			); err != nil {
				writeError(w, http.StatusInternalServerError, "save mock exam questions")
				return
			}
		}

		if err := tx.Commit(req.Context()); err != nil {
			writeError(w, http.StatusInternalServerError, "commit mock exam")
			return
		}

		out, err := loadMockExam(req.Context(), pool, examID, userID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "load mock exam")
			return
		}
		writeJSON(w, http.StatusCreated, out)
	})

	// GET / lists the student's own simulados, most recent first, so the
	// /simulados page can offer "continuar" on an unfinished one (submitted_at
	// is nil, answered_count < question_count) instead of it being lost the
	// moment the student closes the tab without submitting.
	r.Get("/", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		var userID uuid.UUID
		if err := pool.QueryRow(req.Context(), "SELECT id FROM users WHERE firebase_uid = $1", user.UID).Scan(&userID); err != nil {
			writeError(w, http.StatusUnauthorized, "unknown user")
			return
		}
		rows, err := pool.Query(req.Context(), `
			SELECT me.id, me.course_id, c.title, me.mode, me.feedback_mode, me.question_count, me.created_at::text, me.submitted_at::text,
				(SELECT COUNT(DISTINCT question_id) FROM user_question_attempts WHERE mock_exam_id = me.id) AS answered_count,
				CASE
					WHEN me.feedback_mode = 'traditional' AND me.submitted_at IS NULL THEN 0
					ELSE (SELECT COUNT(*) FROM (
						SELECT DISTINCT ON (question_id) is_correct FROM user_question_attempts
						WHERE mock_exam_id = me.id ORDER BY question_id, answered_at DESC
					) latest WHERE latest.is_correct)
				END AS correct_count
			FROM mock_exams me
			JOIN courses c ON c.id = me.course_id
			WHERE me.user_id = $1
			ORDER BY me.created_at DESC
			LIMIT 30`, userID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list mock exams")
			return
		}
		defer rows.Close()
		items := []mockExamListItem{}
		for rows.Next() {
			var item mockExamListItem
			var submittedAt *string
			if err := rows.Scan(&item.ID, &item.CourseID, &item.CourseTitle, &item.Mode, &item.FeedbackMode, &item.QuestionCount, &item.CreatedAt, &submittedAt, &item.AnsweredCount, &item.CorrectCount); err != nil {
				writeError(w, http.StatusInternalServerError, "scan mock exam")
				return
			}
			item.SubmittedAt = submittedAt
			items = append(items, item)
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "list mock exams")
			return
		}
		writeJSON(w, http.StatusOK, items)
	})

	r.Route("/{examID}", func(r chi.Router) {
		r.Get("/", func(w http.ResponseWriter, req *http.Request) {
			user, ok := auth.UserFromContext(req.Context())
			if !ok {
				writeError(w, http.StatusUnauthorized, "unauthenticated")
				return
			}
			examID, userID, err := resolveMockExamOwner(req, pool, user.UID)
			if err != nil {
				writeError(w, http.StatusNotFound, "mock exam not found")
				return
			}
			out, err := loadMockExam(req.Context(), pool, examID, userID)
			if err != nil {
				writeError(w, http.StatusInternalServerError, "load mock exam")
				return
			}
			writeJSON(w, http.StatusOK, out)
		})

		r.Post("/questions/{questionID}/answer", func(w http.ResponseWriter, req *http.Request) {
			user, ok := auth.UserFromContext(req.Context())
			if !ok {
				writeError(w, http.StatusUnauthorized, "unauthenticated")
				return
			}
			examID, userID, err := resolveMockExamOwner(req, pool, user.UID)
			if err != nil {
				writeError(w, http.StatusNotFound, "mock exam not found")
				return
			}
			questionID, err := uuid.Parse(chi.URLParam(req, "questionID"))
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid question id")
				return
			}

			var submitted bool
			var feedbackMode string
			if err := pool.QueryRow(req.Context(), `SELECT submitted_at IS NOT NULL, feedback_mode FROM mock_exams WHERE id = $1`, examID).Scan(&submitted, &feedbackMode); err != nil {
				writeError(w, http.StatusInternalServerError, "get mock exam")
				return
			}
			if submitted {
				writeError(w, http.StatusConflict, "mock exam already submitted")
				return
			}

			var belongs bool
			if err := pool.QueryRow(req.Context(),
				`SELECT EXISTS(SELECT 1 FROM mock_exam_questions WHERE mock_exam_id = $1 AND question_id = $2)`,
				examID, questionID).Scan(&belongs); err != nil || !belongs {
				writeError(w, http.StatusNotFound, "question not in this mock exam")
				return
			}

			var input studyAnswerInput
			if err := decodeJSON(req, &input); err != nil {
				writeError(w, http.StatusBadRequest, "invalid body")
				return
			}
			if input.OptionPosition < 1 || input.OptionPosition > 5 {
				writeError(w, http.StatusBadRequest, "option_position must be between 1 and 5")
				return
			}

			var correctPosition int32
			var explanation string
			if err := pool.QueryRow(req.Context(), `
				SELECT qo.position, q.explanation
				FROM questions q
				JOIN question_options qo ON qo.question_id = q.id AND qo.is_correct = true
				WHERE q.id = $1 LIMIT 1`, questionID,
			).Scan(&correctPosition, &explanation); err != nil {
				writeError(w, http.StatusInternalServerError, "check answer")
				return
			}

			correct := input.OptionPosition == correctPosition
			if _, err := pool.Exec(req.Context(), `
				INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct, mock_exam_id)
				VALUES ($1, $2, $3, $4, $5)`,
				userID, questionID, input.OptionPosition, correct, examID,
			); err != nil {
				writeError(w, http.StatusInternalServerError, "record answer")
				return
			}

			if feedbackMode == mockExamFeedbackTraditional {
				writeJSON(w, http.StatusOK, map[string]any{
					"selected_position": input.OptionPosition,
					"deferred":          true,
				})
				return
			}

			writeJSON(w, http.StatusOK, studyAnswerResponse{
				Correct: correct, SelectedPosition: input.OptionPosition,
				CorrectOptionPosition: correctPosition, Explanation: explanation,
			})
		})

		r.Post("/submit", func(w http.ResponseWriter, req *http.Request) {
			user, ok := auth.UserFromContext(req.Context())
			if !ok {
				writeError(w, http.StatusUnauthorized, "unauthenticated")
				return
			}
			examID, _, err := resolveMockExamOwner(req, pool, user.UID)
			if err != nil {
				writeError(w, http.StatusNotFound, "mock exam not found")
				return
			}

			tag, err := pool.Exec(req.Context(),
				`UPDATE mock_exams SET submitted_at = now() WHERE id = $1 AND submitted_at IS NULL`, examID)
			if err != nil {
				writeError(w, http.StatusInternalServerError, "submit mock exam")
				return
			}
			if tag.RowsAffected() == 0 {
				writeError(w, http.StatusConflict, "mock exam already submitted")
				return
			}

			result, err := computeMockExamResult(req.Context(), pool, examID)
			if err != nil {
				writeError(w, http.StatusInternalServerError, "compute result")
				return
			}
			writeJSON(w, http.StatusOK, result)
		})
	})

	return r
}

type subjectWeight struct {
	SubjectID uuid.UUID
	Percent   *float64
}

// distributeQuestionCounts turns each subject's official edital weight into
// a question count that sums exactly to quantity (largest-remainder
// method). Subjects without a weight set yet share the percentage points
// left over by the ones that do, equally, so a course can generate a
// working (if not perfectly weighted) "simulado completo" before every
// subject's weight has been curated.
func distributeQuestionCounts(subjects []subjectWeight, quantity int) map[uuid.UUID]int {
	var knownPercent float64
	var unset []int
	effective := make([]float64, len(subjects))
	for i, s := range subjects {
		if s.Percent != nil {
			knownPercent += *s.Percent
			effective[i] = *s.Percent
		} else {
			unset = append(unset, i)
		}
	}
	if len(unset) > 0 {
		remaining := 100 - knownPercent
		if remaining < 0 {
			remaining = 0
		}
		share := remaining / float64(len(unset))
		for _, i := range unset {
			effective[i] = share
		}
	}

	var sumEffective float64
	for _, e := range effective {
		sumEffective += e
	}
	if sumEffective <= 0 {
		for i := range effective {
			effective[i] = 1
		}
		sumEffective = float64(len(effective))
	}

	type target struct {
		index     int
		floor     int
		remainder float64
	}
	targets := make([]target, len(subjects))
	assigned := 0
	for i, e := range effective {
		raw := e / sumEffective * float64(quantity)
		floor := int(raw)
		targets[i] = target{index: i, floor: floor, remainder: raw - float64(floor)}
		assigned += floor
	}
	leftover := quantity - assigned
	sort.SliceStable(targets, func(i, j int) bool { return targets[i].remainder > targets[j].remainder })

	out := make(map[uuid.UUID]int, len(subjects))
	for i, t := range targets {
		count := t.floor
		if i < leftover {
			count++
		}
		out[subjects[t.index].SubjectID] = count
	}
	return out
}

// selectRandomQuestionIDs draws up to limit random questions from a subject's
// bank. When avoidRepeats is set it first excludes questions the student has
// already attempted; if that leaves fewer than limit (the subject doesn't
// have enough unseen questions), it tops up with previously-answered ones
// rather than generating a short/empty simulado — repeats become a graceful
// fallback, not the default behavior. When officialOnly is set, questions
// whose every linked curriculum_topics row is COMPLEMENTAR are excluded —
// used for the weighted "complete" simulado so extra reusable content (not
// expressed in the edital's own topic matrix) never occupies a subject's
// official question quota. Untagged questions (no topic link at all) are
// kept either way, so courses without topic tagging are unaffected.
func selectRandomQuestionIDs(ctx context.Context, pool *pgxpool.Pool, subjectID uuid.UUID, difficulty *string, limit int, userID uuid.UUID, avoidRepeats bool, officialOnly bool) ([]uuid.UUID, error) {
	if limit <= 0 {
		return nil, nil
	}

	pick := func(excludeAnswered bool, need int, exclude []uuid.UUID) ([]uuid.UUID, error) {
		if need <= 0 {
			return nil, nil
		}
		query := `SELECT id FROM questions WHERE subject_id = $1 AND is_active = true`
		args := []any{subjectID}
		if officialOnly {
			query += ` AND (
				NOT EXISTS (SELECT 1 FROM question_topics qt WHERE qt.question_id = questions.id)
				OR EXISTS (
					SELECT 1 FROM question_topics qt
					JOIN curriculum_topics ct ON ct.id = qt.topic_id
					WHERE qt.question_id = questions.id AND ct.priority = 'OFICIAL'
				)
			)`
		}
		if difficulty != nil {
			args = append(args, *difficulty)
			query += ` AND difficulty = $` + strconv.Itoa(len(args))
		}
		if excludeAnswered {
			args = append(args, userID)
			query += ` AND id NOT IN (SELECT question_id FROM user_question_attempts WHERE user_id = $` + strconv.Itoa(len(args)) + `)`
		}
		if len(exclude) > 0 {
			args = append(args, exclude)
			query += ` AND id != ALL($` + strconv.Itoa(len(args)) + `)`
		}
		args = append(args, need)
		query += ` ORDER BY random() LIMIT $` + strconv.Itoa(len(args))

		rows, err := pool.Query(ctx, query, args...)
		if err != nil {
			return nil, err
		}
		defer rows.Close()
		var ids []uuid.UUID
		for rows.Next() {
			var id uuid.UUID
			if err := rows.Scan(&id); err != nil {
				return nil, err
			}
			ids = append(ids, id)
		}
		return ids, rows.Err()
	}

	if !avoidRepeats {
		return pick(false, limit, nil)
	}

	ids, err := pick(true, limit, nil)
	if err != nil {
		return nil, err
	}
	if len(ids) >= limit {
		return ids, nil
	}
	topUp, err := pick(false, limit-len(ids), ids)
	if err != nil {
		return nil, err
	}
	return append(ids, topUp...), nil
}

// resolveMockExamOwner parses {examID} from the request, resolves the
// caller's internal user id, and confirms the exam belongs to them —
// students can only ever see or act on their own mock exams.
func resolveMockExamOwner(req *http.Request, pool *pgxpool.Pool, firebaseUID string) (examID, userID uuid.UUID, err error) {
	examID, err = uuid.Parse(chi.URLParam(req, "examID"))
	if err != nil {
		return uuid.UUID{}, uuid.UUID{}, err
	}
	if err := pool.QueryRow(req.Context(), "SELECT id FROM users WHERE firebase_uid = $1", firebaseUID).Scan(&userID); err != nil {
		return uuid.UUID{}, uuid.UUID{}, err
	}
	var owned bool
	if err := pool.QueryRow(req.Context(), `SELECT EXISTS(SELECT 1 FROM mock_exams WHERE id = $1 AND user_id = $2)`, examID, userID).Scan(&owned); err != nil {
		return uuid.UUID{}, uuid.UUID{}, err
	}
	if !owned {
		return uuid.UUID{}, uuid.UUID{}, pgx.ErrNoRows
	}
	return examID, userID, nil
}

func loadMockExam(ctx context.Context, pool *pgxpool.Pool, examID, userID uuid.UUID) (mockExamOut, error) {
	var out mockExamOut
	var submittedAt *string
	if err := pool.QueryRow(ctx, `
		SELECT id, course_id, mode, feedback_mode, question_count, duration_minutes, submitted_at::text
		FROM mock_exams WHERE id = $1`, examID,
	).Scan(&out.ID, &out.CourseID, &out.Mode, &out.FeedbackMode, &out.QuestionCount, &out.DurationMinutes, &submittedAt); err != nil {
		return mockExamOut{}, err
	}
	out.SubmittedAt = submittedAt

	rows, err := pool.Query(ctx, `
		SELECT meq.question_id, meq.subject_id, q.statement, qsrc.source_type, qsrc.board, qsrc.organization, qsrc.exam_year, qsrc.question_ref, qo.id, qo.body, qo.position
		FROM mock_exam_questions meq
		JOIN questions q ON q.id = meq.question_id
		LEFT JOIN question_sources qsrc ON qsrc.id = q.source_id
		JOIN question_options qo ON qo.question_id = q.id
		WHERE meq.mock_exam_id = $1
		ORDER BY meq.position ASC, qo.position ASC`, examID)
	if err != nil {
		return mockExamOut{}, err
	}
	index := map[uuid.UUID]int{}
	for rows.Next() {
		var questionID, subjectID, optionID uuid.UUID
		var statement, optionBody string
		var optionPosition int32
		var sourceType, sourceBoard, sourceOrg, sourceRef *string
		var sourceYear *int32
		if err := rows.Scan(&questionID, &subjectID, &statement, &sourceType, &sourceBoard, &sourceOrg, &sourceYear, &sourceRef, &optionID, &optionBody, &optionPosition); err != nil {
			rows.Close()
			return mockExamOut{}, err
		}
		i, exists := index[questionID]
		if !exists {
			var source *studyQuestionSource
			if sourceType != nil {
				source = &studyQuestionSource{Type: *sourceType, Board: sourceBoard, Organization: sourceOrg, Year: sourceYear, Ref: sourceRef}
			}
			out.Questions = append(out.Questions, mockExamQuestionOut{ID: questionID, SubjectID: subjectID, Statement: statement, Options: []studyQuestionOption{}, Source: source})
			i = len(out.Questions) - 1
			index[questionID] = i
		}
		out.Questions[i].Options = append(out.Questions[i].Options, studyQuestionOption{ID: optionID, Body: optionBody, Position: optionPosition})
	}
	rows.Close()
	if err := rows.Err(); err != nil {
		return mockExamOut{}, err
	}

	answerRows, err := pool.Query(ctx, `
		SELECT meq.question_id, latest.selected_position, latest.is_correct, q.explanation,
			(SELECT position FROM question_options WHERE question_id = q.id AND is_correct = true)
		FROM mock_exam_questions meq
		JOIN questions q ON q.id = meq.question_id
		JOIN LATERAL (
			SELECT selected_position, is_correct FROM user_question_attempts
			WHERE mock_exam_id = meq.mock_exam_id AND question_id = meq.question_id AND user_id = $2
			ORDER BY answered_at DESC LIMIT 1
		) latest ON true
		WHERE meq.mock_exam_id = $1`, examID, userID)
	if err != nil {
		return mockExamOut{}, err
	}
	out.Answers = []mockExamAnswerOut{}
	revealFeedback := out.FeedbackMode == mockExamFeedbackImmediate || out.SubmittedAt != nil
	for answerRows.Next() {
		var questionID uuid.UUID
		var selectedPosition, correctOptionPosition int32
		var correct bool
		var explanation string
		if err := answerRows.Scan(&questionID, &selectedPosition, &correct, &explanation, &correctOptionPosition); err != nil {
			answerRows.Close()
			return mockExamOut{}, err
		}
		answer := mockExamAnswerOut{QuestionID: questionID, SelectedPosition: selectedPosition}
		if revealFeedback {
			answer.Correct = &correct
			answer.CorrectOptionPosition = &correctOptionPosition
			answer.Explanation = &explanation
		}
		out.Answers = append(out.Answers, answer)
	}
	answerRows.Close()
	if err := answerRows.Err(); err != nil {
		return mockExamOut{}, err
	}

	if out.SubmittedAt != nil {
		result, err := computeMockExamResult(ctx, pool, examID)
		if err != nil {
			return mockExamOut{}, err
		}
		out.Result = &result
	}

	return out, nil
}

func computeMockExamResult(ctx context.Context, pool *pgxpool.Pool, examID uuid.UUID) (mockExamResult, error) {
	rows, err := pool.Query(ctx, `
		SELECT meq.subject_id, s.title, COUNT(*),
			COUNT(*) FILTER (WHERE latest.is_correct = true),
			COUNT(*) FILTER (WHERE latest.is_correct = false)
		FROM mock_exam_questions meq
		JOIN subjects s ON s.id = meq.subject_id
		LEFT JOIN LATERAL (
			SELECT is_correct FROM user_question_attempts
			WHERE mock_exam_id = meq.mock_exam_id AND question_id = meq.question_id
			ORDER BY answered_at DESC LIMIT 1
		) latest ON true
		WHERE meq.mock_exam_id = $1
		GROUP BY meq.subject_id, s.title
		ORDER BY s.title`, examID)
	if err != nil {
		return mockExamResult{}, err
	}
	defer rows.Close()

	var result mockExamResult
	result.BySubject = []mockExamSubjectResult{}
	for rows.Next() {
		var sr mockExamSubjectResult
		if err := rows.Scan(&sr.SubjectID, &sr.SubjectTitle, &sr.Total, &sr.Correct, &sr.Wrong); err != nil {
			return mockExamResult{}, err
		}
		result.BySubject = append(result.BySubject, sr)
		result.Total += sr.Total
		result.Correct += sr.Correct
		result.Wrong += sr.Wrong
	}
	if err := rows.Err(); err != nil {
		return mockExamResult{}, err
	}
	result.Unanswered = result.Total - result.Correct - result.Wrong
	return result, nil
}
