# Relatório da frente editorial de trânsito — Agente de Trânsito de Trindade/PE

Data: 13/11/2026. Base: `39c612d` (simulados regenerados). Escopo: 670 itens autorais de CTB (415) e CONTRAN (255) e as 64 aulas correspondentes. Português e Informática reaproveitados (24 aulas, 334 questões) não foram tocados.

Registros de apoio: `validacao/revisao-cega.json` (revisão cega), `validacao/revisao-complementar.json` (conferência aberta e adjudicações) e `validacao/vinculos-adjudicacao.json` (alertas de vínculo).

## 1. Itens revisados

| Evidência | Itens | Lotes |
| --- | ---: | --- |
| Revisão cega, sem gabarito | 480 | CTB-01 a 04, 07 a 10, 12, 13, 16 a 18, 20 a 27; CON-01, CON-03 a CON-27 |
| Conferência aberta contra a fonte oficial | 190 | CTB-05, 06, 11, 14, 15, 19, 28 a 37; CON-02 |
| Autorais de Português e Informática | 6 | AT-POR-001 a 003; AT-INF-001 a 003 |

IDs da conferência aberta: AT-CTB-045 a 068, 111 a 122, 142 a 162, 195 a 205, 303 a 415; AT-CON-010 a 018.

## 2. Itens corrigidos (20)

Gabarito alterado:

- **AT-CTB-314** — de B para A (art. 254, II). Chave em `revisao/chaves/CTB-28.json` conferida.

Enunciado ou alternativa reescritos, gabarito mantido:

- AT-CTB-103, AT-CTB-145, AT-CTB-203, AT-CTB-204, AT-CTB-349, AT-CTB-354, AT-CTB-391
- AT-CON-068, AT-CON-121, AT-CON-144, AT-CON-145, AT-CON-228, AT-CON-237

Só comentário ou dispositivo:

- AT-CTB-303, AT-CTB-306, AT-CTB-307 (art. 244, VI a VIII: infração grave, não gravíssima)
- AT-CTB-060, AT-CTB-368 (redação)
- AT-CTB-020 (dispositivo: art. 10, III, XXVIII, XXIX e XXX)

Nenhuma correção mudou a ordem das alternativas. O motivo de cada uma está em `validacao/revisao-complementar.json`.

## 3. Divergência e sinalizadas

- **AT-CTB-020**: gabarito mantido. Turismo não consta do art. 10; a justificativa do revisor cego trata do art. 7º, de outra questão.
- Das 12 sinalizadas, 7 foram corrigidas (AT-CTB-103; AT-CON-068, 121, 144, 145, 228, 237) e 5 mantidas (AT-CTB-009, 166, 168, 171, 181).

## 4. Aulas

- **CTB-28** corrigida: art. 244 em três blocos (I a V gravíssima; VI a IX grave com apreensão para regularização; X e XI média com retenção).
- **CTB-19** ajustada: no art. 116, o serviço reservado de caráter policial condiciona as duas hipóteses de placas particulares.
- CTB-24 a CTB-27 lidas contra os arts. 161 a 243: sem ajuste.
- As 670 questões foram confrontadas com o texto das aulas: não há regra cobrada que a aula deixe de ensinar.

## 5. Alertas de vínculo (38 pontos em 21 aulas)

Todos são de ponto ensinado sem questão correspondente. Nenhuma aula precisou de acréscimo.

- 15 falsos positivos: a questão existe e a aula ensina a regra com outras palavras.
- 4 parciais: a questão cobra parte do ponto.
- 19 pontos ensinados que nenhuma questão cobra.

A lista ponto a ponto está em `validacao/vinculos-adjudicacao.json`.

## 6. Conferências sobre a base 39c612d

- Chaves de `revisao/chaves/` recalculadas para os 64 lotes: todas batem com os drafts.
- Prova cega de CON-02 regenerada (AT-CON-018 estava com o texto antigo).
- Simulados e gabaritos: as 120 questões de CTB/CONTRAN sorteadas batem com os drafts; nenhuma das corrigidas foi sorteada.

## 7. Pendências justificadas

1. **Revisão cega dos 17 lotes da conferência aberta (190 itens).** Quem conferiu viu o gabarito; uma revisão cega exige outro revisor. Não há arquivo em `revisao/respostas/` para esses lotes.
2. **Seis itens reescritos em lotes já revisados às cegas** (AT-CTB-103; AT-CON-068, 144, 145, 228, 237). A resposta cega registrada refere-se ao texto anterior. AT-CON-121 só teve ajuste de redação.
3. **19 pontos ensinados sem questão e 4 cobrados em parte.** Fechar exige questões novas, que entrariam sem revisão cega e fora da numeração sequencial dos lotes. Não é erro de aula nem de questão; fica como decisão editorial.
4. **Arquivos derivados defasados**: `validacao/banco-consolidado.json` e `manifest/` ainda trazem o texto anterior de 19 questões. Como os simulados saem do banco, convém regenerar o banco antes deles.
5. **Não usar `ferramentas/aplicar_correcoes.py`** para estas correções: ele apagaria `revisao/respostas/` dos lotes tocados.
6. **Art. 116 (CTB-19, AT-CTB-203)**: a leitura de que o serviço reservado condiciona também os veículos próprios da União, Estados e DF merece confirmação na revisão jurídica.

## 8. Atualização sobre a base 2dadbfa

O DSH concluiu a revisão cega dos 17 lotes restantes (669/670) e regenerou manifesto e banco. Com isso, a pendência 1 da seção 7 está encerrada e a 4 foi atendida.

- **AT-CTB-056** (sinalizada como ambígua na nova revisão cega): corrigida. A alternativa que generalizava a vedação do art. 32 foi reescrita; gabarito e ordem inalterados.
- **AT-CTB-020**: registrada como resolvida em `revisao/adjudicacoes.json`. O relatório `validacao/revisao-cega.json` mantém o registro do revisor e passa a trazer a decisão ao lado; não há divergência nem sinalização em aberto.
- **Alertas restantes**: resultado por ID em `validacao/alertas-adjudicados.json`.
- **Autorais de Português e Informática**: registro próprio em `revisao/autorais-portugues-informatica.json`.

Seguem pendentes: os 23 pontos de CTB/CONTRAN ensinados sem questão (19) ou cobrados em parte (4); AT-POR-002 ("como" causal não exemplificado na aula reaproveitada POR-02); e a resposta cega de sete itens reescritos, que se refere ao texto anterior (AT-CTB-056, AT-CTB-103, AT-CON-068, 144, 145, 228, 237).
