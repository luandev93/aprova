# Demonstrativo de questões — Agente de Trânsito de Trindade/PE

Atualizado em 13/11/2026. Contagem conferida pelos IDs dos carrosséis e pelos totais registrados no log do ensaio de importação. O curso segue o Edital 001/2026 (Igeduc) e a matriz 10/10/15/15.

## 1. Estado anterior e reconciliação

O último estado da branch somava **420 registros**: 170 questões de Português reaproveitadas, 238 questões históricas da Igeduc e 12 questões autorais em revisão (3 de Português, 3 de Informática e 6 de CTB). A reconferência por ID encontrou as seguintes divergências, agora corrigidas:

- O demonstrativo anterior tratava os 12 autorais como “rascunhos” sem IDs. Os 3 de Português e os 3 de Informática foram aprovados e incorporados como `AT-POR-001..003` e `AT-INF-001..003`.
- As 6 questões de CTB do piloto (`CTB-001..006`) tinham correspondência direta com itens novos do banco. Para evitar dupla contagem e repetição, o piloto foi substituído e está registrado como histórico em `aulas/ctb-lote-01.md`.
- Os 70 itens de Português (interpretação e crase) e os 180 de Informática, antes apontados como “não localizados”, estavam no acervo do Auxiliar Administrativo. Foram extraídos, triados e incorporados 27 de Português e 137 de Informática; os excedentes ficaram registrados em `bancos/excluidos-reuso.json`.
- As 238 questões históricas continuam como corpus de calibração, sem contagem como aprovadas: a revisão parcial de Flores tem 17 divergências de gabarito e os itens de 4 alternativas/V-F não são importáveis no formato de 5 alternativas sem reescrita. Nenhum item histórico foi contado.
- O total de 420 registros não era, portanto, um total de questões aprovadas. Os itens de origem APROVA mantêm a validação de origem.

## 2. Banco montado por disciplina

| Disciplina | Meta | Reaproveitadas | Autorais | Montadas | Faltantes para a meta de montagem |
| --- | ---: | ---: | ---: | ---: | ---: |
| Língua Portuguesa | 200 | 197 | 3 | 200 | 0 |
| Informática | 140 | 137 | 3 | 140 | 0 |
| Conhecimentos Profissionais — Código de Trânsito Brasileiro | 405 | 0 | 415 | 415 | 0 |
| Resoluções do CONTRAN | 255 | 0 | 255 | 255 | 0 |
| **Total** | **1.000** | **334** | **676** | **1.010** | **0** |

Os 88 carrosséis contêm 1.010 IDs distintos. Os 334 IDs dos bancos reaproveitados estão vinculados aos tópicos correspondentes. A comparação das 334 questões com os arquivos de origem fixados no commit `7d52026ec554431ae6a9b7525129ce04c5f96b6a` confirmou IDs, enunciados, comentários, ordem das alternativas e respostas corretas. As 24 aulas de Português e Informática preservam o corpo didático da origem. Título, referência de origem e seção de carrossel seguem o curso de destino.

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

- O relatório de revisão cega registra **479 acertos em 480 itens** (234 CTB e 246 CONTRAN), com divergência em **AT-CTB-020** e **12 questões sinalizadas**.
- Faltam registros de revisão para **181 questões de CTB e 9 de CONTRAN** nesse relatório. Conferir por ID as seis autorais de Português e Informática em evidência própria.
- Priorizar a divergência e os itens sinalizados. Revisar conteúdo novo ainda sem evidência. Para o acervo validado, conferir apenas procedência, aderência, integridade e vínculo de importação.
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

### Conferência dos simulados

Os quatro cadernos versionados têm 50 questões cada, 200 IDs distintos no conjunto e gabaritos compatíveis por posição, ID e disciplina. Na comparação com os arquivos editoriais, quatro IDs apresentaram diferenças de conteúdo: AT-CTB-145, AT-CTB-103, AT-CON-068 e AT-CON-121.

O gerador passou a priorizar tópicos menos usados nos cadernos anteriores. O corretor rejeita gabaritos de outro caderno e valores booleanos como resposta. Em teste local com o banco reconstruído dos arquivos editoriais, os quatro cadernos gerados tiveram 200 IDs distintos e cobriram 88 tópicos, contra 49 nos cadernos versionados. O teste conferiu aprovação com exatamente 50 pontos e acertos nas quatro disciplinas, reprovação com 86 pontos e zero em Informática, respostas em branco e rejeição de gabarito trocado.

Os cadernos publicados na branch serão regenerados junto do banco consolidado final, incorporando a revisão editorial. O ensaio acima é do gerador e do corretor em execução local.

## 6. Ensaio de importação

O [log versionado](validacao/ensaio-importacao.log) registra importação em banco isolado de 1 curso, 4 disciplinas, 88 aulas, 1.010 questões e 5.050 alternativas. Também registra 88 aulas com carrossel e zero questões sem aula ou sem resposta única. Repetir o ensaio quando o manifesto mudar.

## 7. Fontes

- Edital 001/2026 atualizado em 04/11/2026 e Anexo II (bloco do cargo).
- CTB: Lei 9.503/1997, texto atualizado da Câmara dos Deputados, conferido até a Lei 15.428/2026 (341 artigos).
- Nove resoluções do CONTRAN, texto do DOU, com publicação, vigência e artigos conferidos em `validacao/fontes-oficiais.md`.
- Corpus Igeduc de 238 questões preservado como calibração; revisão parcial de Flores mantida como pendência de reconciliação.

## 8. Pendências editoriais

- Fechar as divergências, os alertas de conteúdo e a cobertura de revisão dos itens novos.
- O reaproveitamento de Português e Informática está conferido. Nos arquivos editoriais, AT-INF-001 foi movida para o carrossel de Backup de dados (INF-03), e AT-POR-003 passou a incluir o texto-base. Regenerar os artefatos derivados e repetir o ensaio com o manifesto atualizado.
- O corpus histórico segue como referência de estilo. Cruzar com o caderno e o gabarito oficiais quando um item for selecionado para uso no curso.
- Publicação em produção: etapa separada, fora desta branch.
