.PHONY: run build test sqlc migrate-up migrate-down content-import content-dry-run harrison-dry-run harrison-import-staging

run:
	go run ./cmd/api

build:
	go build -o bin/api ./cmd/api

test:
	go test ./...

sqlc:
	sqlc generate

content-import:
	go run ./cmd/content-import

content-dry-run:
	go run ./cmd/content-import -dry-run

# Validation-only mode: reads a Harrison batch and performs no DB connection.
harrison-dry-run:
	go run ./cmd/harrison-import -batch "$(HARRISON_BATCH)"

# Apply is guarded by an explicit staging host/database allowlist and an
# unpublished course/subject pair. Never run against production.
harrison-import-staging:
	go run ./cmd/harrison-import -apply -target staging -batch "$(HARRISON_BATCH)" -course-id "$(COURSE_ID)" -subject-id "$(SUBJECT_ID)" -lesson-id "$(LESSON_ID)"

migrate-up:
	migrate -path db/migrations -database "$$DATABASE_URL" up

migrate-down:
	migrate -path db/migrations -database "$$DATABASE_URL" down 1

# Figures stay private. Dry-run never talks to Cloud Storage.
harrison-media-dry-run:
	go run ./cmd/harrison-media-upload -zip "$(HARRISON_MEDIA_ZIP)"

# Requires bucket-level public access prevention and staging allowlist.
# HARRISON_MEDIA_TARGET=staging and HARRISON_STAGING_MEDIA_BUCKETS must be set.
harrison-media-upload-staging:
	go run ./cmd/harrison-media-upload -zip "$(HARRISON_MEDIA_ZIP)" -apply -target staging -bucket "$(HARRISON_MEDIA_BUCKET)"
