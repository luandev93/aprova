# HANDOFF — Harrison 20e integral concluído

Branch: `content/pmpe-harrison-section-i-complete`

## Estado canônico

A triagem do PDF original em inglês foi concluída para todas as dez seções.

- Total fonte: **1.278 questões**.
- Processadas/classificadas: **1.278/1.278 (100%)**.
- EDITAL-CE: **914**.
- EDITAL-TRANSVERSAL: **13**.
- BONUS: **351**.
- Perdidas/descartadas: **0**.

## Checkpoints

- 071 — Seção I — 156
- 072 — Seção II — 95
- 073 — Seção III — 285
- 074 — Seção IV — 171
- 075 — Seção V — 95
- 076 — Seção VI — 44
- 077 — Seção VII — 118
- 078 — Seção VIII — 95
- 079 — Seção IX — 123
- 080 — Seção X — 96

Consultar `../HARRISON_SOURCE_MANIFEST.md` para o status consolidado e cada diretório `medical-07x` para classificação/figuras da respectiva seção.

## Regra que não pode ser quebrada

Nenhum material fornecido pelo usuário pode ser silenciosamente descartado. O que tiver aderência à matriz PMPE vai para o banco principal; o restante fica em BONUS. Tags transversais não devem causar dupla contagem.

## Próxima fase

Executar a **revisão científica/editorial consolidada** antes de qualquer importação em produção. Prioridades:

1. conferir gabaritos e questões com erros internos/ambiguidade;
2. atualizar recomendações de 2021 para fontes atuais;
3. corrigir tradução usando o PDF inglês como fonte canônica;
4. auditar figuras e painéis associados;
5. deduplicar contra banco existente;
6. reescrever/adaptar itens para formato próprio do APROVA, preservando proveniência e evitando reprodução extensa de texto protegido;
7. gerar artefato importável e promover a PREPARED somente após checks editoriais;
8. revisão final → canário → smoke test → produção, sem quebrar usuários ativos.

## Contadores de produção

Não inferir que as 1.278 questões classificadas estão aprovadas ou publicadas. `CLASSIFIED` é estado editorial de fonte. Recalcular PREPARED/APPROVED a partir dos artefatos efetivamente adaptados e validados.
