# Demonstrativo de questões — Agente de Trânsito de Trindade/PE

Atualizado em 13/11/2026. Contagem conferida por ID no banco consolidado, no manifesto e no ensaio de importação. O curso segue o Edital 001/2026 (Igeduc) e a matriz 10/10/15/15.

## 1. Estado anterior e reconciliação

O último estado da branch somava **420 registros**: 170 questões de Português reaproveitadas, 238 questões históricas da Igeduc e 12 questões autorais em revisão (3 de Português, 3 de Informática e 6 de CTB). A reconferência por ID encontrou as seguintes divergências, agora corrigidas:

- O demonstrativo anterior tratava os 12 autorais como “rascunhos” sem IDs. Os 3 de Português e os 3 de Informática foram aprovados e incorporados como `AT-POR-001..003` e `AT-INF-001..003`.
- As 6 questões de CTB do piloto (`CTB-001..006`) tinham correspondência direta com itens novos do banco. Para evitar dupla contagem e repetição, o piloto foi substituído e está registrado como histórico em `aulas/ctb-lote-01.md`.
- Os 70 itens de Português (interpretação e crase) e os 180 de Informática, antes apontados como “não localizados”, estavam no acervo do Auxiliar Administrativo. Foram extraídos, triados e incorporados 27 de Português e 137 de Informática; os excedentes ficaram registrados em `bancos/excluidos-reuso.json`.
- As 238 questões históricas continuam como corpus de calibração, sem contagem como aprovadas: a revisão parcial de Flores tem 17 divergências de gabarito e os itens de 4 alternativas/V-F não são importáveis no formato de 5 alternativas sem reescrita. Nenhum item histórico foi contado.
- O total de 420 registros não era, portanto, um total de questões aprovadas. A contagem de aprovadas começa em 0 neste ciclo e chega ao quadro da seção 2.

## 2. Banco aprovado por disciplina

| Disciplina | Meta | Reaproveitadas | Autorais | Aprovadas | Faltantes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Língua Portuguesa | 200 | 170 | 30 | 200 | 0 |
| Informática | 140 | 137 | 3 | 140 | 0 |
| Conhecimentos Profissionais — Código de Trânsito Brasileiro | 405 | 0 | 415 | 415 | 0 |
| Resoluções do CONTRAN | 255 | 0 | 255 | 255 | 0 |
| **Total** | **1.000** | **307** | **703** | **1010** | **0** |

Questões únicas: cada ID aparece uma vez no manifesto; questões usadas em aulas e simulados contam uma vez. O banco tem 1.000 IDs distintos quando o total acima é 1.000.

## 3. Aulas e carrosséis

- **88 aulas** com carrossel vinculado, entre 6 e 28 questões por aula.
- Vínculos em `vinculos/aulas-carrossel.json`; cada aula lista seus IDs em `aulas/<chave>.md`.
- A conferência nos dois sentidos é feita por `ferramentas/conferir_vinculos.py`: toda questão do carrossel pertence ao tópico ensinado e todo ponto declarado em `taught_points` tem questão correspondente.

| Disciplina | Aulas | Questões |
| --- | ---: | ---: |
| Língua Portuguesa | 9 | 200 |
| Informática | 15 | 140 |
| Conhecimentos Profissionais — Código de Trânsito Brasileiro | 37 | 415 |
| Resoluções do CONTRAN | 27 | 255 |

## 4. Revisão cega e qualidade

- Revisão cega: **238/239** respostas coincidiram com o gabarito (99.6%).
- Divergências abertas: **1**.
- Flags registradas: nenhuma.
- Validação estrutural dos lotes: **0 erros** e **11 alertas**; os alertas são de extensão/comentário e estão listados em `validacao/relatorio-lotes.json`.
- Duplicidade de enunciados: **0** repetição(ões) exata(s).
- Distribuição do gabarito A–E: {'D': 198, 'B': 216, 'C': 207, 'E': 180, 'A': 209}; a correta é a alternativa mais longa em 333/1010 (33.0%).

## 5. Simulados

| Simulado | Questões | Duração | Pontos máximos |
| --- | ---: | ---: | ---: |
| SIM-AT-01 | 50 | 240 min | 100.0 |
| SIM-AT-02 | 50 | 240 min | 100.0 |
| SIM-AT-03 | 50 | 240 min | 100.0 |
| SIM-AT-04 | 50 | 240 min | 100.0 |

Estrutura 10/10/15/15; pesos por acerto 2,0 / 1,4 / 2,7 / 1,7; mínimo de 50 pontos e pelo menos um acerto em cada disciplina. A correção está em `ferramentas/corrigir_simulado.py`.

## 6. Ensaio de importação

Ensaio registrado em `validacao/ensaio-importacao.md` e no log correspondente.

## 7. Fontes

- Edital 001/2026 atualizado em 04/11/2026 e Anexo II (bloco do cargo).
- CTB: Lei 9.503/1997, texto atualizado da Câmara dos Deputados, conferido até a Lei 15.428/2026 (341 artigos).
- Nove resoluções do CONTRAN, texto do DOU, com publicação, vigência e artigos conferidos em `validacao/fontes-oficiais.md`.
- Corpus Igeduc de 238 questões preservado como calibração; revisão parcial de Flores mantida como pendência de reconciliação.

## 8. Pendências editoriais

- Reconciliação item a item das 17 divergências de gabarito de Flores e conferência dos cadernos oficiais de Paulista/Jati.
- Revisão jurídica final das aulas de CTB/CONTRAN antes de publicação.
- Publicação em produção: etapa separada, fora desta branch.
