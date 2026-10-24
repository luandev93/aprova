# Harrison 20e — revisão científica consolidada final

Data de fechamento científico: 23/10/2026

Branch: `content/pmpe-harrison-section-i-complete`

## Fechamento

O PDF original em inglês foi utilizado como fonte canônica para revisar todas as seções do Harrison Self-Assessment 20e incluídas no projeto APROVA.

- Total final confirmado no PDF: **1.281 questões**.
- Revisadas: **1.281/1.281 (100%)**.
- Perdidas/descartadas: **0**.
- Seções: **10/10 concluídas**.

Foram recuperadas três questões ausentes do inventário inicial: `III-286`, `VI-45` e `VI-46`, elevando o total de 1.278 para **1.281**.

## Correção de contagem editorial

Durante a remediação foi auditada a lista de IDs explicitamente marcada nos documentos científicos. Nas Seções V–X alguns ranges haviam sido contabilizados como um item no subtotal, embora todos os IDs estivessem documentados. A correção está registrada em `harrison-final/COUNT_AUDIT_CORRECTION.md`.

## Distribuição editorial corrigida

| Status | Total |
|---|---:|
| KEEP | **681** |
| MODERNIZE | **444** |
| REPAIR | **20** |
| REBUILD | **135** |
| HISTORICAL_BONUS | **1** |
| **TOTAL** | **1.281** |

### Por seção

| Seção | Questões | KEEP | MODERNIZE | REPAIR | REBUILD | HISTORICAL_BONUS |
|---|---:|---:|---:|---:|---:|---:|
| I | 156 | 76 | 46 | 17 | 16 | 1 |
| II | 95 | 38 | 34 | 0 | 23 | 0 |
| III | 286 | 168 | 85 | 3 | 30 | 0 |
| IV | 171 | 129 | 31 | 0 | 11 | 0 |
| V | 95 | 54 | 30 | 0 | 11 | 0 |
| VI | 46 | 29 | 14 | 0 | 3 | 0 |
| VII | 118 | 52 | 52 | 0 | 14 | 0 |
| VIII | 95 | 38 | 50 | 0 | 7 | 0 |
| IX | 123 | 41 | 73 | 0 | 9 | 0 |
| X | 96 | 56 | 29 | 0 | 11 | 0 |
| **TOTAL** | **1.281** | **681** | **444** | **20** | **135** | **1** |

## Classificação contra o edital

- **917 EDITAL médico**;
- **13 TRANSVERSAL**;
- **351 BONUS**;
- total **1.281**;
- descartadas: **0**.

A classificação de aderência é independente do status científico/editorial.

## Estado da remediação

- `REPAIR`: **20/20 concluídos** em redação própria APROVA.
- `REBUILD`: **135/135 concluídos** em redação própria APROVA.
- `MODERNIZE`: **444/444 concluídos** em redação própria APROVA.
- Total de intervenções obrigatórias: **599/599 (100%)**.
- Estado dos itens transformados: `PREPARED_QA`, não `APPROVED`.

## Próxima etapa do corpus

1. adaptar/copyedit dos **681 KEEP** em redação própria APROVA;
2. adaptar o **1 HISTORICAL_BONUS**;
3. auditar figuras e substituir/recriar dependências problemáticas;
4. deduplicar contra o banco atual;
5. revisar dificuldade, distratores, justificativa e matriz do edital;
6. gerar artefato importável;
7. validar em staging;
8. canário + smoke test;
9. só então considerar produção.

## Segurança

**Produção permanece intocada.**
