# Demonstrativo de questões — Agente de Trânsito de Trindade/PE

Contagem por ID no banco consolidado e nos arquivos de reaproveitamento. O curso segue o Edital 001/2026 (Igeduc) e a matriz 10/10/15/15.

## 1. Banco montado por disciplina

| Disciplina | Meta | Reaproveitadas | Autorais | Montadas | Faltantes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Língua Portuguesa | 200 | 197 | 3 | 200 | 0 |
| Informática | 140 | 137 | 3 | 140 | 0 |
| Conhecimentos Profissionais — Código de Trânsito Brasileiro | 405 | 0 | 415 | 415 | 0 |
| Resoluções do CONTRAN | 255 | 0 | 255 | 255 | 0 |
| **Total** | **1.000** | **334** | **676** | **1010** | **0** |

Questões únicas: cada ID aparece uma vez no manifesto; questões usadas em aulas e simulados contam uma vez. 

## 2. Aulas e carrosséis

- **88 aulas** no banco e **88 carrosséis** declarados, entre 6 e 28 questões por aula.
- Vínculos em `vinculos/aulas-carrossel.json`; cada aula lista seus IDs em `aulas/<chave>.md`.
- Conferência de vínculos: 0 erros e 27 alertas no último relatório gerado.
- Itens alertados: 52; adjudicados em `vinculos/adjudicacoes.json`: 52; em aberto: **0**.

| Disciplina | Aulas | Questões |
| --- | ---: | ---: |
| Língua Portuguesa | 9 | 200 |
| Informática | 15 | 140 |
| Conhecimentos Profissionais — Código de Trânsito Brasileiro | 37 | 415 |
| Resoluções do CONTRAN | 27 | 255 |

## 3. Revisão cega e qualidade

- Revisão cega registrada: **669/670** respostas coincidiram (99.9%).
- CTB: 415 de 415 itens cobertos no relatório de revisão.
- CON: 255 de 255 itens cobertos no relatório de revisão.
- Divergências abertas: **0** de 1 registrada(s); decisões em `revisao/adjudicacoes.json`.
- Sinalizações editoriais abertas: **0** de 13 registrada(s) ({'OBVIA': 8, 'AMBIGUA': 2, 'DUPLICADA': 2, 'ERRO_MATERIAL': 1}).
- Validação estrutural dos lotes: **0 erros** e **11 alertas**; os alertas são de extensão/comentário e estão listados em `validacao/relatorio-lotes.json`.
- Duplicidade de enunciados: **0** repetição(ões) exata(s).
- Distribuição do gabarito A–E: {'D': 198, 'B': 217, 'C': 207, 'E': 179, 'A': 209}; a correta é a alternativa mais longa em 337/1010 (33.4%).

## 4. Simulados

| Simulado | Questões | Duração | Pontos máximos |
| --- | ---: | ---: | ---: |
| SIM-AT-01 | 50 | 240 min | 100.0 |
| SIM-AT-02 | 50 | 240 min | 100.0 |
| SIM-AT-03 | 50 | 240 min | 100.0 |
| SIM-AT-04 | 50 | 240 min | 100.0 |

Estrutura 10/10/15/15; pesos por acerto 2,0 / 1,4 / 2,7 / 1,7; mínimo de 50 pontos e pelo menos um acerto em cada disciplina. A correção está em `ferramentas/corrigir_simulado.py`.

## 5. Ensaio de importação

- Ambiente: PostgreSQL 16.15 isolado, migrations 000001 a 000029, importador `content-import` do APROVA (content/auxiliar-administrativo-trindade-2026@7d52026ec554431ae6a9b7525129ce04c5f96b6a).
- SHA do conteúdo testado: `d979d9a327ac65514b85610ec5cba522c4f8c50e`.
- SHA-256 do manifesto testado: `82f42fb1652ce428bf19e8e4a5fa62f28c0228626209300496633ca799162360` (igual ao manifesto atual).
- Dry-run: Manifest valid: 4 subject(s), 88 lesson(s), 1010 question(s), 5050 option(s)
- Importação: Import complete: 1 course, 4 subject(s), 88 lesson(s), 1010 question(s), 5050 option(s)
- `is_published` após a importação: `false` (curso despublicado); simulado completo de 50 questões pelos pesos: 10/10/15/15.
- Segunda importação sem `-replace`: recusada (código de saída 1, "course slug already exists; refusing non-additive import"); contagens inalteradas, 0 duplicatas
- Log: `validacao/ensaio-importacao.log`

## 6. Fontes

- Edital 001/2026 atualizado em 04/11/2026 e Anexo II (bloco do cargo).
- CTB: Lei 9.503/1997, texto atualizado da Câmara dos Deputados, conferido até a Lei 15.428/2026 (341 artigos).
- Nove resoluções do CONTRAN, texto do DOU, com publicação, vigência e artigos conferidos em `validacao/fontes-oficiais.md`.
- Corpus Igeduc de 238 questões preservado como calibração; revisão parcial de Flores mantida como pendência de reconciliação.

## 7. Pendências editoriais

- Conferir caderno e gabarito oficiais quando um item do corpus histórico for selecionado para o curso.
- Revisão cega e alertas de vínculo adjudicados; decisões em `revisao/adjudicacoes.json` e `vinculos/adjudicacoes.json`. A revisão das seis autorais de Português e Informática está em `revisao/autorais-portugues-informatica.json`.
- Publicação em produção: etapa separada, fora desta branch.
