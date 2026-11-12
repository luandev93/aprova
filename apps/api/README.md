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

Para desenvolvimento, suba um Postgres local (não é o Postgres de produção
da VM `aprova-db` — aquele continua fora do Terraform, ver
`docs/infra-handoff.md`):

```sh
docker compose up -d
```

Também requer um projeto Firebase configurado (`FIREBASE_PROJECT_ID`).

Homologações podem definir `APROVA_ADMIN_EMAIL` para uma identidade sintética
no Firebase de teste separado. O valor vazio mantém o administrador padrão
existente. A configuração vale também para a proteção da conta administrativa
e para a política de sessão; tokens Firebase continuam obrigatórios. Configure
o mesmo e-mail no build web por `NEXT_PUBLIC_ADMIN_EMAIL`.

```sh
cp .env.example .env   # já aponta para o Postgres local do compose acima
export $(cat .env | xargs)
make migrate-up
go run ./cmd/api
```

`GET /health` não exige autenticação. O caminho `/healthz` é reservado pelo
Cloud Run e não deve ser usado como endpoint público. Rotas sob `/api/*`
exigem `Authorization: Bearer <firebase-id-token>`.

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

## Testes

`internal/httpserver/admin_test.go` roda de ponta a ponta contra um
Postgres real (curso → disciplina → questão + alternativas, planos), sem
depender do Firebase — pula automaticamente se não achar um Postgres em
`DATABASE_URL` (ou `localhost:5432` por padrão).

```sh
docker compose up -d   # ou um Postgres local já rodando
make migrate-up
go test ./...
```

## Docker / Cloud Run

```sh
docker build -t aprova-api .
```

A imagem final é `distroless` (sem shell), lê configuração só de variáveis
de ambiente / Secret Manager — nunca de arquivos ou defaults com segredo.
