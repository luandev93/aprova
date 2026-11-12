package main

import (
	"fmt"
	"testing"
)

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

func TestAdminStagedRequiresConfirmationAndExactDatabaseAllowlist(t *testing.T) {
	t.Setenv("APROVA_IMPORT_TARGET", adminStagedTarget)
	t.Setenv("APROVA_ADMIN_STAGED_DATABASE_HOSTS", "127.0.0.1,aprova-db")
	t.Setenv("APROVA_ADMIN_STAGED_DATABASE_NAMES", "aprova,aprova_pmpe_release_check")
	if err := validateImportEnvironment("postgresql://u@127.0.0.1:15433/aprova_pmpe_release_check", adminStagedTarget, true); err != nil {
		t.Fatal(err)
	}
	if err := validateImportEnvironment("postgresql://u@aprova-db/aprova", adminStagedTarget, true); err != nil {
		t.Fatal(err)
	}
	for _, tc := range []struct {
		url     string
		confirm bool
	}{
		{"postgresql://u@127.0.0.1:15433/aprova_pmpe_release_check", false},
		{"postgresql://u@unknown/aprova", true},
		{"postgresql://u@aprova-db/other", true},
		{"postgresql://u@aprova-db/aprova?host=unknown", true},
		{"postgresql://u@aprova-db/aprova?dbname=other", true},
		{"https://example.invalid", true},
	} {
		if err := validateImportEnvironment(tc.url, adminStagedTarget, tc.confirm); err == nil {
			t.Fatal("expected explicit administrative staging guard to reject target")
		}
	}
	t.Setenv("APROVA_IMPORT_TARGET", "staging")
	if err := validateImportEnvironment("postgresql://u@aprova-db/aprova", adminStagedTarget, true); err == nil {
		t.Fatal("expected target mismatch rejection")
	}
}

func TestAdminSectionRequiresCompleteExactSourceIDs(t *testing.T) {
	batch := validSampleBatch()
	batch.Questions = nil
	for n := 1; n <= 156; n++ {
		q := validSampleBatch().Questions[0]
		q.SourceID = fmt.Sprintf("I-%d", n)
		batch.Questions = append(batch.Questions, q)
	}
	batch.Counts.Total = 156
	if err := validateBatch(batch); err != nil {
		t.Fatal(err)
	}
	if err := validateAdminSection(batch, "I"); err != nil {
		t.Fatal(err)
	}
	if err := validateAdminSection(batch, "II"); err == nil {
		t.Fatal("expected wrong section rejection")
	}
	batch.Questions[155].SourceID = "II-1"
	if err := validateAdminSection(batch, "I"); err == nil {
		t.Fatal("expected missing source rejection")
	}
	if err := validateAdminSection(batch, ""); err == nil {
		t.Fatal("expected explicit section requirement")
	}
}

func TestLegacyStagingSummaryModePreserved(t *testing.T) {
	if importSummaryMode("staging") != "STAGING_BATCH_COMMITTED" {
		t.Fatal("legacy staging summary changed")
	}
	if importSummaryMode(adminStagedTarget) != "ADMIN_STAGED_BATCH_COMMITTED" {
		t.Fatal("admin staging summary is ambiguous")
	}
}
