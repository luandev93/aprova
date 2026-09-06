# APROVA — Importação em lote de conteúdo

O APROVA possui um importador operacional para carregar uma árvore completa de conteúdo:

`curso → disciplinas → aulas → teoria → questões → alternativas A-E`

O importador é um comando separado e não um endpoint HTTP. Isso evita conceder poder de escrita em massa a qualquer sessão autenticada e mantém a carga de produção como uma operação explícita.

## Formato do manifesto — schema_version 2

A versão 2 adiciona a entidade pedagógica `lesson` (aula) entre disciplina e questões. A teoria fica em `content_markdown`, sem sobrecarregar `questions.explanation`.

```json
{
  "schema_version": 2,
  "course": {
    "title": "Nome do curso",
    "slug": "nome-do-curso",
    "description": "Descrição do curso",
    "is_published": false
  },
  "subjects": [
    {
      "title": "Disciplina",
      "position": 1,
      "lessons": [
        {
          "title": "Aula 01 — Introdução",
          "position": 1,
          "content_markdown": "# Teoria\n\nConteúdo completo da aula.",
          "questions": [
            {
              "statement": "Enunciado",
              "explanation": "Comentário completo do gabarito.",
              "options": [
                {"body": "Alternativa A", "is_correct": false, "position": 1},
                {"body": "Alternativa B", "is_correct": false, "position": 2},
                {"body": "Alternativa C", "is_correct": true, "position": 3},
                {"body": "Alternativa D", "is_correct": false, "position": 4},
                {"body": "Alternativa E", "is_correct": false, "position": 5}
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

## Compatibilidade

- `schema_version: 1` continua aceito para conteúdos legados sem aulas.
- `schema_version: 2` é o formato recomendado para novos cursos.
- Na versão 2, cada disciplina precisa de pelo menos uma aula, cada aula precisa de teoria não vazia e pelo menos uma questão.

## Garantias

- `schema_version` deve ser suportado pelo importador.
- Curso, disciplinas, aulas e questões são validados antes de qualquer escrita.
- Cada questão precisa de exatamente cinco alternativas, posições 1–5 e exatamente uma correta.
- A ordem de disciplinas e aulas é explícita pelas posições e não depende da ordem acidental do arquivo.
- O import é transacional: uma falha aborta toda a carga.
- Sem `--replace`, um slug de curso já existente é recusado para evitar sobrescrita acidental.
- Com `--replace`, o curso existente e toda a sua árvore dependente são substituídos em uma única transação.
- O importador não altera os arquivos gerados pelo `sqlc`.
- A teoria é armazenada em `lessons.content_markdown`; não é comprimida em `questions.explanation`.

## Uso

Validar somente:

```bash
go run ./cmd/content-import -file ./content/meu-curso.json -dry-run
```

Importar:

```bash
DATABASE_URL='...' go run ./cmd/content-import -file ./content/meu-curso.json
```

Substituir uma versão já existente pelo mesmo slug:

```bash
DATABASE_URL='...' go run ./cmd/content-import -file ./content/meu-curso.json -replace
```

Para produção, executar o comando de forma explícita em um ambiente que tenha acesso privado ao PostgreSQL (por exemplo, na VM `aprova-db`). Nunca colocar credenciais no manifesto ou no Git.

## Migração do banco

A versão 2 exige a migration `apps/api/db/migrations/000003_lessons.up.sql` antes de importar manifests com aulas. A migration cria `lessons` e `lesson_questions`, com exclusão em cascata para manter a árvore de conteúdo consistente.

Como o Postgres de produção está deliberadamente fora do acesso público e as migrations históricas foram aplicadas manualmente, a aplicação da migration em produção continua sendo uma operação controlada no ambiente privado da VM.
