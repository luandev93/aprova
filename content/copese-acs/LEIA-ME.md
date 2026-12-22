# COPESE ACS: provas anteriores para o curso "Preparação ACS"

Questões oficiais das bancas COPESE-UFPI e COPESE-UFT (12 concursos de ACS e
Endemias, 2009 a 2024). Os PDFs originais estão no ramo `content/copese-acs-raw`.

## Arquivos
- `questoes-copese.json`: 675 questões únicas extraídas dos PDFs, com gabarito
  oficial, disciplina e alertas (`flags`). Gerado por `scripts/copese/extracao/`.
- `ASSUNTOS.md`: aulas e subassuntos de Conhecimentos Profissionais (CP) e Saúde
  Pública (SP) do manifesto do curso.
- `lotes/lote-NN.json`: lotes de 40 para comentar. `scripts/copese/gerar_lote.py`
  cria, `scripts/copese/validar_lote.py` confere.
- `INSTRUCOES_DSH.md`: como comentar um lote (padrão "aula": regra + análise de
  cada alternativa + macete).

## Regras
- Só entra questão com gabarito oficial DEFINITIVO. Oeiras-PI 2022 e União-PI
  2022 só têm gabarito preliminar: ficam fora até achar o definitivo.
- Anuladas, alternativas quebradas e questões fora do edital do ACS (Matemática,
  história/geografia do TO, leis municipais) não entram.
- Palmas-TO 2014 (30 questões) é PDF escaneado: ainda não extraído.
- Português: texto-base preparado em `textos-base-lp.json`; 10 questões com imagem faltante ficaram fora.
- De Endemias (ACE), entra só o que cabe no edital do ACS: triagem em `triagem-endemias.json` (78 de 87).

## Prontas para lote (gabarito definitivo, sem problema)
| Disciplina | Prontas |
|---|---|
| Conhecimentos Profissionais (CP) | 166 |
| Saúde Pública (SP) | 28 |
| Português (LP) | 70 (texto-base pronto; 10 com imagem fora) |
| Informática (INF) | 21 |
| Endemias (ACE, triagem feita) | 78 |

## Lotes
| Lote | Disciplina | Situação |
|---|---|---|
| 01–05 | CP | comentado |
| 06 | SP | comentado |
| 07 | INF | comentado |

Depois de conferidos, os lotes entram no manifesto
`content/acs-trindade-pe-2026-v3.json` como `OFICIAL_OUTRA_BANCA` (banca, órgão e
ano) e são publicados com `scripts/publicar.sh --conteudo acs-trindade-pe-2026`.
