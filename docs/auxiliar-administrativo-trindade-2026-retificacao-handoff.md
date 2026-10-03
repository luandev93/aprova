# HANDOFF DE RETIFICAÇÃO — AUXILIAR ADMINISTRATIVO — TRINDADE/PE 2026

**Criado em:** 29/09/2026.
**Branch:** `content/auxiliar-administrativo-trindade-2026`.
**Commit-base desta retificação:** `5a770bb` (HEAD da branch em 29/09/2026).
**Curso:** `auxiliar-administrativo-trindade-pe-2026`. **Módulo:** `auxiliar-administrativo`.
**Este documento não substitui** `docs/auxiliar-administrativo-trindade-2026-handoff.md`; leia os dois. Este aqui é um ponto de checagem intermediário, escrito depois de uma auditoria de leitura de código feita fora desta branch, para o próximo chat retomar sem reabrir investigação do zero.

---

## 1. Instrução para o novo chat

Esta frente foi deliberadamente separada da frente de Médico Plantonista — Exu/PE 2026 (já publicada em produção) para não misturar escopo. Você tem autorização para trabalhar nesta branch com autonomia: investigar, corrigir, rodar auditorias, commitar. **Não tem** autorização para rodar migration, `content-import` contra produção, ou `is_published=true` sem confirmação explícita do usuário — mesma regra de segurança já documentada em `docs/auxiliar-administrativo-trindade-2026-handoff.md` §3.

Leia antes de mexer em qualquer arquivo:

1. `docs/auxiliar-administrativo-trindade-2026-handoff.md` (handoff original, histórico completo de fases);
2. `docs/auxiliar-administrativo-trindade-2026-plano.md` (checklist fase a fase, muitos itens ainda `PENDENTE`);
3. `docs/auxiliar-administrativo-trindade-2026-release-cloud-shell.md` (runbook de release já escrito, Blocos A–F);
4. este documento.

## 2. Estado real confirmado nesta retificação (lido do código e dos docs da própria branch, não de memória)

- **1.250 questões autoradas** (1.200 tópicas + 50 de calibração), **todas com `review_status = PENDENTE`**, cobrindo os 59/59 tópicos oficiais do edital;
- gate de aprovação global declarado pela própria branch: **0/1.000 questões globalmente validadas** — a meta de 1.000 é uma condição de saída, não o volume bruto produzido;
- randomização de gabarito **já corrigida e auditada**: `content/tools/rebalance-answer-key.mjs` e `content/tools/audit-answer-key-balance.mjs` foram reescritos para Fisher-Yates com salvaguardas anti-ciclo, e os 900+ itens já produzidos foram reauditados (ver `docs/auxiliar-administrativo-trindade-2026-auditoria-gabarito-anti-padrao.md`) — **este item específico está resolvido, não precisa ser refeito**;
- ferramental de release já existe e está documentado: auditoria global (`audit-auxiliar-administrativo-global.mjs`), baseline de produção somente-leitura (`export-production-content-baseline.sh` + `audit-auxiliar-production-baseline.mjs`), builder de manifesto (`build-auxiliar-administrativo-manifest.mjs`), teste isolado (`test-auxiliar-release-isolated.sh`), migration `000026_auxiliar_administrativo_module` com pesos de simulado 20/20/30/30;
- **o próprio `docs/auxiliar-administrativo-trindade-2026-plano.md` (linha 558) já identifica o bloqueio real atual**: rodar `export-production-content-baseline.sh` num ambiente com acesso de leitura ao banco de produção (via túnel IAP, mesmo padrão usado no release de Médico Plantonista) para gerar o baseline real e então rodar a deduplicação semântica contra ele. Isso nunca foi executado — só testado em ambiente isolado.

**Numeração de migration reconciliada em 01/10/2026:** produção está em `27|false`; a `000027` aplicada é `student_payment_status_test`. Essa migration foi incorporada à branch e a migration do Auxiliar foi renumerada para `000028_auxiliar_administrativo_module`. O gate antes da escrita exige `27|false`, módulo ausente e curso ausente; depois da aplicação, exigir `28|false`.

## 3. Bug concreto confirmado nesta retificação — precisa de correção antes de rodar a auditoria global de novo

**Arquivo:** `content/tools/audit-auxiliar-administrativo-global.mjs`, função `normalize()` (linhas 52–59), usada em `assert` de alternativas repetidas (linha 111) e de enunciado duplicado (linha 228 em diante).

```js
function normalize(text) {
  return String(text ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("pt-BR")
    .replace(/[^\p{Letter}\p{Number}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}
```

Essa função remove **todos os diacríticos** e **toda pontuação/símbolo**. Isso é razoável para achar paráfrases duplicadas, mas quebra especificamente os tópicos onde o diacrítico ou a pontuação **são o próprio conteúdo testado**:

- **Português-01 (acentuação gráfica):** duas alternativas como "próximo" e "proximo", ou "está" e "esta", normalizam para o mesmo texto → risco de falso positivo em "alternativas repetidas" (linha 111), ou pior, risco de alguém "corrigir" isso removendo/reescrevendo a alternativa certa achando que é erro de autoria;
- **Português-07 (emprego da crase):** "Vou à escola" e "Vou a escola" normalizam igual (crase é diacrítico em "à");
- **Português-09 (pontuação):** duas alternativas que diferem só por vírgula/ponto normalizam igual, já que todo símbolo é substituído por espaço;
- risco simétrico inverso: como diacrítico e pontuação somem antes da comparação de duplicata de enunciado (linha 228+), dois enunciados genuinamente diferentes só na pontuação/acentuação podem ser tratados como idênticos e um deles descartado por engano.

**Isso não foi confirmado como já tendo causado dano nos 1.200 itens existentes** — não rodei o script nem inspecionei as saídas desta vez, só li a lógica. O próximo passo é: rodar `node content/tools/audit-auxiliar-administrativo-global.mjs` sobre o conteúdo atual, olhar se algum item dos tópicos Português-01/07/09 foi rejeitado ou sinalizado por esse motivo, e então decidir a correção certa (provavelmente: aplicar a comparação normalizada só como sinal auxiliar de paráfrase — não como bloqueio automático — quando o tópico da questão for de acentuação/crase/pontuação, ou comparar também a versão não normalizada antes de assumir duplicata).

## 4. Item reportado em sessão anterior, não reverificado nesta retificação

Uma análise anterior (fora desta sessão de código) caracterizou parte do conteúdo de Conhecimentos Profissionais/Direito Administrativo como tendo indícios de **viés de comprimento no gabarito** (a alternativa correta sistematicamente mais longa que as erradas) e **enunciados genéricos/templados** em alguns lotes. Essa caracterização **não foi reconfirmada linha a linha nesta retificação** — não tenho números atuais para citar com segurança. Antes de agir sobre isso, rode uma auditoria estatística de comprimento (comparar `len(alternativa_correta)` vs. média das erradas, por tópico) e leia uma amostra manual de 15–20 itens dos lotes de Conhecimentos Profissionais para confirmar ou descartar.

## 5. O que fazer, em ordem

1. Investigar e corrigir o bug de `normalize()` (§3) — é o único problema concretamente localizado em código nesta retificação.
2. Rodar `audit-auxiliar-administrativo-global.mjs` sobre os 1.250 itens e ler o relatório completo, não só o `status`.
3. Reconfirmar ou descartar o viés de comprimento e os enunciados genéricos (§4) com números reais.
4. Resolver a colisão de numeração da migration (§2) antes de qualquer aplicação em ambiente real.
5. Só depois disso seguir o runbook já escrito em `docs/auxiliar-administrativo-trindade-2026-release-cloud-shell.md` a partir do Bloco B (baseline real de produção), que é o bloqueio que a própria branch já havia identificado como pendente.

Não pule para o Bloco B sem resolver os itens 1–4: rodar o baseline de produção sobre conteúdo com bug de auditoria não resolvido pode aprovar ou reprovar itens pelo motivo errado.

## 6. Continuidade em 29/09/2026 — retificação executada

- Comparação estrita de alternativas e enunciados no gate corrigida para preservar acento, crase, pontuação e caixa; a normalização ampla continua para triagem lexical. A inspeção dos 1.200 tópicos encontrou um par de comandos idênticos, retificado; nenhum par de alternativas duplicadas sob a igualdade estrita.
- Comparação local contra 8.869 questões versionadas encontrou inicialmente quatro colisões de comandos genéricos, retificados, e 147 pares lexicais >=0,55 envolvendo 43 questões, pendentes de decisão editorial. O item POR-CR-013 tinha instrução incompatível com a resposta defensável e foi corrigido.
- Viés de comprimento confirmado: corretas >1,25 vez a média das erradas em 452/480 itens de Conhecimentos Profissionais e 264/300 de Direito Administrativo. Amostra manual de 18 itens confirmou distratores muitas vezes caricaturais. O gate agora emite razões e IDs e sinaliza REVIEW quando mais da metade de uma disciplina excede 1,25. Relatório: `docs/auxiliar-administrativo-trindade-2026-retificacao-auditoria-2026-09-29.md`.
- Histórico de migrations reconciliado na branch: 000026 de Médico Plantonista, 000027 `student_payment_status_test` (já aplicada em produção) e Auxiliar renumerada para 000028. Runbook revisado.
- **Ainda bloqueado:** reexecutar o script completo no checkout autenticado, revisar os 43 itens lexicais e o viés em CP/DA sem correção mecânica, auditar calibração e fundamentos, obter baseline real read-only de produção e rodar ensaio PostgreSQL isolado. Nenhuma questão foi elevada a VALIDADA (0/1.000). Sem importação, publicação ou deploy.

### Continuação editorial no mesmo dia

Foram reautorados quatro itens de reuso cognitivo (ORT-028, RED-002, CV-005/006) e reforçados seis itens com distratores desequilibrados (ATD-027, PROT-013, TRAM-021, BEM-004, PRES-004/006). A auditoria estrutural por leitura dos 59 JSON confirmou 1.200 itens com IDs únicos, cinco alternativas distintas e uma correta, sem enunciados idênticos. Comparação com 8.869 itens versionados: 0 colisões normalizadas; 136 pares lexicais >=0,55 em 38 itens. O gate de comprimento permanece aberto: CP 448/480 e DA 261/300 acima de 1,25. Script auditado com `node --check`; execução completa no checkout e baseline PostgreSQL de produção seguem pendentes. Ver relatório de 29/09. Status global ainda 0/1.000; sem migration/importação/publicação/deploy.

### Revisão AUX-CP-01 — 29/09/2026

O tópico Atendimento ao público (30/30) recebeu revisão completa das alternativas. Razão média de comprimento da correta caiu 1,968 → 1,039; itens >1,25 caíram 28 → 0. Cinco alternativas distintas e uma correta permanecem 30/30. A Lei 13.460/2017 foi conferida em fonte primária. Revisão independente e baseline real continuam pendentes; os 30 seguem PENDENTE e o gate global 0/1.000. Próximo lote: AUX-CP-02 e demais CP/DA, mantendo relatórios por tópico.

### Revisão AUX-CP-02 — 29/09/2026

Recebimento de documentos (28/28): alternativas de 001–027 revistas, 028 estruturalmente preservada. Razão média da correta caiu 2,228 → 1,007; itens >1,25 caíram 27 → 0. CP-01 + CP-02 perfazem 58 questões revistas por tópico. Seguem PENDENTE, sem promoção global; próxima prioridade CP-03 e demais CP/DA. Nenhuma operação de produção.

### Revisão AUX-CP-03 — 29/09/2026

Protocolo e tramitação (30/30): alternativas reescritas em 28 itens; 013 já havia sido retificado e 028 permanece de assertivas. Razão média 2,321 → 1,037; >1,25: 28 → 0. CP-01–03 somam 88 itens revisados por tópico. Todos continuam PENDENTE e sujeitos à revisão independente; o gate global segue 0/1.000. Próximo tópico: AUX-CP-04. Sem operações no banco.

### Revisão AUX-CP-04 — 29/09/2026

Formulários e requerimentos (22/22): alternativas 001–021 reescritas; 022 de assertivas preservada. Razão média 2,490 → 1,011; itens >1,25: 21 → 0. CP-01–04 agora somam 110 questões revisadas por tópico, todas PENDENTE. Próximo lote: AUX-CP-05; gate global 0/1.000; nenhuma operação em produção.

### Revisão AUX-CP-05 — 29/09/2026

Arquivamento físico e digital (30/30): alternativas reescritas com foco em classificação, recuperação, controle de acesso, preservação e destinação. Razão média 2,235 → 1,033; itens >1,25: 28 → 0. CP-01–05 somam 140 questões revisadas por tópico. Todos os itens seguem PENDENTE, gate global 0/1.000. Próximo tópico: AUX-CP-06; sem migration, importação ou publicação.

### Revisão AUX-CP-06 — 29/09/2026

Controle de entrada, saída e tramitação (26/26): reescritas alternativas dos itens 001–020, 022–024 e 026; 021 e 025 preservados. Razão média 2,470 → 0,981; itens >1,25: 22 → 0. Cinco opções distintas e uma correta em 26/26. CP-01–06 totalizam 166 itens revisados por tópico, todos PENDENTE; gate global 0/1.000. Prosseguir para CP-07, revisão independente e baseline real conforme o runbook. Nenhuma operação de produção.

### Revisão AUX-CP-07 — 29/09/2026

Atendimento telefônico, e-mail e canais institucionais (24/24): alternativas 001–022 e 024 reescritas; 023 de assertivas preservada. Razão média 2,693 → 1,018; itens >1,25: 22 → 0. Estrutura 24/24. CP-01–07 somam 190 questões revisadas por tópico, todas PENDENTE; gate global 0/1.000. Próximo tópico CP-08, mantendo revisão semântica independente e baseline real pendentes. Nenhuma migration, importação ou publicação.

### Revisão AUX-CP-08 — 29/09/2026

Digitação e formatação (20/20): alternativas 001–019 reescritas, 020 de assertivas preservado. Razão média 2,102 → 0,811; >1,25: 17 → 0; estrutura 20/20. CP-01–08 somam 210 questões revisadas por tópico, todas PENDENTE, gate 0/1.000. A razão média baixa também deve ser inspecionada na revisão independente para não criar pista inversa. Próximo tópico CP-09; nenhuma operação de produção.

### Revisão AUX-CP-09 — 29/09/2026

Redação administrativa (26/26): CP-09-001 reautorado para evitar repetição da lista de CP-08-015; alternativas 003–025 reescritas, 002 já revisado e 026 preservado. Razão média 2,206 → 1,049; itens >1,25: 24 → 0. Estrutura 26/26; CP-01–09 somam 236 questões revisadas por tópico, todas PENDENTE, gate 0/1.000. Próximo tópico CP-10. Reexecutar triagem lexical global e revisão semântica independente. Sem ações em produção.

### Revisão AUX-CP-10 — 29/09/2026

Atualização de cadastros (20/20): alternativas 001–018 e 020 reescritas, 019 de assertivas preservado; LGPD art. 6º, V, reconferido em fonte oficial para 017. Razão média 2,653 → 1,079; >1,25: 19 → 0; estrutura 20/20. CP-01–10 somam 256 itens revisados por tópico, ainda PENDENTE, gate 0/1.000. Próximo tópico CP-11. Não houve migration, importação ou publicação.

### Revisão AUX-CP-11 — 29/09/2026

Consulta e lançamento em sistemas (20/20): reautorados 003, 006, 009, 012 e 017 para afastar reuso cognitivo de CP-10; alternativas 001–018 e 020 revisadas, 019 de assertivas preservado. Razão média 3,056 → 1,086; >1,25: 19 → 0; estrutura 20/20. CP-01–11 somam 276 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo tópico CP-12; triagem lexical e revisão semântica independente ainda pendentes. Sem operações em produção.

### Revisão AUX-CP-12 — 29/09/2026

Agendas e reuniões (20/20): alternativas 001–018 reescritas; 019 reautorado para conciliação de ata e planilha em vez de repetir 011; 020 preservado. Razão média 2,757 → 1,119; >1,25: 19 → 0; estrutura 20/20. CP-01–12 somam 296 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo tópico CP-13. Sem operações de produção.

### Revisão AUX-CP-13 — 29/09/2026

Controle de materiais e documentos (18/18): alternativas 001–016 e 018 revistas, 017 de assertivas preservado. Razão média 3,065 → 1,057; >1,25: 16 → 0; estrutura 18/18. CP-01–13 somam 314 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo tópico CP-14; reexecutar auditoria global após lotes e manter revisão independente. Sem operações de produção.

### Revisão AUX-CP-14 — 29/09/2026

Planilhas e controles (24/24): 015 e 024 reautorados para afastar reuso cognitivo; alternativas 001–021 e 023 revistas; 022 de assertivas preservado. Razão média 2,620 → 1,005; >1,25: 22 → 0; estrutura 24/24. CP-01–14 somam 338 itens revisados por tópico, todos PENDENTE; gate 0/1.000. Próximo tópico CP-15. Sem migration, importação ou publicação.

### Varredura transversal de comprimento — 29/09/2026

Leitura dos 59 arquivos / 1.200 tópicos: estrutura íntegra (cinco alternativas distintas e uma correta). CP 136/480, DA 261/300, Informática 107/180 e Português 52/240 ainda acima de 1,25; médias respectivas 1,628 / 2,562 / 1,493 / 1,170. Após CP-01–14 foram encontrados 17 itens de CP com correta <0,80 da média das erradas; revisados em CP-06, 07, 08, 09, 13 e 14. Esses seis arquivos agora têm zero itens fora de 0,80–1,25. É métrica de triagem, não validação editorial. Priorizar CP-15–20 e DA, reexecutar comparação global de reuso e ensaio isolado quando houver checkout. Gate 0/1.000; sem ações em produção.

### Revisão AUX-CP-15 — 29/09/2026

Solicitações internas e externas (22/22): alternativas 001–020 e 022 revistas; 021 preservado. Itens 006, 009, 011–013 e 020 reautorados para diminuir reuso cognitivo. Razão média 2,955 → 1,068; >1,25: 21 → 0; <0,80: 0; estrutura 22/22. CP-01–15 somam 360 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo tópico CP-16; sem migration, importação ou publicação.

### Revisão AUX-CP-16 — 29/09/2026

Conferência de dados (24/24): alternativas 001–020 e 022–024 revistas; 021 preservado; 009, 017 e 023 reautorados para afastar reuso. Razão média 2,948 → 1,068; >1,25: 23 → 0; <0,80: 0; estrutura 24/24. CP-01–16 somam 384 questões revisadas por tópico, todas PENDENTE, gate 0/1.000. Próximo tópico CP-17. Sem ações em produção.

### Revisão AUX-CP-17 — 29/09/2026

Relatórios e levantamentos (24/24): alternativas 001–021, 023 e 024 revistas; 022 preservado; 014, 020, 021 e 023 reautorados. Razão média 2,685 → 1,059; >1,25: 23 → 0; <0,80: 0; estrutura 24/24. CP-01–17 somam 408 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo tópico CP-18. Sem ações em produção.

### Revisão AUX-CP-18 — 29/09/2026

Localização e disponibilização de documentos (20/20): alternativas 001–018 e 020 revistas, 019 preservado; 015 reautorado para contenção de envio restrito. Razão média 3,392 → 1,070; >1,25: 19 → 0; <0,80: 0; estrutura 20/20. CP-01–18 somam 428 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo tópico CP-19. Sem ações em produção.

### Revisão AUX-CP-19 — 29/09/2026

Prazos e demandas (26/26): alternativas 001–023 e 025–026 revistas; 024 preservado. Reautorados 003, 008, 014, 018 e 026. Razão média 3,307 → 1,084; >1,25: 25 → 0; <0,80: 0; estrutura 26/26. CP-01–19 somam 454 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo CP-20, último tópico da disciplina nesta primeira passagem. Sem ações em produção.

### Revisão AUX-CP-20 e fechamento da primeira passagem de CP — 29/09/2026

Rotinas de apoio (26/26): alternativas 001–024 e 026 revistas; 025 preservado; 006, 007, 009 e 013 reautorados. Razão média 3,134 → 1,097; >1,25: 25 → 0; <0,80: 0; estrutura 26/26. **CP-01–20 somam 480/480 questões revisadas por tópico.** Nova varredura dos 20 JSON: média 1,054; zero >1,25, zero <0,80, cinco opções distintas e uma correta em todas; 480 PENDENTE, gate global 0/1.000. Próxima prioridade: Direito Administrativo (300 itens, 261 >1,25 na última leitura), seguida de Informática/Português; depois auditoria global de reuso, revisão independente, baseline real e ensaio isolado. Nenhuma migration, importação ou publicação.

### Revisão AUX-DA-01 — 29/09/2026

Agentes públicos (18/18): alternativas revistas; item 008 atualizado para EC 138/2025 (art. 37, XVI, b, acumulação de professor com outro cargo de qualquer natureza sob condições constitucionais). Razão média 2,248 → 1,062; >1,25: 16 → 0; <0,80: 2 → 0; estrutura 18/18. CP 480 + DA-01 18 = 498 itens revisados por tópico, todos PENDENTE; gate 0/1.000. Próxima DA-02, com revisão jurídica independente indispensável. Sem ações em produção.

### Revisão AUX-DA-02 — 29/09/2026

Atos administrativos (25/25): alternativas 001–024 reescritas, 025 preservado. Leis 9.784/1999 e 4.717/1965 conferidas em fonte oficial. Razão média 2,110 → 1,088; >1,25: 21 → 0; <0,80: 0; estrutura 25/25. CP 480 + DA-01/02 43 = 523 itens revisados por tópico, todos PENDENTE; gate 0/1.000. Próximo DA-03; não houve migration, importação ou publicação.

### Revisão AUX-DA-03 — 29/09/2026

Bens públicos (12/12): alternativas 001–011 revistas, 012 preservado; item 005 reautorado em cenário praça/terreno dominical. Código Civil, arts. 98–103, conferido em fonte oficial. Razão média 1,796 → 1,079; >1,25: 8 → 0; <0,80: 2 → 0; estrutura 12/12. CP 480 + DA-01–03 55 = 535 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo DA-04. Sem ações em produção.

### Revisão AUX-DA-04 — 29/09/2026

Controle da Administração (20/20): alternativas 001–019 revistas, 020 preservado; 015 reautorado para quórum de dois terços do art. 31, § 2º, da Constituição. Arts. 31 e 70–75, inclusive EC 139/2026, conferidos em fonte oficial. Razão média 2,459 → 1,091; >1,25: 18 → 0; <0,80: 0; estrutura 20/20. CP 480 + DA-01–04 75 = 555 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo DA-05. Sem operações em produção.

### Revisão AUX-DA-05 — 29/09/2026

Fiscalização e gestão de contratos (20/20): alternativas 001–019 revistas, 020 preservado; arts. 117–121 e 140 da Lei 14.133/2021 conferidos. Razão média 2,785 → 1,125; >1,25: 19 → 0; <0,80: 0; estrutura 20/20. CP 480 + DA-01–05 95 = 575 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo DA-06 (improbidade). Sem migration, importação ou publicação.

### Revisão AUX-DA-06 — 29/09/2026

Improbidade administrativa (20/20): alternativas 001–019 revistas, 020 preservado; Lei 8.429/1992 atualizada conferida em fonte oficial. Razão média 2,780 → 1,143; >1,25: 19 → 0; <0,80: 0; estrutura 20/20. CP 480 + DA-01–06 115 = 595 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo DA-07. Sem migration, importação ou publicação.

### Revisão AUX-DA-07 — 29/09/2026

Licitações e contratos (35/35): alternativas 001–034 revistas, 035 preservado; Lei 14.133/2021 conferida em fonte oficial. Razão média 2,440 → 1,091; >1,25: 27 → 0; <0,80: 4 → 0; estrutura 35/35. CP 480 + DA-01–07 150 = 630 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo DA-08. Sem migration, importação ou publicação.

### Revisão AUX-DA-08 — 29/09/2026

Poder de polícia (18/18): alternativas 001–017 revistas, 018 preservado; CTN, arts. 77–78, conferido. Razão média 3,055 → 1,089; >1,25: 17 → 0; <0,80: 0; estrutura 18/18. **DA-01–08: 168 itens revisados por tópico**; CP 480 + DA 168 = 648, todos PENDENTE, gate 0/1.000. Próximo tópico: DA-09 (Poderes administrativos); depois demais tópicos de DA, Informática e Português, triagem global de reuso e revisão independente. Sem migration, importação ou publicação.

### Revisão AUX-DA-09 — 29/09/2026

Poderes administrativos (22/22): alternativas 001–019 e 021–022 revistas, 020 preservado. Itens 004, 011, 013, 014, 018 e 019 ganharam cenários ou novo foco para reduzir sobreposição com DA-08; CTN art. 78 conferido. Razão média 2,727 → 1,111; >1,25: 21 → 0; <0,80: 0; estrutura 22/22. CP 480 + DA-01–09 190 = 670 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo DA-10. Sem migration, importação ou publicação.

### Revisão AUX-DA-10 — 29/09/2026

Princípios da Administração (24/24): alternativas 001–022 e 024 revistas, 023 preservado; CF art. 37 e Lei 9.784/1999 art. 2º conferidos. Razão média 2,554 → 1,074; >1,25: 21 → 0; <0,80: 0; estrutura 24/24. CP 480 + DA-01–10 214 = 694 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Atenção ao reuso semântico de publicidade/promoção pessoal em 003/007/020. Próximo DA-11. Sem ações em produção.

### Revisão AUX-DA-11 — 29/09/2026

Prescrição e decadência (17/17): alternativas 001–015 e 017 revistas, 016 preservado. Leis 9.784/1999 e 9.873/1999 conferidas. Razão média 2,243 → 1,060; >1,25: 13 → 0; <0,80: 0; estrutura 17/17. CP 480 + DA-01–11 231 = 711 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Sinalizar 006/017 por sobreposição cognitiva. Próximo DA-12. Sem ações em produção.

### Revisão AUX-DA-12 — 29/09/2026

Responsabilidade civil do Estado (18/18): alternativas 001–015 e 017–018 revistas, 016 preservado; 012 reautorado com terceiro não usuário de concessionária (CF art. 37, § 6º, Tema 130 STF). Razão média 2,167 → 1,056; >1,25: 15 → 0; <0,80: 0; estrutura 18/18. CP 480 + DA-01–12 249 = 729 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Sinalizar reuso sobre regresso em 003/010/015/017. Próximo DA-13. Sem ações em produção.

### Revisão AUX-DA-13 — 29/09/2026

Sanções e processo sancionador (17/17): alternativas 001–015 e 017 revistas, 016 preservado; Lei 14.133/2021 arts. 156–158 conferida. Razão média 2,804 → 1,105; >1,25: 16 → 0; <0,80: 0; estrutura 17/17. CP 480 + DA-01–13 266 = 746 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo DA-14. Sem ações em produção.

### Revisão AUX-DA-14 — 29/09/2026

Tribunais de Contas (14/14): alternativas 001–012 e 014 revistas, 013 preservado; CF arts. 31 e 70–75, EC 139/2026, conferidos. Razão média 3,196 → 1,139; >1,25: 13 → 0; <0,80: 0; estrutura 14/14. CP 480 + DA-01–14 280 = 760 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Verificar sobreposição com DA-04. Próximo DA-15, último da disciplina. Sem ações em produção.

### Revisão AUX-DA-15 e primeira passagem de Direito Administrativo — 29/09/2026

Processo administrativo (20/20): alternativas 001–019 revistas, 020 preservado; Lei 9.784/1999 conferida. Razão média 3,109 → 1,102; >1,25: 17 → 0; <0,80: 0; estrutura 20/20. **DA-01–15: 300/300 questões revisadas por tópico. CP 480 + DA 300 = 780 itens**, todos PENDENTE, gate 0/1.000. Próxima disciplina Informática (180), depois Português (240), triagem global de reuso, revisão independente, baseline e ensaio isolado. Sem migration, importação ou publicação.

Verificação agregada após DA-15: 15 JSON, 300 itens PENDENTE, razão média 1,094, nenhum fora de 0,80–1,25, cinco opções distintas e uma correta em todos. A auditoria global executável ainda depende de checkout/ambiente; não houve validação semântica independente.

### Revisão AUX-INF-01 — 29/09/2026

Edição de texto (16/16): alternativas 002, 003, 014–016 revistas; demais preservadas. Recursos Word conferidos no suporte Microsoft. Razão média 1,139 → 1,040; >1,25: 4 → 0; <0,80: 1 → 0; estrutura 16/16. CP 480 + DA 300 + INF-01 16 = 796 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo INF-02. Sem ações em produção.

### Revisão AUX-INF-02 — 29/09/2026

Armazenamento em nuvem (8/8): alternativas 001, 002, 004, 006 e 008 revistas; demais preservadas. OneDrive conferido no suporte Microsoft. Razão média 1,424 → 1,067; >1,25: 5 → 0; <0,80: 0; estrutura 8/8. CP 480 + DA 300 + INF-01/02 24 = 804 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo INF-03. Sem ações em produção.

### Revisão AUX-INF-03 — 29/09/2026

Backup (10/10): alternativas 001, 002, 005, 006, 009 e 010 revistas; demais preservadas. Referências Microsoft/CISA conferidas. Razão média 1,406 → 1,124; >1,25: 6 → 0; <0,80: 0; estrutura 10/10. CP 480 + DA 300 + INF-01–03 34 = 814 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo INF-04. Sem ações em produção.

### Revisão AUX-INF-04 — 29/09/2026

Hardware e software (10/10): alternativas 002, 004–007, 009 e 010 revistas; demais preservadas. Erro tipográfico em 006 corrigido; conceitos IBM/Microsoft conferidos. Razão média 1,725 → 1,132; >1,25: 7 → 0; <0,80: 0; estrutura 10/10. CP 480 + DA 300 + INF-01–04 44 = 824 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo INF-05. Sem ações em produção.

### Revisão AUX-INF-05 — 29/09/2026

Correio eletrônico (10/10): alternativas 001–003, 005, 006 e 008–010 revistas; 004/007 preservadas. Outlook e protocolos conferidos em fontes Microsoft. Razão média 1,653 → 1,048; >1,25: 8 → 0; <0,80: 0; estrutura 10/10. CP 480 + DA 300 + INF-01–05 54 = 834 itens revisados por tópico, todos PENDENTE, gate 0/1.000. O item 009 foi depois reautorado para o risco de Responder a Todos por destinatário em Cco; explicação atualizada. Triagem global ainda pendente. Próximo INF-06. Sem ações em produção.

### Revisão AUX-INF-06 — 29/09/2026

Planilhas eletrônicas (18/18): alternativas 004–007, 009, 011, 014 e 017 revistas; demais preservadas. Fórmulas e recursos conferidos no suporte Microsoft. Razão média 1,323 → 1,049; >1,25: 8 → 1 (003, diferença inevitável entre tokens curtos `$A$1` e referências relativas/mistas); <0,80: 1 → 0; estrutura 18/18. CP 480 + DA 300 + INF-01–06 72 = 852 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo INF-07. Sem ações em produção.

### Revisão AUX-INF-07 — 29/09/2026

Formatação de documentos (12/12): alternativas 001, 002, 004–006, 009–010 e 012 revistas; 012 reautorado para atualização de sumário automático. Suporte Microsoft conferido. Razão média 1,215 → 1,005; >1,25: 7 → 0; <0,80: 1 → 0; estrutura 12/12. CP 480 + DA 300 + INF-01–07 84 = 864 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo INF-08. Sem ações em produção.

### Revisão AUX-INF-08 — 29/09/2026

Internet e navegadores (10/10): alternativas 001, 002 e 004–010 revistas, 003 preservado; suporte Edge conferido. Razão média 1,834 → 1,101; >1,25: 8 → 0; <0,80: 1 → 0; estrutura 10/10. CP 480 + DA 300 + INF-01–08 94 = 874 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo INF-09. Sem ações em produção.

### Revisão AUX-INF-09 — 29/09/2026

Segurança da informação (14/14): alternativas 001, 003–008 e 012–014 revistas; demais preservadas. Referências NIST/CISA conferidas. Razão média 1,445 → 1,053; >1,25: 10 → 0; <0,80: 0; estrutura 14/14. CP 480 + DA 300 + INF-01–09 108 = 888 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo INF-10. Sem ações em produção.

### Revisão AUX-INF-10 — 29/09/2026

Windows (18/18): alternativas 001, 002, 006, 008, 010–013 e 016–017 revistas; 017 reautorado para alternar usuário. Suporte Microsoft conferido. Razão média 1,487 → 1,044; >1,25: 10 → 0; <0,80: 0; estrutura 18/18. CP 480 + DA 300 + INF-01–10 126 = 906 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo INF-11. Sem ações em produção.

### Revisão AUX-INF-11 — 29/09/2026

Software de apresentação (8/8): alternativas 001, 004–006 revistas; demais preservadas. Suporte PowerPoint conferido. Razão média 1,061 → 1,061; >1,25: 2 → 0; <0,80: 2 → 0; estrutura 8/8. CP 480 + DA 300 + INF-01–11 134 = 914 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo INF-12. Sem ações em produção.

### Revisão AUX-INF-12 — 29/09/2026

Teclas de atalho (12/12): 006–008 e 010–012 reautorados para atalhos diferentes dos já cobrados em INF-10; suporte Microsoft conferido. Razão média 1,081 → 1,043; >1,25: 3 → 0; <0,80: 0; estrutura 12/12. CP 480 + DA 300 + INF-01–12 146 = 926 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo INF-13. Sem ações em produção.

### Revisão AUX-INF-13 — 29/09/2026

Periféricos (8/8): alternativas 002–007 revistas; scanner/OCR e fila de impressão conferidos em fontes Microsoft/HP. Razão média 1,906 → 1,109; >1,25: 6 → 0; <0,80: 0; estrutura 8/8. CP 480 + DA 300 + INF-01–13 154 = 934 itens revisados por tópico, todos PENDENTE, gate 0/1.000. Próximo INF-14. Sem ações em produção.


### Retomada e fechamento da primeira passagem de Informática — 01/10/2026

INF-14 (14/14) e INF-15 (12/12) lidos e retificados. INF-14: alternativas 001–002 e 004–014 revistas; 003 preservado; cenários difíceis 011–014 reforçados. Razão média 1,908 → 0,989; >1,25: 12 → 0; <0,80: 0. INF-15: alternativas 001–010 e 012 revistas; 011 teve assertivas/comentário reforçados; 008–012 ganharam distinções de verificação, propagação, contenção e recuperação. Razão média 2,016 → 1,074; >1,25: 11 → 1 (004: nomes técnicos curtos, sem alongamento artificial); <0,80: 0. IDs, posições dos gabaritos e dificuldades preservados. Microsoft/NIST/CISA conferidos. **CP 480 + DA 300 + INF 180 = 960/1.200 itens na primeira passagem**, todos PENDENTE, gate 0/1.000. Restam Português (240), calibração/fundamentos, decisões de reuso, revisão final, baseline real e ensaio isolado.

Auditoria global executada em Node 24.19.0: 59 arquivos / 1.200 tópicas / 50 calibração; baseline de 8 manifestos e 6 bancos de desafio, total 8.869; zero colisões exatas, 127 pares lexicais >=0,55, status REVIEW. Baseline local reconstruído dos blobs do commit 2375b9217c7b001a550419472f3081b76f057d47 por projeção fiel de IDs/enunciados (campos usados pelo comparador); não é exportação PostgreSQL nem revisão dos distratores legados. CP: média 1,054, zero >1,25; DA: 1,094, zero >1,25; INF: 1,057, dois sinais (referência literal INF-06-003 e nomes em INF-15-004); POR: 1,170, 52 sinais. Nenhuma migration, importação, publicação ou deploy desta frente.


### Revisão AUX-POR-01 — 01/10/2026

Acentuação gráfica (18/18) lida. Retificados 001–003, 006–007, 010–012, 014–015 e 017–018; preservados 004–005, 008–009, 013 e 016. 001 explicita o tempo verbal para evitar ambiguidade temporal; 007 elimina grafia caricatural e referência incorreta/fixa de gabarito no comentário; 012 deixa de fornecer no enunciado a alternativa a ser copiada. 006 combina hífen/hifens, Piauí e feiura; 010 distingue hiato após ditongo em oxítona/paroxítona; 015 foi reautorado para juiz/juízes; 017 combina duas justificativas e 018 trata derivação em -mente/-zinho. Acordo Ortográfico conferido na norma atualizada da Câmara (Decreto 6.583/2008, bases VIII–XIII): https://www2.camara.leg.br/legin/fed/decret/2008/decreto-6583-29-setembro-2008-581372-normaatualizada-pe.html . Razão média 1,027 → 1,067; >1,25: 1 → 0; <0,80: 2 → 0. IDs, dificuldades e posições de resposta preservados; estrutura íntegra, todos PENDENTE. **978/1.200 itens na primeira passagem; restam 222.** Próximo AUX-POR-02. Verificar sobreposição cognitiva de regras de hiato em 010/011 na triagem final; zero promoção global. Nenhuma ação em produção.

Auditoria global reexecutada após POR-01: REVIEW; 0 colisões exatas e 127 pares lexicais >=0,55; saída completa em docs/auxiliar-administrativo-trindade-2026-retificacao-global-2026-10-01.json. A aprovação semântica e contra produção permanece pendente.


### Revisão AUX-POR-02 — 01/10/2026

Análise e interpretação de textos (42/42) lida. Preservados 003, 021, 040 e 042; demais 38 itens retificados em alternativas, comentários e/ou enunciados. Itens difíceis 010, 013, 017, 025, 028, 031, 034, 038 e 041 reforçados com combinação de restrições, universos, finalidade/resultado, condição/exceção e limites de inferência. 013 foi reautorado para recomendação condicionada e decisão pendente, afastando repetição de causalidade; 034 distingue queda absoluta de dúvidas (100→60), aumento da razão dúvidas/atendimentos (50%→60%) e ausência de causa exclusiva comprovada; 007 elimina repartição 20/20 não informada; 012 não presume que o canal indicado no portal seja o próprio portal; 030 distingue percentual, pontos percentuais e volume absoluto. Distratores próximos do conteúdo substituem fatos aleatórios ou contradições caricaturais. Razão média 1,519 → 1,018; >1,25: 25 → 0; <0,80: 0 → 0. IDs, dificuldades e posições dos gabaritos preservados; 42/42 com cinco alternativas distintas e uma correta marcada, todos PENDENTE. **1.020/1.200 questões na primeira passagem; restam 180.** Próximo AUX-POR-03. Auditoria global: REVIEW, zero colisões exatas e 127 pares lexicais >=0,55. Revisão semântica global, calibração/fundamentos, baseline PostgreSQL e ensaio isolado permanecem pendentes. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-03 — 01/10/2026

Coerência textual (22/22) lida e retificada. Corrigido erro factual em 006: a versão anterior classificava como contraditórias as afirmações “nenhum recebido”/“todos os recebidos protocolados”, que podem coexistir com conjunto vazio; o distrator agora explicita três recebimentos no mesmo dia. 001 delimita disponibilidade dos anexos; 004 explicita partição exclusiva/exaustiva; 005 distingue queda em cada passagem de queda somente no saldo; 009 combina fluxo com regularização de pedido incompleto; 011 preserva a incerteza sobre qual registro divergiu; 012 trata avaliação e continuidade sem encerramento previamente definido; 013 distingue recebimento e análise em datas diferentes; 016 aproxima distratores por erros de implicação/quantificação; 018 usa assuntos administrativos próximos para unidade temática; 020 distingue condição necessária de suficiente. 002/008 especificam a relação discursiva pedida, evitando rejeitar continuações que seriam possíveis sob outra relação. Razão média 1,492 → 1,001; >1,25: 11 → 0; <0,80: 4 → 0. IDs, dificuldades e posições de gabarito preservados; todos PENDENTE, estrutura 22/22 íntegra. **1.042/1.200 na primeira passagem; restam 158.** Próximo AUX-POR-04 (coesão). Triagem transversal ainda deve decidir sobre COER-022/INTERP-034 e outras operações próximas; a leitura por tópico não certifica unicidade cognitiva. Auditoria global: REVIEW; zero colisões exatas e 127 pares lexicais >=0,55. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-04 — 01/10/2026

Coesão textual (24/24) lida; 18 itens retificados, preservados 001–003, 011, 017 e 019. Eliminados distratores sem sentido em 004, 007, 014, 018 e 021; 024 corrige explicação com letra de gabarito errada e fixa. 005 exige acompanhar duas retomadas; 006 combina concordância do possessivo, ambiguidade e explicitação do possuidor; 009 preserva emissor/destinatário ao esclarecer o titular do acesso; 012 distingue correlação aditiva de causalidade/oposição; 015 combina referente e elipse verbal; 018 compara condição e ordem temporal, com ajuste de flexão explícito; 020 distingue contraste, conclusão e sequência sem declarar um conectivo universalmente impossível; 022 explicita retomada do conjunto de ações; 023 exige preservar causa e concessão. Razão média 1,248 → 0,992; >1,25: 9 → 0; <0,80: 3 → 1 (019: nomes próprios curtos, mantidos sem alongamento artificial). IDs, dificuldades e posições de gabarito preservados, estrutura 24/24 íntegra, todos PENDENTE. **1.066/1.200 na primeira passagem; restam 134.** Próximo AUX-POR-05. Auditoria global reexecutada: REVIEW, zero colisões exatas e 127 pares lexicais >=0,55 contra 8.869 enunciados versionados. Revisão transversal de reuso cognitivo, calibração/fundamentos, baseline PostgreSQL e ensaio isolado seguem pendentes. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-05 — 01/10/2026

Concordância nominal (26/26) lida; retificados 006, 009–013 e 018–024, com aula revista. 013 deixa de rejeitar indiscriminadamente a concordância do adjetivo adnominal com o nome mais próximo; exige explicitamente plural para qualificar ambos. 023 foi reautorado porque “Segue anexo ao processo o ofício e a certidão”, antes marcado errado, admite concordância por proximidade com verbo/predicativo antepostos. A aula distingue essas construções e corrige a ordem pouco natural de “servidores próprios”. 006 remove flexões inventadas; 010 separa núcleo do complemento; 011 distingue número de gênero em “quite”; 018 usa referentes de números diferentes em “tal... qual”; 019 combina horário, advérbio e numeral; 020 combina valor e flexão de “só”; 021 avalia duas intervenções do revisor; 022 combina intensidade e agradecimento coletivo; 024 relaciona determinantes e predicativos. Fontes primárias conferidas: Manual de Redação da Câmara, seção 6.2.1.3, p. 139 (https://bd.camara.leg.br/bd/bitstream/handle/bdcamara/5684/manual_redacao.pdf), texto recuperado na busca apesar da indisponibilidade do download; Manual de Redação da Agência Senado/Jornal do Senado, verbete Concordância nominal (https://www2.senado.leg.br/bdsf/bitstream/handle/id/101978/manual_redacao_agencia.pdf), e FUNAG, Concordância verbal (https://funag.gov.br/manual/index.php?title=Concord%C3%A2ncia_verbal). Razão média 1,003 → 1,005; zero itens fora de 0,80–1,25 antes/depois. IDs, dificuldades e posições de resposta preservados, 26/26 com cinco alternativas distintas e uma correta marcada, todos PENDENTE. **1.092/1.200 na primeira passagem; restam 108.** Próximo AUX-POR-06. Auditoria global: REVIEW, zero colisões exatas e 127 pares lexicais >=0,55. A revisão por tópico não substitui a validação semântica global nem o baseline PostgreSQL. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-06 — 01/10/2026

Concordância verbal (28/28) lida; retificados 002, 008, 010–011, 015–017 e 019–028, com aula revista. 002/008 removem explicações com letras trocadas; alternativas corretas preservam a análise do núcleo sem pista inversa de comprimento. 011 contrapõe locuções com haver/existir; 015 contrapõe indeterminação e passiva; 016 inclui as duas concordâncias admitidas em expressão partitiva; 019 distingue relógio sujeito de horas sujeito; 021 delimita leitura plural do grupo em “um dos que”, sem condenar o singular de modo absoluto; 022 inclui a concordância de “quem” com o antecedente; 024 elimina erro de gate que tratava futuro do pretérito singular como erro de concordância; 025 combina correlação aditiva e revisão de auxiliar/particípio; 026 combina 1h30, 2h e meio-dia; 027 aceita terceira e primeira pessoa do plural com “quais de nós”; 028 combina três quantidades aproximadas. Fontes primárias: FUNAG/Senado, Concordância verbal (https://funag.gov.br/manual/index.php?title=Concord%C3%A2ncia_verbal); Incaper, Manual Editorial, capítulo 11 (https://manual-editorial.incaper.es.gov.br/capitulo_onze.htm); Manual de Redação Oficial do Poder Executivo do RS, pp. 66–67 (https://apers.rs.gov.br/upload/arquivos/202401/26090139-2024-manual-de-redacao-oficial-do-poder-executivo-do-rs-176p.pdf), trechos recuperados por busca. Razão média 0,983 → 1,027; >1,25: 0 → 0; <0,80: 2 → 0. IDs, dificuldades e posições de resposta preservados; estrutura 28/28 íntegra, todos PENDENTE. **1.120/1.200 na primeira passagem; restam 80.** Próximo AUX-POR-07. Auditoria global: REVIEW, zero colisões exatas e 127 pares lexicais >=0,55. Ainda pendentes validação transversal, calibração/fundamentos, baseline PostgreSQL e ensaio isolado. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-07 — 01/10/2026

Emprego da crase (28/28) lido; 21 itens retificados, preservados 002–003, 005, 008–009, 020 e 026. 017 corrige questão com alternativa também defensável: não se pode proibir “à distância” sem medida especificada, conforme Manual do Senado; aula complementada. 004 passa a pagamento parcelado, evitando “relatório entregue a prazo”; 010 substitui grafias caricaturais por análise do artigo no topônimo; 012 distingue proporção e causa; 013 contrasta palavras repetidas e locução “à frente de”; 014 trata expressão feminina subentendida antes de nome masculino, também incorporada à aula. 015/019/023–025 distinguem regências, objeto direto, locução e infinitivo; 021 combina três expressões; 022 delimita o emprego sem artigo de “casa” e o contrapõe à casa especificada e ao objeto de “vender”; 027 mantém três correlações de intervalos; 028 combina demonstrativo, hora e infinitivo. Fontes primárias: Senado, verbetes Crase (https://www12.senado.leg.br/manualdecomunicacao/estilos/crase), À distância/à distância de (https://www12.senado.leg.br/manualdecomunicacao/estilos/a-distancia-a-distancia-de) e À medida que/na medida em que (https://www12.senado.leg.br/manualdecomunicacao/estilos/a-medida-que-na-medida-em-que); FUNAG, Vocabulário e dúvidas frequentes (https://www.funag.gov.br/manual/index.php?title=Vocabul%C3%A1rio_e_d%C3%BAvidas_frequentes). Razão média 0,989 → 1,012; zero itens fora de 0,80–1,25. IDs, dificuldades e posições de resposta preservados; estrutura 28/28 íntegra, todos PENDENTE. **1.148/1.200 na primeira passagem; restam 52.** Próximo AUX-POR-08. Auditoria global: REVIEW, zero colisões exatas e 58 pares lexicais >=0,55. Seguem pendentes a triagem transversal de reuso, calibração/fundamentos, validação editorial, baseline PostgreSQL e ensaio isolado. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-08 — 01/10/2026

Ortografia oficial (28/28) lida; 21 itens retificados, preservados 002, 004–005, 015–016 e 027–028. 001/003/006/008 substituem formas artificiais por confusões de grafia mais próximas; 007 delimita substantivo para distinguir “análise” de “analise”, forma verbal válida. 009–014 combinam fronteiras de prefixos, vogais iguais/diferentes, “h”, duplicação de “s” e exceção de “co-”; 017 explica a condição anterior de “ex-”; 018 combina “vice-” com prefixos tônicos. 019 elimina encadeamento ambíguo de dois “porque”; 020 delimita a pergunta pelo sentido de “por qual motivo”; 021 combina os quatro porquês e plural substantivo; 022 reúne censo/senso/cessão; 023 aproxima distratores pela confirmação/correção de dois atos; 024 exige forma e justificativa de iminente/eminente; 025 combina mês/dia/instituição em texto corrido; 026 avalia três regras de prefixação. Aula diferencia formação com “bem” de comportamento geral de prefixos, inclui prefixos tônicos e substantivo plural “porquês”. Fontes primárias: Acordo Ortográfico, bases XV, XVI e XIX, norma atualizada da Câmara (https://www2.camara.leg.br/legin/fed/decret/2008/decreto-6583-29-setembro-2008-581372-normaatualizada-pe.html) e FUNAG, Uso do por que/por quê/porque/porquê (https://funag.gov.br/manual/index.php?title=Uso_do_por_que/por_qu%C3%AA/porque/porqu%C3%AA). Razão média 0,973 → 1,002; zero itens fora de 0,80–1,25. IDs, dificuldades e posições de resposta preservados; estrutura 28/28 íntegra, todos PENDENTE. **1.176/1.200 na primeira passagem; restam 24.** Próximo AUX-POR-09. Auditoria global: REVIEW, zero colisões exatas e 44 pares lexicais >=0,55. Validação global, calibração/fundamentos, baseline PostgreSQL e ensaio isolado seguem pendentes. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-09 e fechamento da primeira passagem tópica — 01/10/2026

Pontuação (24/24) lida; 17 itens retificados, preservados 001–003, 008–010 e 016. 004 corrige exemplo incompleto com “isto é”, que agora introduz reformulação. 005–007/013 substituem sinais soltos/frases truncadas por distratores próximos; 011 usa aposto nominal; 012 fixa o horário solicitado sem condenar outras posições possíveis dos parênteses; 014 exige adequação global, incluindo sujeito/verbo. 015 distingue hesitação de supressão em citação; 017 pede ponto e vírgula sem condenar toda coordenação por vírgula; 018 combina omissões nominal/verbal; 019 avalia oração explicativa e intercalação; 020 põe “porém” efetivamente intercalado e distingue oposição/consequência; 021 delimita dez documentos e recorte restritivo de quatro; 022 fixa convenção de fala citada; 023 combina oração reduzida e conector intercalado; 024 fixa alcance da informação explicativa. Aula revista. Fontes primárias: FUNAG, Vírgula (https://funag.gov.br/manual/index.php?title=V%C3%ADrgula) e Citações (https://funag.gov.br/manual/index.php?title=Cita%C3%A7%C3%B5es); Senado, Vírgula (https://www12.senado.leg.br/manualdecomunicacao/estilos/virgula). Razão média 1,131 → 1,011; >1,25: 6 → 0; <0,80: 0 → 0. IDs, dificuldades e posições de resposta preservados; estrutura 24/24 íntegra, todos PENDENTE.

**Primeira passagem por tópico concluída: 1.200/1.200 = CP 480 + DA 300 + INF 180 + POR 240. A retificação não está concluída: continuam 1.250 PENDENTE e 0/1.000 globalmente validadas.** Auditoria global reexecutada: 59 tópicos / 1.200 tópicas / 50 calibração; REVIEW, zero colisões exatas e 44 pares lexicais >=0,55 contra 8.869 enunciados versionados. Próximos passos: revisar calibração/fundamentos; decidir candidatos lexicais e reuso cognitivo transversal; revisão editorial final; baseline PostgreSQL somente-leitura e ensaio isolado conforme seção 5. Baseline local continua projeção dos blobs, não exportação do banco. Nenhuma migration/importação/publicação/deploy.


### Revisão das 50 questões de calibração — 01/10/2026

Leitura completa 50/50; 38 itens ajustados (CP 15, DA 13, INF 7, POR 3). CP-015 corrige comentário de atendimento que não correspondia ao relatório numérico; POR-005 corrige comentário com letra de resposta trocada, sem manter referência fixa à letra. Distratores de CP/DA/Word/Excel/phishing/ransomware aproximados do conteúdo. CP-010 distingue previsão de retorno externo de garantia; CP-014/015 delimitam universos de contagem. DA reconferida em CF/1988, Leis 9.784/1999, 14.133/2021 e 8.429/1992 compilada, CTN e Código Civil; fonte de poder hierárquico especificada como apostila ENAP e presunção relativa complementada por artigo da AGU. INF-006 passa a avaliar propagação da exclusão no OneDrive; INF-009 delimita mecanismo de extorsão sem declarar categorias de malware mutuamente exclusivas. POR-003 deixa de equiparar decisão administrativa inadequada a incoerência textual, explicitando a finalidade da continuação; POR-010 exige limites de inferência causal.

Razão média correta/média das erradas: CP 1,347→0,994; DA 1,183→1,056; INF 1,089→1,024; POR 1,102→1,059. Itens >1,25 caem de 16 para 1 (DA-001: termos jurídicos curtos, sem alongamento artificial); nenhum <0,80. IDs, dificuldades, posições dos gabaritos e referências históricas de inspiração preservados. Estrutura 50/50: cinco alternativas distintas e uma correta marcada; 15 fácil / 20 média / 15 difícil; dez respostas por letra. Os 50 continuam PENDENTE e não importáveis. Conferir fundamentos não comprova a atribuição estilística dos cadernos históricos nem substitui revisão independente.

Auditoria global local reexecutada com sucesso: 59 tópicos, 1.200 tópicas, 50 calibração, zero colisões exatas e 44 pares lexicais >=0,55 contra 8.869 enunciados versionados; status REVIEW. Primeira passagem editorial cobre agora 1.250/1.250 itens; aprovação global continua 0/1.000. Próximo: decidir os 44 pares lexicais e reuso cognitivo transversal, revisão final, baseline PostgreSQL somente-leitura e ensaio isolado. Nenhuma migration, importação, publicação ou deploy.


### Triagem dos 44 pares e reuso transversal — 01/10/2026

Conferidos enunciados, alternativas e comentários de oito blobs integrais (hashes e evidência por par em docs/auxiliar-administrativo-trindade-2026-retificacao-triagem-2026-10-01.json; síntese no .md correspondente). Os 44 pares envolvem 15 IDs: 42 mantidos com regra/operação distinta; dois ligados a CV-012 motivaram reautoria para intervenção mínima em locução temporal e preservação da oração seguinte. A comparação deixa de ser apenas reconhecimento de frase com prazo diferente. COER-022 também reautorado na triagem interna para hierarquia textual de critérios, afastando contagem/taxa já exigida por INTERP-034. IDs, dificuldades e posições dos gabaritos preservados.

Auditoria reexecutada: zero colisões exatas e 42 pares lexicais >=0,55; estrutura 1.200 tópicas + 50 calibração íntegra. Gate continua REVIEW, sem regra de exclusão automática de candidatos mantidos. A decisão documentada dos pares não certifica a ausência de reuso fora desse conjunto. Primeira passagem editorial 1.250/1.250; aprovação global 0/1.000, todos PENDENTE. Continuam pendentes revisão transversal independente, baseline PostgreSQL real somente-leitura e ensaio isolado. Nenhuma migration, importação, publicação ou deploy.


## Marco de fechamento local da retificação — 01/10/2026

- HEAD validado nesta etapa: `99677b83fcc8e9a385d7785f22509afdc05f4232`.
- Primeira passagem editorial concluída: **1.250/1.250** itens (1.200 tópicos + 50 calibração).
- Auditoria editorial estrita: **PASS** — 59 arquivos, 1.200 tópicas, 50 calibração, 1.250 IDs únicos, zero aula sem fonte primária, zero questão sem `source_basis`, zero label inválido, zero blocker e zero warning.
- Auditoria global/versionada: **PASS** — zero colisões exatas e zero candidatos lexicais >=0,55 contra **8.869** questões versionadas; controle de comprimento, distribuição de gabarito e padrões de sequência dentro dos limites definidos.
- Workflow `Validate Auxiliar Administrativo`, run **36926461808**, concluído com **success** no commit `ccf0586b91fc4c756a5e4172b19791d42787ae7f`: auditoria editorial, auditoria global, build do manifesto candidato, dry-run do importador e ensaio PostgreSQL isolado passaram.
- Migration reconciliada: Médico Plantonista permanece em 000026; `student_payment_status_test` ocupa 000027 em produção; Auxiliar reservado em **000028**.
- Produção permanece intocada por esta frente: nenhuma migration, importação ou publicação executada.
- **Único gate restante antes de congelar o manifesto validado:** executar o baseline real do PostgreSQL de produção em modo somente leitura (Bloco B do runbook) e exigir `status=PASS`. Este passo depende de acesso GCP/IAP ao host `aprova-db` e não deve ser simulado nem substituído pelo baseline versionado.
- Após PASS do baseline real: gerar manifesto com `--validated`, dry-run final e somente então seguir para backup/migration/importação/publicação mediante autorização expressa já exigida pelo runbook.

---

## RELEASE EM PRODUÇÃO — 03/10/2026

Status final: **PRODUÇÃO REAL PASS / PUBLICADO**.

Evidências do release:

- branch de release: `content/auxiliar-administrativo-trindade-2026`;
- HEAD usado para migration/importação/publicação: `3d9314e3ce6411fb96735c8f2d3ad0ec7ba50f2d`;
- manifesto congelado: `content/auxiliar-administrativo-trindade-pe-2026-v3.json`;
- SHA256 do manifesto: `50f27f5dbba942cb120dc5305cf7be2c1b530710d86150342fa09085cea1dd8b`;
- baseline real de produção em 03/10: **PASS** — 9.696 questões capturadas, 1.200 tópicas do Auxiliar, zero colisões exatas, zero candidatos lexicais >=0,55, `course_slug_collision=false`, `module_already_present=false`;
- backup imediatamente pré-write: `/home/luandev93/aprova-backups/pre-auxiliar-20261003T180721Z.dump`, 5,1 MiB, SHA256 `82b4ef6368dfd6e8b0dc8c9655d0de313a9b0f5b772c85097ee87f91d6adfea1`;
- produção antes da migration: `27|false`, módulo=0, curso=0;
- migration real 000027 reconciliada como `student_payment_status_test`;
- migration do Auxiliar aplicada como `000028_auxiliar_administrativo_module`;
- produção após migration: `28|false`, módulo=1, curso=0;
- importação **aditiva**, sem `--replace`, concluída: 1 curso, 4 disciplinas, 59 aulas, 59 tópicos, 1.200 questões, 6.000 alternativas;
- curso conferido antes da publicação com `is_published=false`;
- pesos conferidos: Português 20%, Informática 20%, Conhecimentos Profissionais 30%, Direito Administrativo 30%;
- questões: **1.200 VALIDADA / ativas**;
- publicação transacional concluída: `is_published=true`;
- confirmação final no banco: `auxiliar-administrativo-trindade-pe-2026|published=true|questions=1200`;
- smoke API: `{"status":"ok"}`;
- smoke Web: `HTTP/2 200`;
- schema final: `28|false`;
- nenhum deploy Cloud Run foi necessário para este release de conteúdo.

Rollback preferencial, caso seja necessário conter apenas este curso: **despublicar o curso**, preservando a árvore e o histórico. Não apagar o curso e não usar `--replace` como atalho.

O release do Auxiliar Administrativo — Trindade/PE 2026 está **concluído em produção**.
