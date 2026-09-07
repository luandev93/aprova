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
	question := validQuestion()
	question.Source = &Source{SourceType: "INEDITA_APROVA_VALIDADA"}
	question.Difficulty = "MEDIO"
	question.ReviewStatus = "VALIDADA"
	question.TopicKeys = []string{"topico-1"}
	return Payload{
		SchemaVersion: CurrentSchemaVersion,
		Course: Course{Title: "Curso", Slug: "curso"},
		Subjects: []Subject{{
			Title:    "Disciplina",
			Position: 1,
			Topics:   []Topic{{Key: "topico-1", Title: "Tópico 1", Position: 1}},
			Lessons: []Lesson{{
				Title:           "Aula 1",
				Position:        1,
				ContentMarkdown: "# Teoria\n\nConteúdo válido.",
				TopicKeys:       []string{"topico-1"},
				Questions:       []Question{question},
			}},
		}},
	}
}

func validV2Payload() Payload {
	return Payload{
		SchemaVersion: 2,
		Course: Course{Title: "Curso V2", Slug: "curso-v2"},
		Subjects: []Subject{{
			Title: "Disciplina", Position: 1,
			Lessons: []Lesson{{Title: "Aula", Position: 1, ContentMarkdown: "Teoria", Questions: []Question{validQuestion()}}},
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

func TestValidateAcceptsLegacyV2Payload(t *testing.T) {
	if err := Validate(validV2Payload()); err != nil {
		t.Fatalf("valid v2 payload rejected: %v", err)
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

func TestValidateV3RejectsUnknownQuestionTopic(t *testing.T) {
	payload := validPayload()
	payload.Subjects[0].Lessons[0].Questions[0].TopicKeys = []string{"inexistente"}
	if err := Validate(payload); err == nil {
		t.Fatal("expected unknown-topic validation error")
	}
}

func TestValidateV3RejectsInvalidDifficulty(t *testing.T) {
	payload := validPayload()
	payload.Subjects[0].Lessons[0].Questions[0].Difficulty = "MUITO_FACIL"
	if err := Validate(payload); err == nil {
		t.Fatal("expected difficulty validation error")
	}
}

func TestValidateV3RejectsMissingSource(t *testing.T) {
	payload := validPayload()
	payload.Subjects[0].Lessons[0].Questions[0].Source = nil
	if err := Validate(payload); err == nil {
		t.Fatal("expected source validation error")
	}
}

func TestValidateV3RejectsTopicCycleAtImportBoundary(t *testing.T) {
	payload := validPayload()
	payload.Subjects[0].Topics = []Topic{
		{Key: "a", ParentKey: "b", Title: "A", Position: 1},
		{Key: "b", ParentKey: "a", Title: "B", Position: 2},
	}
	payload.Subjects[0].Lessons[0].TopicKeys = []string{"a"}
	payload.Subjects[0].Lessons[0].Questions[0].TopicKeys = []string{"a"}
	if err := Validate(payload); err == nil {
		t.Fatal("expected cyclic hierarchy validation error")
	}
}
