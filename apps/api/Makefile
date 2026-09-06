.PHONY: run build test sqlc migrate-up migrate-down content-import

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

migrate-up:
	migrate -path db/migrations -database "$$DATABASE_URL" up

migrate-down:
	migrate -path db/migrations -database "$$DATABASE_URL" down 1
