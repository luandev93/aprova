package contentimport

import "testing"

func validQuestion() Question {
	return Question{
		Statement: "Questão válida",
		Options: []Option{
			{Body: "A", Position: 1},
			{Body: "B", Position: 2, IsCorrect: true},
			{Body: "C", Position: 3},
			{Body: "D", Position: 4},
			{Body: "E", Position: 5},
		},
	}
}

func validPayload() Payload {
	return Payload{
		SchemaVersion: CurrentSchemaVersion,
		Course: Course{Title: "Curso", Slug: "curso"},
		Subjects: []Subject{{
			Title:    "Disciplina",
			Position: 1,
			Lessons: []Lesson{{
				Title:           "Aula 1",
				Position:        1,
				ContentMarkdown: "# Teoria\n\nConteúdo válido.",
				Questions:       []Question{validQuestion()},
			}},
		}},
	}
}

func validV1Payload() Payload {
	return Payload{
		SchemaVersion: 1,
		Course: Course{Title: "Curso V1", Slug: "curso-v1"},
		Subjects: []Subject{{
			Title:     "Disciplina",
			Position:  1,
			Questions: []Question{validQuestion()},
		}},
	}
}

func TestValidateAcceptsValidPayload(t *testing.T) {
	if err := Validate(validPayload()); err != nil {
		t.Fatalf("valid payload rejected: %v", err)
	}
}

func TestValidateAcceptsLegacyV1Payload(t *testing.T) {
	if err := Validate(validV1Payload()); err != nil {
		t.Fatalf("valid v1 payload rejected: %v", err)
	}
}

func TestValidateRejectsWrongOptionCount(t *testing.T) {
	payload := validPayload()
	payload.Subjects[0].Lessons[0].Questions[0].Options = payload.Subjects[0].Lessons[0].Questions[0].Options[:4]
	if err := Validate(payload); err == nil {
		t.Fatal("expected option-count validation error")
	}
}

func TestValidateRejectsMultipleCorrectOptions(t *testing.T) {
	payload := validPayload()
	payload.Subjects[0].Lessons[0].Questions[0].Options[0].IsCorrect = true
	if err := Validate(payload); err == nil {
		t.Fatal("expected multiple-correct validation error")
	}
}

func TestValidateRejectsDuplicateSubjectPosition(t *testing.T) {
	payload := validPayload()
	payload.Subjects = append(payload.Subjects, Subject{
		Title:    "Outra",
		Position: 1,
		Lessons: []Lesson{{
			Title:           "Aula",
			Position:        1,
			ContentMarkdown: "Teoria",
			Questions:       []Question{validQuestion()},
		}},
	})
	if err := Validate(payload); err == nil {
		t.Fatal("expected duplicate-position validation error")
	}
}

func TestValidateRejectsEmptyLessonContent(t *testing.T) {
	payload := validPayload()
	payload.Subjects[0].Lessons[0].ContentMarkdown = "   "
	if err := Validate(payload); err == nil {
		t.Fatal("expected empty-lesson-content validation error")
	}
}

func TestValidateRejectsLessonWithoutQuestions(t *testing.T) {
	payload := validPayload()
	payload.Subjects[0].Lessons[0].Questions = nil
	if err := Validate(payload); err == nil {
		t.Fatal("expected lesson-question validation error")
	}
}
