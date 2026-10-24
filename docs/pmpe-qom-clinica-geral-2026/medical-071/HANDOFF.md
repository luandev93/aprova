# HANDOFF — PMPE QOM Clínica Geral — Harrison 20e

Branch de continuidade: `content/pmpe-harrison-section-i-complete`

## Estado fechado

- PDF original em inglês: fonte canônica.
- Inventário: **1.281/1.281**.
- Revisão científica/editorial: **1.281/1.281 (100%)**.
- Questões descartadas/perdidas: **0**.
- Seções: **10/10**.
- Classificação de aderência: **917 EDITAL médico + 13 TRANSVERSAL + 351 BONUS = 1.281**.
- Produção: **intocada**.

## Correções de inventário

- `III-286` recuperada: Seção III = 286.
- `VI-45` e `VI-46` recuperadas: Seção VI = 46.
- Total inicial 1.278 corrigido para **1.281**.

## Distribuição editorial canônica

A auditoria dos IDs explícitos corrigiu subcontagens de MODERNIZE nas Seções V–X e uma sobreposição de `VII-115`. Correção canônica: `harrison-final/COUNT_AUDIT_CORRECTION.md`.

- **682 KEEP**
- **443 MODERNIZE**
- **20 REPAIR**
- **135 REBUILD**
- **1 HISTORICAL_BONUS**
- Soma: **1.281**

### Por seção

- I: 156 — 76 KEEP + 46 MODERNIZE + 17 REPAIR + 16 REBUILD + 1 HISTORICAL_BONUS.
- II: 95 — 38 KEEP + 34 MODERNIZE + 23 REBUILD.
- III: 286 — 168 KEEP + 85 MODERNIZE + 3 REPAIR + 30 REBUILD.
- IV: 171 — 129 KEEP + 31 MODERNIZE + 11 REBUILD.
- V: 95 — 54 KEEP + 30 MODERNIZE + 11 REBUILD.
- VI: 46 — 29 KEEP + 14 MODERNIZE + 3 REBUILD.
- VII: 118 — **53 KEEP + 51 MODERNIZE + 14 REBUILD**; `VII-115` prevalece como REBUILD.
- VIII: 95 — 38 KEEP + 50 MODERNIZE + 7 REBUILD.
- IX: 123 — 41 KEEP + 73 MODERNIZE + 9 REBUILD.
- X: 96 — 56 KEEP + 29 MODERNIZE + 11 REBUILD.

## Remediação concluída

- **20/20 REPAIR** transformados em redação própria APROVA.
- **135/135 REBUILD** reconstruídos em redação própria APROVA.
- **443/443 MODERNIZE únicos** atualizados e transformados em redação própria APROVA.
- Total de intervenções científicas/editoriais únicas: **598/598 (100%)**.
- Estado: `PREPARED_QA`, não `APPROVED`.

Os artefatos estão em `docs/pmpe-qom-clinica-geral-2026/harrison-final/`, batches 001–023. `VII-115` também aparece como variante adicional no Batch 020, mas essa variante não deve ser contada/importada separadamente.

## Regra inviolável

Nada é descartado. Todo item mantém rastreabilidade ao `source_id`. Destinos de aderência: `EDITAL_CE`, `EDITAL_TRANSVERSAL` ou `BONUS`. Não reproduzir extensos trechos literais do Harrison no produto; usar redação própria APROVA.

## Próxima ação exata

1. Adaptar/copyedit dos **682 KEEP** em redação própria APROVA.
2. Transformar `I-153` HISTORICAL_BONUS em item histórico/complementar.
3. Auditar figuras e reconstruir como texto/asset próprio quando necessário.
4. Deduplicar contra banco ativo.
5. Consolidar **1.281 questões** no schema real do importador, com 5 alternativas, uma correta, explicação, dificuldade, tags, destino e rastreabilidade.
6. Validar staging.
7. Canário + smoke test.
8. Produção somente após todos os gates.

## Arquivos canônicos

- `HARRISON_SOURCE_MANIFEST.md`
- `HARRISON_SCIENTIFIC_REVIEW_FINAL.md`
- `harrison-final/COUNT_AUDIT_CORRECTION.md`
- `harrison-final/STATUS.md`
- revisões científicas `medical-071` a `medical-080`
- batches de remediação em `harrison-final/`

## Segurança

Não publicar/importar em produção antes de concluir copyedit dos KEEP, auditoria visual, deduplicação, validação do artefato e canário/smoke test.
