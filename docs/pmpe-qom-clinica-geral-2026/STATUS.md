# Status — PMPE QOM · Clínica Geral

Atualizado em 04/10/2026 · checkpoint 010 · branch `content/pmpe-qom-clinica-geral-2026`.

151 referências: 140 AOCP e 11 IAUPE para lacuna de HP. Todas permanecem sem aprovação. HP tem 11 candidatas, uma anulada; Q33 cultura classificada por conteúdo, e Q36/42/44 requerem revisão de aderência ampla. 111 posições com definitivo pareadas (61 primárias, 50 espelhadas); quatro anuladas no corpus. Dezessete testes.

| Métrica | Estado |
|---|---|
| Matriz | 62 tópicos comparados com texto primário CEPE; NOT_FROZEN |
| Português | BLOCKED_PENDING_OFFICIAL_CONFIRMATION |
| Retificações | INCOMPLETE; consulta CEPE limitada |
| Âncoras verificadas | 0 |
| Aulas / disciplinas concluídas | 0 / 0 |
| Revisões médica, editorial, jurídica, gabarito e anti-reuso | NOT_RUN |
| Defeitos do banco por gravidade | null; banco não auditado |
| Candidate / release | NOT_CREATED / BLOCKED |

[Estado estruturado](status.json) · [Capacidade e cobertura](CAPACITY_REPORT.md) · [Handoff](HANDOFF.md).

## Próximo passo

Confirmar primária/gabarito SES-PE e ler itens 11–15; ampliar HP AOCP e SP/gestão aplicada, revisar aderência IAUPE Q36/42/44 e deduplicar. Resolver Português/retificações PMPE; confirmar primárias PMGO/UFPA antes do marco 1.

## Histórico significativo

| Lote | Entrega |
|---|---|
| 001 | Branch, README, auditoria, SDD, especificação, matriz e método provisório |
| 002 | 50 referências PMGO; definitivo/pareceres primários |
| 003 | 50 posições PMGO pareadas; 40 CE codificadas em passagem preliminar |
| 004 | Validador de corpus e oito testes |
| 005 | 50 referências UFPA; preliminar isolado; dez testes |
| 006 | Anexo PMPE confrontado com CEPE; ED-001/002 também na primária |
| 007 | Definitivo UFPA espelhado pareado; guard de primária; onze testes |
| 008 | SES-PE Sanitarista, cobertura/capacidade e painel atual consolidado |
| 009 | Onze referências HP/cultura IAUPE com caderno/definitivo primários |
| 010 | Corrigida herança de metadados HP; proveniência vinculada à prova e 17 testes |

CI do lote 007: https://github.com/luandev93/aprova/actions/runs/37203825098 . CI deste lote deve ser consultado pelo SHA do checkpoint. `latest_commit`: resolver `git log -1 --format=%H -- docs/pmpe-qom-clinica-geral-2026/STATUS.md`; não gravar SHA autorreferencial.

Toda alteração significativa atualiza STATUS, HANDOFF e status.json no mesmo commit. PASS documental não é aprovação do curso. Aplicação, produção, banco, importação e publicação não alterados.

Checkpoint 010: corpus de outra banca marcado explicitamente, sem participação na calibração AOCP; distribuição atual em CAPACITY_REPORT.

CI lote 008 confirmado success: https://github.com/luandev93/aprova/actions/runs/37204182196 .

## Integridade documental — lote 010

Corrigidos onze registros HP que herdavam descrição do caderno PMGO, subtema renal e marcação de caso clínico. A descrição agora corresponde ao caderno primário IAUPE de 24 páginas; campos clínicos indevidos removidos. Q36/42/44 também explicitam aderência ampla no campo de escopo. Esta correção não aprova questões.

Registro de provas agora fixa IDs, URLs e descrições dos cadernos/gabaritos. O validador compara a proveniência de cada referência e impede sobrescrever flags primárias, tema de outra disciplina ou caso clínico fora de CE. Dezessete testes passam. CI lote 009 confirmado success: https://github.com/luandev93/aprova/actions/runs/37204479236 .
