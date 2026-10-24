package main

import "testing"

func validSampleBatch() Batch {
	options := []Option{
		{Body: "A", Position: 1, IsCorrect: true},
		{Body: "B", Position: 2},
		{Body: "C", Position: 3},
		{Body: "D", Position: 4},
		{Body: "E", Position: 5},
	}
	return Batch{
		Schema: expectedSchema,
		Batch:  "TEST-HARRISON",
		Status: preparedQA,
		Counts: BatchCount{Total: 1, KeepAdapted: 1, Discarded: 0},
		Questions: []Question{{
			SourceID: "I-1", Topic: "topic", Statement: "A sufficiently complete statement?",
			Explanation: "Explanation.", Status: preparedQA, Options: options,
		}},
	}
}

func TestValidateBatchAcceptsPreparedQA(t *testing.T) {
	if err := validateBatch(validSampleBatch()); err != nil {
		t.Fatalf("expected valid batch, got %v", err)
	}
}

func TestValidateBatchRejectsIncorrectCount(t *testing.T) {
	b := validSampleBatch()
	b.Counts.Total = 2
	if err := validateBatch(b); err == nil {
		t.Fatal("expected count mismatch to fail")
	}
}

func TestValidateBatchRejectsApprovedStatus(t *testing.T) {
	b := validSampleBatch()
	b.Questions[0].Status = "APPROVED"
	if err := validateBatch(b); err == nil {
		t.Fatal("expected non-PREPARED_QA question to fail")
	}
}

func TestValidateBatchRejectsDuplicateIDs(t *testing.T) {
	b := validSampleBatch()
	b.Questions = append(b.Questions, b.Questions[0])
	b.Counts.Total = 2
	if err := validateBatch(b); err == nil {
		t.Fatal("expected duplicate source IDs to fail")
	}
}

func TestValidateBatchRejectsMultipleCorrectOptions(t *testing.T) {
	b := validSampleBatch()
	b.Questions[0].Options[1].IsCorrect = true
	if err := validateBatch(b); err == nil {
		t.Fatal("expected two correct options to fail")
	}
}

func TestValidateStagingEnvironmentRequiresExplicitAllowlist(t *testing.T) {
	t.Setenv("APROVA_IMPORT_TARGET", "staging")
	t.Setenv("APROVA_STAGING_DATABASE_HOSTS", "staging.internal")
	t.Setenv("APROVA_STAGING_DATABASE_NAMES", "aprova_staging")
	if err := validateStagingEnvironment("postgresql://u:p@aprova-db/aprova", "staging"); err == nil {
		t.Fatal("expected production-style host to be rejected")
	}
	if err := validateStagingEnvironment("postgresql://u:p@staging.internal/aprova_staging", "staging"); err != nil {
		t.Fatalf("expected allowlisted staging URL, got %v", err)
	}
}
