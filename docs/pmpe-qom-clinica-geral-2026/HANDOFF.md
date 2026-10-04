# Handoff — PMPE QOM · Clínica Geral

## Ponto de retomada

Checkpoint 010, 04/10/2026. Branch `content/pmpe-qom-clinica-geral-2026`; base `fix/question-carousel-persistence`, commit `5f2e24a433a014fe30b86ebb00a7071363b424c1`.

151 referências: 140 AOCP e 11 IAUPE para lacuna de HP. Todas permanecem sem aprovação. HP tem 11 candidatas, uma anulada; Q33 cultura classificada por conteúdo, e Q36/42/44 requerem revisão de aderência ampla. 111 posições com definitivo pareadas (61 primárias, 50 espelhadas); quatro anuladas no corpus. Dezessete testes.

Ler README raiz → docs/STATUS.md → docs/HANDOFF.md → SPEC.md e SPEC_SOURCE.txt → EDITAL_AUDIT/MATRIX → RETIFICATION_LOG → CAPACITY_REPORT → registros do corpus. Não reiniciar planejamento.

## Próxima execução

Obter fonte primária/gabarito SES-PE Sanitarista 2018 e examinar itens 11–15; captar corpus HP/SP e gestão aplicada sem multiplicar tipos/cargos. Resolver Português/retificações PMPE e confirmar primárias PMGO/UFPA antes do marco 1.

1. SES-PE: SRC-017 caderno espelhado prova 01 (13 páginas), SRC-018 catálogo; SRC-019 link de key respondeu 429, conteúdo/versão não comprovados. Itens 11–15 sem leitura individual/tema; 16–40 lidos, 17 plano estadual fora do escopo. Temas são candidatos; normativa PENDING. Não multiplicar tipos 02–04 nem comuns de outros cargos.
2. HP: SRC-020–022 IAUPE Soldado 2018 primários; só Q33 e Q36–45 catalogadas (11), não 60. Q36 NULA normalizada para X internamente, símbolo original preservado. Q36/42/44 aderência ampla a revisar. Estes itens não calibram AOCP; obter Soldado 2024 AOCP. CFO 2018 não contém História.
3. PMPE: SRC-015 matéria pública CEPE, edição extra 29/09/2026 → Administração → Portaria 299; visualizador 29 páginas, anexo p.26. Português omitido e GS-10→12 também na primária. Nenhum programa QOPM transferido. Matriz NOT_FROZEN; regras integrais/retificações/ED-004 ainda pendentes. Download/bytes/assinatura não validados.
4. PMGO: 50 referências tipo 01; definitivo primário SRC-006, pareceres SRC-007; 24/25/28 anuladas, 9/10 Goiás fora; 40 CE candidatas. Caderno SRC-008 espelhado; clínica atual/direitos/primária pendentes. Key SRC-003 sob caminho 2014 separado. SRC-009 rodapé 01/2022 divergente do vínculo 003/2022 preservado.
5. UFPA: SRC-012 M02780 espelhado; SRC-013 preliminar; SRC-016 definitivo espelhado p.5, seção CM apesar do nome Urologia. Cinquenta respostas iguais; sem X nesta seção, primária/pareceres pendentes. Q23 EBSERH fora mesmo sob cabeçalho SUS; 25 CE/4 GS/10 LP/11 fora.

## Decisões obrigatórias

≥3.000 líquidas, cumulativamente ≥2.000 anteriores verificadas/publicáveis e ≥1.000 inéditas independentes. Não escrever inéditas antes do marco 1. Corpus de pesquisa não é banco do aluno; referências sem stems/opções não são importáveis. Cinco alternativas, revisão médica/independente/anti-reuso não substituídas por testes. Sem teto artificial de streak 3. Direito de fonte pública não é licença comercial. Gates P1–P13 exigem provas; não preencher PASS por inferência.

Percurso provisório 140h seletivo: dois simulados integrais no percurso, ≥10 disponíveis no produto; ver CURRICULUM_MAP e SPEC. Blueprint ainda sem scores calibrados. Revisões NOT_RUN, zero aprovadas.

Schema v3 mantido; metadados ricos em sidecars. Não copiar Exu. Builder/auditor Exu com limite de streak 3 incompatível. Código da base não integra todas as frentes Exu/Auxiliar; reconciliar linha canônica/schema real antes de release. Migrations vistas na base até 27 não comprovam versão de produção. Não executar -replace destrutivo.

## Validação e versionamento

```bash
python3 scripts/pmpe_checkpoint.py --check
python3 scripts/pmpe_corpus.py
python3 scripts/pmpe_corpus_test.py
```

Dezessete testes de integridade; validador impede VERIFIED com definitivo sem primária. Não certifica autenticidade ou clínica de evidências. Atualizar STATUS, HANDOFF e status.json no mesmo commit significativo. CI lote 007 success: 37203825098. `latest_commit` é o commit contendo estes documentos, resolvido por git log após checkout autenticado.

Nesta execução, acesso remoto GitHub autenticado por connector; não houve clone/fetch autenticado no shell. Pasta local de trabalho contém artefatos/fixtures e não deve ser enviada integralmente; versionar somente lista explícita. Nenhum import, deploy, publicação ou acesso ao banco. Retificações consultadas pontualmente; não existe monitoramento automático.

## Checkpoint 010

151 referências: 140 AOCP e 11 IAUPE para lacuna de HP. Todas permanecem sem aprovação. HP tem 11 candidatas, uma anulada; Q33 cultura classificada por conteúdo, e Q36/42/44 requerem revisão de aderência ampla. 111 posições com definitivo pareadas (61 primárias, 50 espelhadas); quatro anuladas no corpus. Dezessete testes.

Confirmar primária/gabarito SES-PE e ler itens 11–15; ampliar HP AOCP e SP/gestão aplicada, revisar aderência IAUPE Q36/42/44 e deduplicar. Resolver Português/retificações PMPE; confirmar primárias PMGO/UFPA antes do marco 1.

CI lote 008 confirmado success: https://github.com/luandev93/aprova/actions/runs/37204182196 .

## Integridade documental — lote 010

Corrigidos onze registros HP que herdavam descrição do caderno PMGO, subtema renal e marcação de caso clínico. A descrição agora corresponde ao caderno primário IAUPE de 24 páginas; campos clínicos indevidos removidos. Q36/42/44 também explicitam aderência ampla no campo de escopo. Esta correção não aprova questões.

Registro de provas agora fixa IDs, URLs e descrições dos cadernos/gabaritos. O validador compara a proveniência de cada referência e impede sobrescrever flags primárias, tema de outra disciplina ou caso clínico fora de CE. Dezessete testes passam. CI lote 009 confirmado success: https://github.com/luandev93/aprova/actions/runs/37204479236 .
