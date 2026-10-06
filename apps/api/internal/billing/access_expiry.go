package billing

import (
	"errors"
	"time"
)

const accessDaysAfterExam = 30

// CalculateAccessExpiry returns the exclusive access boundary for a paid module.
// The user keeps access through the entire calendar day that falls 30 days after
// the official exam date; access expires at 00:00 on the following day.
func CalculateAccessExpiry(examDate time.Time, location *time.Location) (time.Time, error) {
	if examDate.IsZero() {
		return time.Time{}, errors.New("exam date is required")
	}
	if location == nil {
		return time.Time{}, errors.New("location is required")
	}

	localExam := examDate.In(location)
	startOfExamDay := time.Date(
		localExam.Year(),
		localExam.Month(),
		localExam.Day(),
		0, 0, 0, 0,
		location,
	)

	// Expiration is exclusive: midnight immediately after the 30th calendar day.
	return startOfExamDay.AddDate(0, 0, accessDaysAfterExam+1), nil
}

// AccessEndDate returns the last calendar date on which access is available.
func AccessEndDate(expiresAt time.Time, location *time.Location) (time.Time, error) {
	if expiresAt.IsZero() {
		return time.Time{}, errors.New("expiration is required")
	}
	if location == nil {
		return time.Time{}, errors.New("location is required")
	}

	localExpiry := expiresAt.In(location)
	return time.Date(
		localExpiry.Year(),
		localExpiry.Month(),
		localExpiry.Day()-1,
		0, 0, 0, 0,
		location,
	), nil
}
