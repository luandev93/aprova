# APROVA — Importação em lote de conteúdo

O APROVA possui um importador transacional para carregar:

`curso → disciplinas → tópicos do edital → aulas → questões → alternativas A–E`

O importador é um CLI, não um endpoint HTTP. Importações continuam explícitas e exigem acesso privado ao PostgreSQL.

## Formato recomendado — schema_version 3

O schema v3 acrescenta taxonomia, proveniência editorial, dificuldade e revisão, mantendo leitura dos schemas v1 e v2.

```json
{
  "schema_version": 3,
  "course": {
    "title": "Nome do curso",
    "slug": "nome-do-curso",
    "description": "Descrição",
    "is_published": false,
    "module_slug": "slug-do-modulo"
  },
  "subjects": [{
    "title": "Disciplina",
    "position": 1,
    "exam_weight_percent": 20,
    "topics": [
      {"key": "edital-01", "title": "Tópico exato do edital", "position": 1},
      {"key": "edital-01-subtopico", "parent_key": "edital-01", "title": "Subtópico", "position": 2}
    ],
    "lessons": [{
      "title": "Aula 01 — Título",
      "position": 1,
      "content_markdown": "# Teoria\n\nConteúdo completo.",
      "topic_keys": ["edital-01"],
      "questions": [{
        "statement": "Enunciado",
        "explanation": "Comentário pedagógico.",
        "source": {"source_type": "INEDITA_APROVA_VALIDADA"},
        "difficulty": "MEDIO",
        "review_status": "VALIDADA",
        "topic_keys": ["edital-01", "edital-01-subtopico"],
        "options": [
          {"body": "A", "is_correct": false, "position": 1},
          {"body": "B", "is_correct": false, "position": 2},
          {"body": "C", "is_correct": true, "position": 3},
          {"body": "D", "is_correct": false, "position": 4},
          {"body": "E", "is_correct": false, "position": 5}
        ]
      }]
    }]
  }]
}
```

## Valores controlados

- `difficulty`: `FACIL`, `MEDIO`, `DIFICIL`.
- `review_status`: `PENDENTE`, `VALIDADA`, `BLOQUEADA`.
- `source_type`: `OFICIAL_IGEDUC`, `OFICIAL_OUTRA_BANCA`, `INEDITA_APROVA_VALIDADA`, `LEGADO_NAO_OFICIAL`.
- Fontes não autorais precisam de `question_ref` ou `source_url`.
- `topic_keys` de aulas e questões devem apontar para chaves declaradas na própria disciplina.

## Peso de prova por disciplina

- `exam_weight_percent` é opcional e pode ser informado no subject do schema v3.
- Se uma disciplina informar o campo, todas as disciplinas do manifesto devem informá-lo.
- Os pesos devem ser > 0, <= 100 e somar 100.
- O importador grava o peso diretamente em `subjects.exam_weight_percent`, evitando um passo pós-importação separado.

## Compatibilidade

- v1: conteúdo legado com questões diretamente na disciplina.
- v2: aulas e questões, sem taxonomia editorial.
- v3: formato obrigatório para novos cursos e recomendado para evolução de conteúdo.

## Garantias

- Validação completa acontece antes da escrita.
- Cada questão possui exatamente cinco alternativas, posições 1–5 e uma única correta.
- Posições de disciplinas, tópicos e aulas são positivas e únicas no respectivo escopo.
- Hierarquia de tópicos rejeita pais inexistentes, autorreferência e ciclos.
- O import é atômico: qualquer falha desfaz a carga inteira.
- Sem `--replace`, slug existente é recusado.
- `question_sources`: uma identidade já existente (`source_type` + `question_ref` + `source_url`, com vazios normalizados pelo índice) só é reutilizada quando todos os demais metadados são equivalentes. Divergência aborta a transação; o importador não sobrescreve silenciosamente metadados de fonte compartilhada.
- Com `--replace`, a árvore anterior é substituída em uma transação. Trate isso como ação destrutiva e faça backup. Para curso novo/aditivo, não use `--replace` como mecanismo de recuperação de colisão.
- `module_slug` é opcional, mas, quando informado, o módulo precisa existir antes da importação.

## Uso

A partir de `apps/api`:

```bash
go run ./cmd/content-import \
  -file ../../content/enfermeiro-trindade-pe-2026-v3.json \
  -dry-run
```

Importação real, somente em ambiente com acesso privado ao banco:

```bash
DATABASE_URL='...' go run ./cmd/content-import \
  -file ../../content/enfermeiro-trindade-pe-2026-v3.json
```

Substituição deliberada:

```bash
DATABASE_URL='...' go run ./cmd/content-import \
  -file ../../content/enfermeiro-trindade-pe-2026-v3.json \
  -replace
```

Nunca versione a `DATABASE_URL` nem qualquer segredo.

## Banco e produção

O schema v3 depende da taxonomia e proveniência criadas pelas migrations correspondentes (`curriculum_topics`, `question_sources`, `lesson_topics`, `question_topics` e colunas editoriais de `questions`). Antes de importar, confirme a versão real de produção e `dirty = false`.

O Postgres de produção permanece privado. Gerar ou validar um manifesto não significa importá-lo; importar não significa publicar. Novos cursos devem entrar com `is_published: false` e só podem ser liberados após revisão editorial e autorização expressa.


## Segurança de `question_sources`

O schema v3 identifica uma fonte por `source_type + question_ref + source_url` (com valores nulos tratados como vazios pelo índice). O importador não deve alterar metadados de uma fonte já usada por outro curso.

Comportamento seguro:
- fonte identificada ainda inexistente: cria a linha;
- fonte identificada já existente e com metadados equivalentes: reutiliza o mesmo `source_id`;
- fonte identificada já existente com metadados divergentes: aborta a importação e preserva a linha anterior;
- `INEDITA_APROVA_VALIDADA` sem `question_ref` e `source_url`: reutiliza a identidade autoral compartilhada sem atualizar metadados antigos.

A última regra mantém compatibilidade com manifests históricos que armazenavam notas editoriais diferentes em objetos autorais sem referência/URL. O índice atual não consegue representar essas notas por questão; portanto, elas não podem ser promovidas silenciosamente a metadado global da fonte compartilhada.

Não invente `question_ref` ou `source_url` apenas para evitar colisão.
