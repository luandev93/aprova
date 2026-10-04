# Status — PMPE QOM · Clínica Geral

Atualizado em 04/10/2026 · checkpoint 012 · branch `content/pmpe-qom-clinica-geral-2026`.

151 referências; zero verificadas/publicáveis. CE 65, LP 28, GS 32, HP 11, SP 1 e 14 fora do escopo. 111 posições com definitivo pareadas (61 primárias, 50 espelhadas). Mais 40 símbolos SES-PE transcritos de HTML pós-recursos em campos separados, sem final_answer. Seis referências em quarentena por anulação: quatro documentais e duas indicadas pelo espelho textual (SES Q9/Q35), primária pendente. Vinte e um testes.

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

Confirmar PDF/primária e pareceres SES-PE (texto espelhado indica Q9/Q35 anuladas); revisar codificação por número e aderência ampla. Ampliar HP AOCP/SP, resolver Português/retificações PMPE e confirmar primárias PMGO/UFPA antes do marco 1.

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
| 011 | SES-PE reconferida por número; cinco temas recuperados e transcrição pós-recursos isolada |
| 012 | Contagens do painel derivadas do corpus; 21 testes e cronologia primária IAUPE |

## Integridade e validação

21 testes locais passam. O validador confere proveniência, tema/disciplina, estados P1–P13 e todas as contagens do painel. Metadados clínicos indevidos em HP e trocas de números na leitura SES-PE foram corrigidos. Evidências textuais de gabarito ficam separadas do pareamento documental. Estes controles não executam revisão médica, independente ou jurídica.

Último CI confirmado: [lote 011 — success](https://github.com/luandev93/aprova/actions/runs/37205511827). O CI deste checkpoint deve ser consultado pelo SHA. `latest_commit`: resolver `git log -1 --format=%H -- docs/pmpe-qom-clinica-geral-2026/STATUS.md`; não gravar SHA autorreferencial.

Toda alteração significativa atualiza STATUS, HANDOFF e status.json no mesmo commit. Aplicação, produção, banco, importação e publicação não alterados.
