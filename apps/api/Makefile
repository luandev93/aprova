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
	go run ./cmd/harrison-import -apply -target staging -batch "$(HARRISON_BATCH)" -course-id "$(COURSE_ID)" -subject-id "$(SUBJECT_ID)"

migrate-up:
	migrate -path db/migrations -database "$$DATABASE_URL" up

migrate-down:
	migrate -path db/migrations -database "$$DATABASE_URL" down 1
