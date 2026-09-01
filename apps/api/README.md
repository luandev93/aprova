# APROVA API

Backend Go do APROVA: API pública + CRUD administrativo no mesmo serviço,
autenticação via Firebase ID tokens (o backend é dono de entitlement e
autorização, Firebase só estabelece identidade).

## Stack

- Go 1.25, `chi` (router), `pgx/v5` (driver PostgreSQL), `sqlc` (queries
  tipadas), `golang-migrate` (schema), Firebase Admin SDK (verificação de
  token).

## Estrutura

```
cmd/api/            ponto de entrada
internal/config/    carrega variáveis de ambiente
internal/db/        pool pgx + código gerado pelo sqlc (internal/db/sqlc)
internal/auth/      verificação de Firebase ID token (middleware)
internal/httpserver/ router chi e handlers HTTP
db/migrations/      migrations golang-migrate (SQL puro)
db/queries/         queries fonte do sqlc
```

## Rodando localmente

Requer PostgreSQL acessível (ex.: via túnel IAP até `aprova-db`) e um
projeto Firebase configurado.

```sh
cp .env.example .env   # editar com valores reais
export $(cat .env | xargs)
go run ./cmd/api
```

`GET /healthz` não exige autenticação (usado pelo Cloud Run). Rotas sob
`/api/*` exigem `Authorization: Bearer <firebase-id-token>`.

## Migrations

```sh
# instalar a CLI do golang-migrate uma vez:
go install -tags 'postgres' github.com/golang-migrate/migrate/v4/cmd/migrate@latest

make migrate-up
make migrate-down
```

## sqlc

Após editar `db/queries/*.sql` ou `db/migrations/*.sql`:

```sh
make sqlc
```

## Docker / Cloud Run

```sh
docker build -t aprova-api .
```

A imagem final é `distroless` (sem shell), lê configuração só de variáveis
de ambiente / Secret Manager — nunca de arquivos ou defaults com segredo.
