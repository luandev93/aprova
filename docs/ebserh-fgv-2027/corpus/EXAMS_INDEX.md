# EXAMS_INDEX — EBSERH / HU Brasil — FGV 2026

Checkpoint documental do corpus-âncora. Fonte primária: página oficial FGV Conhecimento do Concurso Público EBSERH/HU Brasil — Área Médica 2026 e gabarito oficial definitivo retificado.

## Concurso âncora

- concurso: EBSERH/HU Brasil — Área Médica
- edital: Edital nº 02/2026
- organizadora: Fundação Getulio Vargas (FGV)
- aplicação objetiva: 29/03/2026 (a página FGV publicou os cadernos em 30/03/2026)
- questões por caderno: 60
- gabarito preliminar: publicado em 30/03/2026, retificado em 31/03/2026
- gabarito definitivo: publicado em 27/04/2026, retificado em 11/05/2026
- situação: corpus histórico oficial; não implica estrutura do futuro concurso 2027

## Grupos e cadernos oficiais catalogados

| group_id | grupo | tipos oficiais | cadernos catalogados |
|---|---|---|---:|
| MED-ACUP | Acupuntura | 1 | 1 |
| MED-ANES | Anestesiologia | 1, 2 | 2 |
| MED-CARD | Cardiologia | 1, 2 | 2 |
| MED-CCV | Cirurgia Cardiovascular | 1 | 1 |
| MED-CGER | Cirurgia Geral | 1, 2, 3, 4 | 4 |
| MED-CLIN | Clínica Médica | 1, 2, 3, 4 | 4 |
| MED-DERM | Dermatologia | 1 | 1 |
| MED-GENE | Genética Médica | 1 | 1 |
| MED-GO | Ginecologia e Obstetrícia | 1, 2 | 2 |
| MED-INF | Infectologia | 1 | 1 |
| MED-EMERG | Medicina de Emergência | 1 | 1 |
| MED-TRAB | Medicina do Trabalho | 1 | 1 |
| MED-FISR | Medicina Física e Reabilitação | 1 | 1 |
| MED-INT | Medicina Intensiva | 1, 2 | 2 |
| MED-NUC | Medicina Nuclear | 1 | 1 |
| MED-MPS | Medicina Preventiva e Social | 1 | 1 |
| MED-NCIR | Neurocirurgia | 1 | 1 |
| MED-NEUR | Neurologia | 1 | 1 |
| MED-OFTA | Oftalmologia | 1, 2 | 2 |
| MED-ORTO | Ortopedia e Traumatologia | 1 | 1 |
| MED-OTOR | Otorrinolaringologia | 1 | 1 |
| MED-PATO | Patologia | 1 | 1 |
| MED-PCLIN | Patologia Clínica/Medicina Laboratorial | 1 | 1 |
| MED-PED | Pediatria | 1, 2, 3, 4 | 4 |
| MED-PSIQ | Psiquiatria | 1, 2 | 2 |
| MED-RAD | Radiologia e Diagnóstico por Imagem | 1, 2 | 2 |
| MED-RTER | Radioterapia | 1 | 1 |

### Contagens confirmadas

- grupos/especialidades de prova catalogados: **27**
- instâncias de caderno/tipo catalogadas: **43**
- itens brutos por caderno: **60**
- itens brutos máximos se tipos fossem tratados ingenuamente como independentes: **2.580**
- questões únicas: **NÃO CALCULADAS** — os tipos podem reordenar questões/alternativas e exigem deduplicação antes de qualquer contagem de questões únicas.

## Pareamento de gabaritos

A página oficial disponibiliza:

1. Gabarito Oficial Preliminar da Prova Objetiva, publicado em 30/03/2026 e retificado em 31/03/2026;
2. Respostas aos recursos contra o gabarito preliminar;
3. Gabarito Oficial Definitivo da Prova Objetiva, publicado em 27/04/2026 e retificado em 11/05/2026.

O gabarito definitivo contém os grupos/tipos acima e marca explicitamente questões anuladas com `*`. O corpus deve preservar anuladas e alterações como metadados, nunca convertê-las silenciosamente em questões válidas.

## Regra de deduplicação

Antes de extrair estatísticas de frequência, estilo ou distribuição de gabaritos:

- comparar texto do enunciado entre tipos;
- comparar conjunto de alternativas independentemente da ordem;
- detectar mera permutação de alternativas;
- detectar renumeração da mesma questão;
- gerar `semantic_cluster_id` para variações equivalentes;
- contar como questão única somente após o pareamento.

## Próximo passo

Decompor os 43 cadernos em metadados individuais (`exam_id`, grupo, tipo, URL, páginas, gabarito definitivo) e iniciar deduplicação controlada pelo grupo Clínica Médica como piloto, antes de escalar para todas as especialidades.
