.PHONY: run build test sqlc migrate-up migrate-down content-import content-dry-run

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

migrate-up:
	migrate -path db/migrations -database "$$DATABASE_URL" up

migrate-down:
	migrate -path db/migrations -database "$$DATABASE_URL" down 1
