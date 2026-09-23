package httpserver

import (
	"testing"

	"github.com/google/uuid"
)

// Pesos do Edital 001/2026 de Exu/PE para Médico Plantonista (Anexo II):
// Português 10, História e Geografia de Exu 5, Direito Administrativo 5,
// Conhecimentos Profissionais 15, Saúde Pública 15.
func TestDistributeQuestionCountsMedicoPlantonistaExu(t *testing.T) {
	percents := []float64{20, 10, 10, 30, 30}
	want := []int{10, 5, 5, 15, 15}

	weights := make([]subjectWeight, len(percents))
	for i := range percents {
		weights[i] = subjectWeight{SubjectID: uuid.New(), Percent: &percents[i]}
	}
	got := distributeQuestionCounts(weights, 50)
	for i, w := range weights {
		if got[w.SubjectID] != want[i] {
			t.Fatalf("disciplina %d: %d questões, esperado %d", i+1, got[w.SubjectID], want[i])
		}
	}
}

// Sem os pesos gravados, o simulado divide igualmente e deixa de refletir a
// prova: 10 questões para cada disciplina, inclusive as de 5.
func TestDistributeQuestionCountsMedicoPlantonistaExuWithoutWeights(t *testing.T) {
	weights := make([]subjectWeight, 5)
	for i := range weights {
		weights[i] = subjectWeight{SubjectID: uuid.New()}
	}
	got := distributeQuestionCounts(weights, 50)
	for i, w := range weights {
		if got[w.SubjectID] != 10 {
			t.Fatalf("disciplina %d: %d questões, esperado 10 na divisão igualitária", i+1, got[w.SubjectID])
		}
	}
}
