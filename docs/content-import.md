# APROVA — Importação em lote de conteúdo

O APROVA possui um importador operacional para carregar uma árvore completa de conteúdo:

`curso → disciplinas → questões → alternativas A-E`

O importador é um comando separado e não um endpoint HTTP. Isso evita conceder poder de escrita em massa a qualquer sessão autenticada e mantém a carga de produção como uma operação explícita.

## Formato do manifesto

```json
{
  "schema_version": 1,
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
      "questions": [
        {
          "statement": "Enunciado",
          "explanation": "Comentário/gabarito",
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
```

## Garantias

- `schema_version` deve ser suportado pelo importador.
- Curso, disciplinas e questões são validados antes de qualquer escrita.
- Cada questão precisa de exatamente cinco alternativas, posições 1–5 e exatamente uma correta.
- O import é transacional: uma falha aborta toda a carga.
- Sem `--replace`, um slug de curso já existente é recusado para evitar sobrescrita acidental.
- Com `--replace`, o curso existente e toda a sua árvore dependente são substituídos em uma única transação.
- O importador não altera os arquivos gerados pelo `sqlc`.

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

## Limite atual do modelo

A estrutura persistida atualmente representa curso, disciplina, questão e alternativas. Aulas teóricas longas, blocos de estudo e explicações fora do campo `questions.explanation` ainda não possuem uma entidade própria no schema. Antes de importar o curso ACS completo no formato pedagógico desejado, a evolução desse domínio deve ser feita separadamente, para não comprimir teoria em campos inadequados.
