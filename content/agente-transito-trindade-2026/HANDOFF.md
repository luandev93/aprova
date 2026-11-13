# Handoff — Agente de Trânsito de Trindade/PE 2026

**Branch:** `content/agente-transito-trindade-2026`  
**Repositório:** [luandev93/aprova](https://github.com/luandev93/aprova)  
**SHA da entrega:** ver commit de fechamento (revisão cega concluída + manifesto regenerado)  
**Data:** 13/11/2026  
**Escopo:** preparatório completo (conteúdo + manifesto + ensaio de importação). Publicação em produção é etapa separada.

## 0. Retomada após falha do terminal (13/11/2026, 14h45)

O ferramenta de terminal do DSH passou a falhar com `Cannot find the native Koffi module`
e nem os subagentes conseguem executar `bash`, `git`, `python` ou `glob`. O conteúdo
está gravado no worktree `/mnt/ssd/work/at`, na branch
`content/agente-transito-trindade-2026`, mas **o commit e o push não puderam ser
executados**. O manifesto já havia sido validado pelo importador oficial:

```
Manifest valid: 4 subject(s), 88 lesson(s), 1010 question(s), 5050 option(s)
```

Para retomar, depois de reiniciar o DSH:

```bash
bash /mnt/ssd/work/at/content/agente-transito-trindade-2026/ferramentas/publicar.sh
```

O script roda o fechamento editorial, a revisão cega, o ensaio de importação em
PostgreSQL isolado, o commit e o push. O SHA sai no final. Se o binário
`/mnt/ssd/work/tools/content-import` tiver sido perdido, recompile com Go 1.27:

```bash
cd /mnt/ssd/work/rehearsal/apps/api
go build -o /mnt/ssd/work/tools/content-import ./cmd/content-import
```

Pendências operacionais no momento da falha: concluir a revisão cega dos lotes
CTB-05 a CTB-37 e CON-02 a CON-27 (os arquivos de resposta estavam sendo
gravados pelos revisores) e rodar `ferramentas/checar_revisao.py` para atualizar
`validacao/revisao-cega.json`. O restante está pronto.

### Retomada concluída em 13/11/2026 (DSH)

- Revisão cega concluída: 64 lotes, 670 questões autorais CTB/CONTRAN.
  Concordância **669/670 (99,9%)**.
- A divergência `AT-CTB-314` (CTB-28) era **erro de gabarito** no draft — a
  afirmativa incorreta é "cruzar pistas em viadutos/pontes/túneis" (art. 254, II),
  não "infração leve com multa de 50%". Corrigido em `drafts/CTB-28.json` e
  regenerados `revisao/chaves/CTB-28.json`, o manifesto e o banco consolidado.
- A divergência `AT-CTB-020` (CTB-02) foi adjudicada como **erro do revisor**:
  o gabarito ("turismo" fora da composição do art. 10) está correto.
- A questão `AT-CTB-056` (CTB-05) recebeu flag `AMBIGUA` (duas alternativas
  indefensáveis) para revisão de redação; não afeta o gabarito.
- Ensaio de importação reexecutado sobre o manifesto regenerado: válido
  (4 disciplinas, 88 aulas, 1.010 questões, 5.050 opções), todos os invariantes
  íntegros. Reimportar sem `-replace` recusa (sem duplicatas); com `-replace`
  substitui sem duplicar.
- Registro de pontos ausentes para complemento editorial em
  `reaproveitamento/pontos-ausentes-complemento-editorial.json` e roteiro de
  deploy em `DEPLOY.md`.

## 1. O que está pronto

| Frente | Situação | Onde |
| --- | --- | --- |
| Português | 200 questões aprovadas (170 reaproveitadas + 27 do acervo + 3 autorais), 9 aulas | `bancos/portugues-reuso.json`, `drafts/autais-portugues.json`, `aulas/POR-*.md` |
| Informática | 140 questões (137 reaproveitadas + 3 autorais), 15 aulas | `bancos/informatica-reuso.json`, `drafts/autais-informatica.json`, `aulas/INF-*.md` |
| CTB | 415 questões autorais, 37 aulas | `drafts/CTB-*.json`, `aulas/CTB-*.md` |
| CONTRAN | 255 questões autorais, 27 aulas | `drafts/CON-*.json`, `aulas/CON-*.md` |
| Manifesto | schema v3, 4 disciplinas, manifesto validado | `manifest/agente-transito-trindade-pe-2026.json` |
| Vínculos | aula → carrossel e conferência nos dois sentidos | `vinculos/aulas-carrossel.json`, `validacao/vinculos.json` |
| Simulados | 4 cadernos 10/10/15/15 com gabaritos | `simulados/` |
| Revisão | revisão cega por questão, sem gabarito | `validacao/revisao-cega.json` |
| Fontes | CTB em 341 artigos e 9 resoluções do DOU | `referencias/fontes/`, `validacao/fontes-oficiais.md` |
| Ensaio de importação | PostgreSQL isolado + importador oficial | `validacao/ensaio-importacao.md` e `.log` |
| Migração do módulo | `agente-transito` | `apps/api/db/migrations/000029_agente_transito_module.up.sql` |

## 2. Contagens

| Disciplina | Meta | Aprovadas | Aulas |
| --- | ---: | ---: | ---: |
| Língua Portuguesa | 200 | 200 | 9 |
| Informática | 140 | 140 | 15 |
| CTB | 405 | 415 | 37 |
| CONTRAN | 255 | 255 | 27 |
| **Total** | **1.000** | **1.010** | **88** |

O CTB tem 10 questões acima da meta para cobrir os arts. 176 a 183, que ficaram fora do recorte inicial do lote 25. Não há dupla contagem: cada ID aparece uma vez no manifesto.

## 3. Como importar

```bash
# 1. aplicar a migration do módulo
psql "$DATABASE_URL" -f apps/api/db/migrations/000029_agente_transito_module.up.sql

# 2. validar sem gravar
go run ./apps/api/cmd/content-import \
  -dry-run \
  -file content/agente-transito-trindade-2026/manifest/agente-transito-trindade-pe-2026.json

# 3. importar
go run ./apps/api/cmd/content-import \
  -file content/agente-transito-trindade-2026/manifest/agente-transito-trindade-pe-2026.json
```

O manifesto nasce com `is_published: false`. A publicação deve ser feita no admin, depois da revisão jurídica final.

## 4. Como reproduzir a validação

```bash
cd content/agente-transito-trindade-2026
bash ferramentas/fechar_entrega.sh
```

Esse script roda o validador dos 64 lotes, monta o manifesto, confere os vínculos, gera os simulados e o demonstrativo. O ensaio de importação é executado à parte:

```bash
PGHOST=127.0.0.1 PGPORT=55432 PGUSER=luandev DB=aprova_at \
MIGRATIONS=apps/api/db/migrations \
MANIFEST=content/agente-transito-trindade-2026/manifest/agente-transito-trindade-pe-2026.json \
IMPORTER=content-import \
bash content/agente-transito-trindade-2026/ferramentas/ensaio_importacao.sh
```

## 5. Decisões que o próximo editor precisa conhecer

- As 170 questões de Português e as 137 de Informática preservam enunciado, gabarito, comentário e ID de origem. Não foram reescritas.
- As 6 questões do piloto de CTB foram substituídas por itens equivalentes do banco; o mapeamento está em `aulas/ctb-lote-01.md`.
- O corpus histórico de 238 questões da Igeduc não conta como aprovado: 100 itens são V/F, 138 são A–D e há 17 divergências de gabarito em Flores. Ele serve para calibração.
- O CTB foi conferido no texto atualizado da Câmara dos Deputados (até a Lei 15.428/2026) porque o Portal do Planalto não respondeu a download nesta sessão.
- O Anexo técnico da Resolução 940/2022 e alguns anexos das resoluções 882, 968 e 969 não estão no PDF do DOU; as questões não cobram detalhes desses anexos.
- O sorteio das alternativas é reproduzível por ID (`revisao/chaves/`). A ordem embaralhada é a usada no manifesto.

## 6. Pendências

1. Reconciliar item a item as 17 divergências de gabarito de Flores e conferir os cadernos de Paulista/Jati.
2. Revisão jurídica final das aulas de CTB/CONTRAN antes da publicação.
3. Publicar o curso no admin (etapa separada, fora desta branch).
4. Ajustes cosméticos de extensão de alternativas apontados em `validacao/relatorio-lotes.json` (alertas, não erros).

## 7. Onde olhar primeiro

- `DEMONSTRATIVO_QUESTOES.md`: contagens, cobertura e qualidade.
- `validacao/revisao-cega.json`: concordância e flags da revisão cega.
- `validacao/vinculos.json`: conferência aula–carrossel.
- `validacao/ensaio-importacao.md`: resultado do ensaio.
- `PLANO_EDITORIAL.md`: plano e execução registrada.
