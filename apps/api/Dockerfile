FROM golang:1.25-bookworm AS build
WORKDIR /src

COPY go.mod go.sum ./
COPY vendor ./vendor
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -mod=vendor -p=1 -o /out/api ./cmd/api

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /out/api /api
COPY db/migrations /db/migrations

ENV PORT=8080
EXPOSE 8080

ENTRYPOINT ["/api"]
