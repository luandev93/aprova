# Harrison 20e — correção de contagem da revisão científica

Data: 2026-10-23

Durante a fase de remediação foi feita auditoria dos **IDs explicitamente listados** nos arquivos de revisão científica. Ela identificou dois problemas de contagem:

1. nas Seções V–X, alguns grupos/ranges de `MODERNIZE` haviam sido contados como um único item no subtotal;
2. `VII-115` aparecia simultaneamente em `REBUILD` e no range `VII-111–VII-117` de `MODERNIZE`. Para evitar dupla classificação, prevalece o estado mais restritivo: **REBUILD**.

Nenhuma questão foi perdida. A correção altera apenas subtotais editoriais e a contagem de intervenções únicas.

## Contagens corrigidas e sem sobreposição

| Seção | Total | KEEP corrigido | MODERNIZE corrigido | REPAIR | REBUILD | HISTORICAL_BONUS |
|---|---:|---:|---:|---:|---:|---:|
| I | 156 | 76 | 46 | 17 | 16 | 1 |
| II | 95 | 38 | 34 | 0 | 23 | 0 |
| III | 286 | 168 | 85 | 3 | 30 | 0 |
| IV | 171 | 129 | 31 | 0 | 11 | 0 |
| V | 95 | 54 | 30 | 0 | 11 | 0 |
| VI | 46 | 29 | 14 | 0 | 3 | 0 |
| VII | 118 | **53** | **51** | 0 | 14 | 0 |
| VIII | 95 | 38 | 50 | 0 | 7 | 0 |
| IX | 123 | 41 | 73 | 0 | 9 | 0 |
| X | 96 | 56 | 29 | 0 | 11 | 0 |
| **TOTAL** | **1.281** | **682** | **443** | **20** | **135** | **1** |

## Distribuição global canônica

- KEEP: **682**
- MODERNIZE: **443**
- REPAIR: **20**
- REBUILD: **135**
- HISTORICAL_BONUS: **1**
- TOTAL: **1.281**

Intervenções científicas/editoriais únicas antes do copyedit dos KEEP:

- 443 MODERNIZE + 20 REPAIR + 135 REBUILD = **598**.

`VII-115` foi transformada no lote REBUILD da Seção VII. A presença adicional em `BATCH_020_MODERNIZE_SECTION_VII_PART2.json` é tratada como uma **segunda redação de QA do mesmo source_id**, não como uma questão adicional e não deve ser contada/importada duas vezes.

## Integridade

A classificação de aderência permanece: **917 EDITAL_CE + 13 TRANSVERSAL + 351 BONUS = 1.281**. A correção não altera destino EDITAL/BONUS nem inventário do PDF.

Produção permanece intocada.
