# APROVA — Curso Enfermeiro Trindade/PE 2026

> Estado editorial do workstream paralelo de conteúdo. Nenhum item deste
> documento autoriza importação, publicação ou deploy.

## Repositório e isolamento

- Repositório: `luandev93/aprova`
- Branch editorial: `codex/enfermeiro-trindade-2026-content`
- Branch-base: `claude/aprova-app-structure-build-sjjy5p`
- Currículo: `content/enfermeiro-trindade-pe-2026-curriculum.json`

A branch separada evita conflito com o workstream simultâneo do frontend.

## Guardrails de continuidade e concorrência

Antes de continuar qualquer workstream, verificar o estado remoto completo e a
ancestralidade da branch recebida. Em clone Git, usar:

```bash
git fetch origin
git ls-remote --heads origin
git log --oneline -10 <branch-recebida>
git merge-base --is-ancestor <branch-recebida> origin/claude/aprova-app-structure-build-sjjy5p \
  && echo "está atualizada" \
  || echo "DIVERGIU — não confie só nesta branch"
```

Regras obrigatórias:

- a branch canônica de desenvolvimento é
  `claude/aprova-app-structure-build-sjjy5p`;
- nunca declarar que um recurso não existe antes de verificar todas as branches
  remotas;
- o frontend/carrossel pode evoluir em branch própria, mas sua existência e
  publicação remota precisam ser verificadas a cada retomada;
- esta branch editorial foi verificada em 08/09/2026: estava 2 commits à frente,
  0 atrás da canônica, com merge-base `ebd7a33537c6bfad21b2c1da8cc8b15209fbb1e1`;
- antes de criar migration, consultar novamente a maior numeração na branch-base;
  no snapshot verificado existiam migrations até `000008_content_taxonomy`;
- não reservar antecipadamente `000009`, pois outro workstream pode utilizá-la;
- `content/staging/` contém rascunhos e nunca deve ser importado ou publicado
  automaticamente;
- manter `curriculum_topics`, `question_sources`, `lesson_topics` e
  `question_topics`, com as fontes exatas `OFICIAL_IGEDUC`,
  `OFICIAL_OUTRA_BANCA`, `INEDITA_APROVA_VALIDADA` e
  `LEGADO_NAO_OFICIAL`;
- reler `docs/content-import.md` e validar o importador real antes de qualquer
  carga. No snapshot de 08/09/2026, o documento ainda descrevia schema v2;
- antes de criar documento em `docs/`, listar os nomes existentes. Já existem
  `app-handoff.md`, `content-import.md`,
  `frontend-audit-2026-09-08.md` e `infra-handoff.md` na canônica;
- handoffs e auditorias só podem chamar algo de pronto após conferir os arquivos
  e executar as validações aplicáveis, como `npm run build` e `go test ./...`;
- registrar separadamente: **versionado no GitHub**, **configurado no Google
  Cloud** e **efetivamente publicado em produção**.

## Autoridade editorial

Edital nº 001/2026 do Município de Trindade/PE, Instituto IGEDUC, publicado em
04/09/2026:

- página 50: conhecimentos gerais de nível superior — área Saúde;
- páginas 58–59: conhecimentos profissionais e Saúde Pública de Enfermeiro.

O texto foi extraído e conferido visualmente no PDF oficial fornecido pelo
usuário. Não substituir o edital por curso comercial.

## Cargos atendidos

O edital atribui conteúdo programático e distribuição idênticos a:

1. Enfermeiro — Atenção Básica;
2. Enfermeiro — Atenção Primária à Saúde;
3. Enfermeiro — Plantonista.

Será mantido um curso editorial compartilhado, que poderá ser vinculado a
produtos/módulos comerciais distintos sem triplicar aulas e questões.

## Prova

| Disciplina | Questões | Peso |
|---|---:|---:|
| Língua Portuguesa | 10 | 20% |
| Legislação em Saúde | 10 | 20% |
| Conhecimentos Profissionais — Enfermagem | 15 | 30% |
| Saúde Pública | 15 | 30% |
| **Total** | **50** | **100%** |

## Cobertura

| Disciplina | Tópicos | Situação |
|---|---:|---|
| Língua Portuguesa | 3 | pendente |
| Legislação em Saúde | 10 | pendente |
| Conhecimentos Profissionais — Enfermagem | 20 | pendente |
| Saúde Pública | 15 | reutilizar aulas já validadas do ACS |

O currículo possui 48 tópicos. O trabalho novo corresponde a 33 aulas; as 15
aulas de Saúde Pública são compartilháveis porque o conteúdo do edital é
literalmente igual ao curso ACS.

## Ordem de execução

1. Português — interpretação e análise textual;
2. Português — redação oficial;
3. Português — sintaxe;
4. Legislação em Saúde, tópicos 1–10;
5. Conhecimentos Profissionais — Enfermagem, tópicos 1–20;
6. auditoria do reaproveitamento de Saúde Pública;
7. geração e dry-run do manifesto schema v3;
8. revisão editorial cruzada.

Cada aula deve possuir banco inicial de dez questões, cinco alternativas,
gabarito único, explicação, dificuldade, tags e fontes. As disciplinas de 30%
recebem prioridade de ampliação. Questões oficiais de terceiros são
catalogadas por metadados sem reprodução integral quando houver restrição.

## Estado atual

- currículo oficial criado e validado;
- três cargos mapeados para um curso compartilhado;
- distribuição da prova validada;
- 48 tópicos numerados;
- conteúdo novo: 2/33 aulas;
- Saúde Pública reutilizável: 15/15 aulas existentes;\n- último tópico concluído: Português 2 — Redação oficial;\n- próximo tópico: Português 3 — Sintaxe;\n- validação do último staging: 10 questões, 5 alternativas por questão, gabarito único, IDs únicos, distribuição 3 fáceis/4 médias/3 difíceis;
- publicação: bloqueada;
- deploy: bloqueado.\n\n## Commits deste workstream\n\n- `539c4589383fa73a3f23908f62a0972357c3636f` — currículo oficial de Enfermeiro;\n- `03729d0a1cfe3544bb451e7270ce357d86209dbf` — handoff editorial inicial;\n- `eb65334d42d53d461ccd87f9c1b5d86923103f1f` — guardrails entre branches;\n- `1a1867d4aeb3343d1466486498a33188c2bd03bc` — Português 1, interpretação e análise textual;\n- `7da57fc6440f6cac135a56ceec946fd2fa46be53` — atualização do handoff após Português 1;\n- `f6c7b9278b3459083abf6d0a5465b41c2a561e75` — Português 2, redação oficial.
