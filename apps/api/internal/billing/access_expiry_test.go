package billing

import (
	"testing"
	"time"
)

func TestCalculateAccessExpiryKeepsAccessForThirtyFullDaysAfterExam(t *testing.T) {
	loc := time.FixedZone("America/Recife", -3*60*60)
	exam := time.Date(2026, time.December, 6, 14, 30, 0, 0, loc)

	expiresAt, err := CalculateAccessExpiry(exam, loc)
	if err != nil {
		t.Fatalf("CalculateAccessExpiry() error = %v", err)
	}

	want := time.Date(2027, time.January, 6, 0, 0, 0, 0, loc)
	if !expiresAt.Equal(want) {
		t.Fatalf("expiresAt = %v, want %v", expiresAt, want)
	}

	endDate, err := AccessEndDate(expiresAt, loc)
	if err != nil {
		t.Fatalf("AccessEndDate() error = %v", err)
	}

	wantEnd := time.Date(2027, time.January, 5, 0, 0, 0, 0, loc)
	if !endDate.Equal(wantEnd) {
		t.Fatalf("endDate = %v, want %v", endDate, wantEnd)
	}
}

func TestCalculateAccessExpiryHandlesLeapYear(t *testing.T) {
	loc := time.UTC
	exam := time.Date(2028, time.February, 20, 12, 0, 0, 0, loc)

	expiresAt, err := CalculateAccessExpiry(exam, loc)
	if err != nil {
		t.Fatalf("CalculateAccessExpiry() error = %v", err)
	}

	want := time.Date(2028, time.March, 22, 0, 0, 0, 0, loc)
	if !expiresAt.Equal(want) {
		t.Fatalf("expiresAt = %v, want %v", expiresAt, want)
	}
}

func TestCalculateAccessExpiryRejectsMissingInputs(t *testing.T) {
	loc := time.UTC

	if _, err := CalculateAccessExpiry(time.Time{}, loc); err == nil {
		t.Fatal("expected error for zero exam date")
	}

	if _, err := CalculateAccessExpiry(time.Now(), nil); err == nil {
		t.Fatal("expected error for nil location")
	}
}
