# APROVA — Medicina Harrison
## Status persistente do projeto

Última atualização: 2026-10-25  
Branch: `content/medicina-harrison-brightspace`  
Repositório: `luandev93/aprova`  
Status: **Inventário estrutural concluído; duas aulas-piloto redigidas para revisão**  
Produção: **intocada; nenhum deploy ou migração de banco executado**

## Inventário da fonte
- Fonte: `Harrison’s Principles of Internal Medicine 22E.pdf`, 22ª edição (2025), 4.273 páginas físicas.
- Sumário nas páginas físicas 7–18 do PDF.
- 20 partes e 505 capítulos indexados; 58 seções extraídas e relacionadas à hierarquia.
- Arquivos: `manifest.json`, `chapter-index.json`, `section-index.json`.
- Validação estrutural automática: capítulos 1–505 sem lacunas; todos associados a uma parte; vínculos de seção consistentes com a parte. A revisão editorial de títulos ainda está pendente.

## Conteúdo didático — contagem real
- Capítulos com rascunho de aula: **2/505 (0,4%)**.
- Capítulos sem rascunho: **503/505**.
- Aulas revisadas e aprovadas: **0**.
- Aulas publicadas/disponíveis a alunos: **0**.
- Questões autorais em rascunhos: **10**, cinco por aula, alternativas A–E.
- Os marcos de preparação não devem ser confundidos com a cobertura editorial do livro.

## Aulas-piloto
1. `content/medicina-harrison/lessons/MH-01-CH001-pratica-da-medicina.md` — Capítulo 1, “The Practice of Medicine”; páginas impressas 1–7, páginas físicas 44–50.
2. `content/medicina-harrison/lessons/MH-01-CH002-promocao-saude-prevencao.md` — Capítulo 2, “Promoting Good Health”; páginas impressas 8–13, páginas físicas 51–56.

Manifesto: `content/medicina-harrison/lesson-manifest.json`.
Ambas as aulas estão em `draft_review_required`: não importadas, não publicadas e sem acesso de alunos. A aula de prevenção exige conferência de atualidade das diretrizes antes de publicação.

## Progresso por marcos de preparação
- [x] Branch exclusiva.
- [x] Mapear as 20 partes.
- [x] Indexar 505 capítulos.
- [x] Extrair 58 seções e relações hierárquicas.
- [x] Auditar arquitetura inicial de catálogo e permissões.
- [x] Preparar migração isolada do módulo (não executada).
- [x] Redigir duas aulas-piloto autorais com 10 questões A–E.
- [ ] Auditar títulos e hierarquia contra o PDF.
- [ ] Revisar cientificamente as duas aulas e os gabaritos.
- [ ] Conferir atualidade das diretrizes citadas na aula de prevenção.
- [ ] Catalogar figuras e tabelas com páginas físicas e direitos/licenças.
- [ ] Definir/testar pipeline de extração e limpeza em lotes.
- [ ] Integrar frontend e validar autorização no servidor.
- [ ] Auditoria final e autorização expressa para release manual.

**Marcos de preparação: 8 de 13 (62%). Cobertura de aulas: 2 de 505 (0,4%), ainda sem revisão/aprovação.**

## Arquitetura e controles
- Catálogo: `apps/web/src/app/courses/page.tsx`.
- Painel de acesso: `apps/web/src/app/admin/access/page.tsx`.
- Navegação: `apps/web/src/components/app-shell.tsx`.
- Autorização de cursos no servidor: `apps/api/internal/httpserver/student_modules.go` e `course_study.go` exigem módulo ativo, concessão em `user_modules` e curso publicado.
- Migração proposta: `apps/api/db/migrations/000021_medicina_harrison_module.up.sql` e `.down.sql`; não executada.
- Nenhuma mudança de frontend, handler, banco ou produção foi aplicada.

## Próximos passos
1. Validar títulos, seções e referências de páginas contra o PDF.
2. Revisar cientificamente as duas aulas e questões; verificar diretrizes atuais quando aplicável.
3. Implementar e testar pipeline de produção editorial por lotes.
4. Avançar para capítulos seguintes e atualizar contagens em cada checkpoint.
5. Catalogar figuras/tabelas e direitos antes de qualquer reutilização.
6. Integrar/publicar somente após validação e autorização expressa.

## Restrições permanentes
- Trabalhar exclusivamente em `content/medicina-harrison-brightspace`.
- Não alterar `content/livro-enfermagem-brightspace`.
- Não executar deploy ou migração sem autorização.
- Módulo fechado por padrão; acesso apenas por concessão explícita do admin.
- Nenhuma aula é considerada pronta sem revisão verificável.

## Registro
- 2026-10-25 — Inventário das 20 partes e 505 capítulos.
- 2026-10-25 — Hierarquia de 58 seções extraída.
- 2026-10-25 — Duas aulas-piloto redigidas; 10 questões autorais incluídas, revisão pendente.

## Handoff — tradução fiel e integração das 20 partes (2026-10-27)

### Estado verificado nesta sessão
- Pacote fonte reconstruído localmente a partir dos volumes 7z recebidos; o ZIP interno passou no teste de integridade.
- Diretório de trabalho desta sessão: `/tmp/harrison_work/harrison_S/` (pode não persistir entre sessões).
- Fonte: 20 arquivos `Parte_01.md` a `Parte_20.md`; manifesto de assets `manifest.json`; imagens em `imagens/parte_01/` … `imagens/parte_20/`.
- Inventário: 20 Markdown, 3.516 imagens PNG, 43 JSON, 3.579 arquivos no total.
- As referências relativas às imagens nos Markdown foram conferidas contra os arquivos extraídos: 3.516 referências/arquivos correspondentes, sem referências de imagem ausentes.
- Os Markdown já contêm figuras/tabelas no ponto de uso e legendas próximas à imagem. Deve-se preservar a ordem imagem → legenda, além das referências cruzadas no texto.
- Volume textual estimado: aproximadamente 2,97 milhões de palavras. É um trabalho extenso; executar em lotes e registrar cada lote, não declarar concluída uma parte antes de conferir o arquivo traduzido inteiro.
- **Tradução para pt-BR concluída: 0/20 partes. Arquivos fonte sobrescritos na branch: 0/20. Imagens binárias enviadas para o GitHub: 0/3.516.** Nenhum commit de conteúdo traduzido feito nesta etapa.
- Produção, deploy e migrações permanecem intocados.

### Objetivo editorial
Traduzir integralmente as partes fonte para português brasileiro com fidelidade semântica e técnica, sem resumir, reescrever ou omitir conteúdo. Sobrescrever os arquivos de destino somente depois que cada parte estiver integralmente traduzida e validada. Não substituir as duas aulas-piloto autorais existentes por tradução parcial.

### Regras obrigatórias de terminologia médica
1. Não traduzir nomes próprios, títulos oficiais de obras, autores, instituições, marcas, nomes de ensaios clínicos, siglas oficiais, nomes de escalas e nomes de softwares.
2. Manter símbolos oficiais de genes/proteínas, nomenclatura molecular, unidades, fórmulas, nomes químicos e denominações genéricas/comerciais de fármacos conforme a fonte; não “aportuguesar” nem expandir siglas por suposição.
3. Preservar epônimos e nomes próprios em doenças, sinais, síndromes, testes e classificações. Usar tradução consagrada em pt-BR apenas para o termo clínico ao redor, sem alterar o nome oficial.
4. Quando não houver equivalente técnico inequívoco, manter o termo em inglês e adicionar tradução explicativa entre parênteses na primeira ocorrência, sem inventar equivalência.
5. Manter os nomes e números de figuras/tabelas e a ordem dos parágrafos. Traduzir legendas e texto de tabela, não os nomes próprios ou fontes citadas. Preservar os caminhos relativos das imagens exatamente.
6. Conservar referências bibliográficas, DOI/URL, citações, valores, intervalos, doses, unidades e símbolos. Não atualizar recomendações clínicas silenciosamente; registrar itens que precisem revisão de atualidade.
7. Marcar cada parte como concluída somente após inspeção de estrutura, busca de resíduos extensos em inglês, validação de todos os caminhos de imagem e comparação de contagem de figuras/tabelas com o original.

### Plano de execução por lotes
- [x] Reunir os sete volumes e reconstruir o pacote.
- [x] Testar a integridade do ZIP interno.
- [x] Inventariar as 20 partes e 3.516 imagens.
- [x] Validar correspondência dos caminhos de imagem.
- [ ] Criar área de staging na branch, sem sobrescrever as duas aulas-piloto.
- [ ] Traduzir e validar Parte 01 por blocos sequenciais; unir os blocos em um arquivo completo.
- [ ] Commit da Parte 01 completa mais status e manifesto de validação; conferir no GitHub.
- [ ] Repetir para Partes 02–20, com checkpoint após cada parte concluída.
- [ ] Integrar/associar as 3.516 imagens ao AVA com suas legendas e referências cruzadas; validar acessibilidade e caminhos.
- [ ] Rodar validação final: hashes/contagens, Markdown, links, figuras/tabelas, nomenclatura e resíduos de inglês.
- [ ] Confirmar controle de acesso por autorização do administrador; sem release ou deploy sem autorização expressa.

### Procedimento de atualização de status para qualquer chat de continuidade
Após cada avanço real, atualizar esta seção neste arquivo com: data/hora UTC; parte e bloco; linhas/páginas de origem; arquivo de staging/resultado; contagem traduzida; figuras/tabelas preservadas; verificações executadas; SHA do commit e link no GitHub; próximo bloco exato. Nunca registrar porcentagens estimadas como trabalho concluído.

### Registro da sessão
- 2026-10-27 — Reconstrução e integridade confirmadas; inventário estrutural local verificado. Tradução e sobrescrita de conteúdo ainda não iniciadas. Este registro é um checkpoint de handoff, não uma afirmação de tradução concluída.


### Checkpoint de tradução — 2026-10-27
- Bloco concluído em staging: `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-001.md`.
- Fonte: início de `Parte_01.md`, linhas 1–140 do arquivo extraído; aproximadamente 1.245 palavras da fonte.
- Inclui a imagem Figura 1-1 com o caminho original preservado e a legenda traduzida; o título da pintura `The Doctor`, o nome Luke Fildes e a fonte de crédito foram mantidos sem tradução.
- Nomes oficiais e termos incertos foram mantidos; `clinical pathophenotypes` fica no original com explicação em português na primeira ocorrência.
- Validação manual feita para preservar a sequência e evitar duplicação causada por quebra de página. A contagem de linhas deve ser comparada ao arquivo fonte ao unir o bloco.
- Commit do bloco corrigido: `72f9d7de7f115bf8e41dff3c3d990be3f6d69714`.
- Estado atual: 1 bloco parcial de Parte 01 traduzido em staging; **Parte 01 ainda não está completa, não foi sobrescrita como arquivo inteiro e não está pronta para publicação**.


- 2026-10-27 — Segundo bloco de Parte 01 traduzido em `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-002.md`; aproximadamente 1.306 palavras da fonte, cobrindo exame físico, estudos diagnósticos e cuidado baseado em equipe. Commit: `0f68fae73c7732f9e53b1f233ee9c8c5d0a1e3a5`.
- 2026-10-27 — Ajustado o bloco 001 para preservar o limite da página impressa 2 como comentário HTML invisível, sem deixar o número de página interromper a frase traduzida. Commit: `909f59b7510a4c9547ad8c32cfb87fc0a465a38d`.
- Progresso acumulado de tradução em staging: 2 blocos sequenciais de Parte 01; o total exato de palavras será recalculado ao unir os blocos. A Parte 01 inteira ainda não foi montada nem sobrescrita; importação definitiva das imagens segue pendente.


- 2026-10-27 — Bloco 003 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-003.md`; trecho original correspondente às linhas 281–439, aproximadamente 1.519 palavras. Preservados termos oficiais como `medical home` (mantido com explicação), `Bayes`, `PSA`, `ICU` e os títulos/nomenclatura do sistema norte-americano quando relevantes. Commit: `55f7cbe7c0bdbc29d384e8ef008a29564821347b`.
- Contagem cumulativa conferida diretamente no arquivo de origem: linhas 1–439 = 4.180 palavras. Blocos 001–003 estão em staging, mas a Parte 01 ainda não foi montada como arquivo contínuo nem sobrescrita.


- 2026-10-27 — Bloco 004 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-004.md`; trecho das linhas 440–605. Inclui medicina de precisão, avaliação de desfechos, erros assistenciais, prontuários eletrônicos, relação paciente–médico e consentimento informado. Nomes institucionais e de instrumentos oficiais foram preservados em inglês. Commit: `66c05d33d22e887094baed8b17db0b7436363c12`.
- Contagem cumulativa conferida no original: linhas 1–605 = 5.843 palavras-fonte abrangidas pelos quatro blocos sequenciais. A tradução continua parcial; Parte 01 ainda não foi montada/sobrescrita em arquivo único, e a mídia binária ainda não foi transferida ao GitHub.


- 2026-10-27 — Bloco 005 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-005.md`; trecho das linhas 606–701 (937 palavras-fonte). Inclui prognósticos graves/fim de vida e preservação do humanismo/profissionalismo. Foram mantidos em inglês os nomes oficiais das organizações e da `Charter on Medical Professionalism`; `Primum succurrere` foi preservado em latim com tradução explicativa. Commit: `c56542c659d1f516d68fdeed84b5d41f90f7020d`.
- Contagem cumulativa confirmada na fonte: linhas 1–701 = 6.780 palavras. Cinco blocos sequenciais traduzidos em staging; a Parte 01 completa tem 83.267 palavras e ainda não foi sobrescrita como arquivo único.


- 2026-10-27 — Bloco 006 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-006.md`; linhas 707–779 (833 palavras-fonte). Termos internacionais foram tratados com cautela: `omics`, `epigenetics`, `proteomics`, `microbiomics`, `metagenomics`, `metabolomics`, `exposomics`, `systems biology` e `network medicine` mantidos ou acompanhados do original quando útil; H1N1 e SARS-CoV-2 preservados. Commit: `56563716b4fa976751698cfc7d21afeac68d60a4`.
- Contagem cumulativa da fonte agora abrange as linhas 1–779, aproximadamente 7.613 palavras. A Parte 01 continua parcial; blocos ainda não montados em arquivo único.


- 2026-10-27 — Revisão terminológica dos blocos 005 e 006: ajustada a tradução de `palliation` para manter o termo clínico com explicação; restituído `COVID-19` como aparece na fonte, sem substituir por outra denominação. Commits: `b48874908fdb2782226241518b400310594b2d2a`, `9af70c99114d5d7d403aad53546a79b04b7fb243`.


- 2026-10-27 — Bloco 007 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-007.md`; linhas 782–829 (533 palavras-fonte), sobre globalização da medicina e uso da Internet. Commit: `79bf3f674f63f102f47bc72bbeedb9509d36943f`.
- 2026-10-27 — Bloco 006 corrigido para incluir o cabeçalho de seção `EXPANDING FRONTIERS IN MEDICAL PRACTICE` em português, evitando omissão estrutural. Commit: `111d5b68cbd181797eb07374a2d2189dea97b0ce`.
- 2026-10-27 — Bloco 008 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-008.md`; linhas 831–969 (1.229 palavras-fonte), sobre responsabilização, ética tecnológica, educação médica, aprendizagem permanente, papel cívico, pesquisa e ensino. Nomes de entidades, documento Flexner e autores foram mantidos conforme a fonte. Commit: `aef9072eac16f33b60712741a7f708a728fceb5d`.
- Contagem acumulada de texto-fonte coberto nos blocos 001–008: aproximadamente 9.381 palavras, descontadas apenas linhas vazias e marcadores estruturais sem tradução literal. Trechos traduzidos estão em arquivos de staging separados; ainda não há arquivo completo `Parte_01.md` traduzido nem substituição integral executada.


- 2026-10-27 — Bloco 009 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-009.md`; linhas 974–1115 (1.168 palavras-fonte), começando o conteúdo sobre prevenção e promoção da saúde. Figura 2-1 está posicionada no ponto correspondente, com caminho relativo original preservado e legenda traduzida; os rótulos numéricos/eixo do gráfico foram mantidos e `Age` traduzido como `Idade`. Commit: `1119aa24035d4e28a66eb4ddc71d1b487f581da0`.
- Contagem cumulativa em staging: blocos 001–009 cobrem agora cerca de 10.549 palavras-fonte (linhas 1–701, 704–779, 782–829, 831–969 e 974–1115). O arquivo integral `Parte_01.md` contém 83.267 palavras; ainda não está completo nem sobrescrito. A imagem citada foi validada localmente, mas o PNG ainda não foi transferido ao repositório.


- 2026-10-27 — Bloco 010 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-010.md`; linhas 1119–1159 (523 palavras-fonte), sobre priorização das estratégias de prevenção secundária/primária e entrevista motivacional. Commit: `0ba0a0e67a87f849615495fc8c17548230c7a433`.
- Contagem acumulada atual em staging: aproximadamente 11.072 palavras-fonte cobertas pelos blocos 001–010. Próximo trecho sequencial: linhas 1162–1213, avaliação periódica de saúde.


- 2026-10-27 — Bloco 011 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-011.md`; linhas 1162–1213 (417 palavras-fonte), sobre avaliações periódicas de saúde. O nome oficial `U.S. Preventive Services Task Force` e o título `Guide to Clinical Preventive Services` foram preservados. Commit: `b09935a81f3c5e6f13b649cd804ffaac69cba627`.
- Contagem acumulada nos blocos 001–011: aproximadamente 11.489 palavras-fonte. Próximo trecho: linhas 1216–1283, incluindo a Tabela 2-1 (imagem, legenda, tabela textual acessível e citação da fonte); ela deve ser mantida como figura e tabela, não substituída por apenas uma delas.


- 2026-10-27 — Bloco 012 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-012.md`; linhas 1216–1283 (1.027 palavras-fonte). Inclui comportamentos/estilos de vida, padrões alimentares e Tabela 2-1: caminho da imagem preservado, legenda traduzida, tabela textual traduzida para acessibilidade e fonte/URL mantidas. Títulos oficiais `Dietary Guidelines for Americans` e `Physical Activity Guidelines for Americans`, além de nomes de órgãos, foram preservados. Commit: `eb259c8b6361dc8f29b5c95ce07961f62cdce5a4`.
- Contagem acumulada de fonte coberta pelos blocos 001–012: aproximadamente 12.516 palavras. Trechos traduzidos ainda permanecem em staging separado; a sobrescrita final de `Parte_01.md` depende da montagem de todos os blocos sequenciais e da sincronização dos arquivos de imagem.


- 2026-10-27 — Bloco 013 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-013.md`; linhas 1285–1321 (394 palavras-fonte). Nomes oficiais `Healthy U.S.-Style Dietary Pattern`, `Dietary Approaches to Stop Hypertension (DASH)`, `Healthy Mediterranean-Style Dietary Pattern` e `Healthy Vegetarian Dietary Pattern` foram mantidos no original e descritos em português. Commit: `64e762008367a8fa2b74f6cabcaecc10a292f572`.
- Contagem cumulativa aproximada: 12.910 palavras-fonte traduzidas nos blocos 001–013. Próxima sequência: Parte_01.md a partir da linha 1323 (`Physical Activity`).


- 2026-10-27 — Bloco 014 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-014.md`; linhas 1323–1392 (711 palavras-fonte). Traduz atividade física, risco de morte súbita durante exercício, atividades de resistência extrema e recomendações por idade; manteve os nomes oficiais `Physical Activity Guidelines for Americans` e `U.S. Department of Health and Human Services`. Commit: `73a73011d5602037b0fb4f98abf4170bef62494f`.
- Contagem cumulativa aproximada: 13.621 palavras-fonte em staging. Próximo trecho: linhas 1395–1409, higiene do sono.


- 2026-10-27 — Bloco 015 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-015.md`; linhas 1395–1409 (162 palavras-fonte), sobre higiene do sono. Commit: `65347d4ee20212bf0c9bae945889b366d29ada50`.
- Contagem cumulativa em staging: aproximadamente 13.783 palavras-fonte. Próximo trecho: linhas 1413–1441, Tabela 2-2 com imagem, título, recomendações por idade, definições e fonte.


- 2026-10-27 — Bloco 016 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-016.md`; linhas 1413–1441 (638 palavras-fonte). A Tabela 2-2 contém o PNG original referenciado, legenda traduzida, tabela textual acessível traduzida, definições e URL da fonte. O título oficial `Physical Activity Guidelines for Americans` e o órgão emissor permanecem no original. Commit: `9110ecad03b12e3b94c6cc0d3a82a1196b113634`.
- Contagem cumulativa aproximada de texto-fonte coberto: 14.421 palavras. Próximo trecho: linhas 1445–1469, conclusão de higiene do sono e distúrbios do sono.


- 2026-10-27 — Bloco 017 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-017.md`; linhas 1445–1469 (299 palavras-fonte), concluindo recomendações de higiene do sono e abordando distúrbios do sono. Em revisão terminológica, os nomes completos `Epworth Sleepiness Scale`, `STOP Questionnaire` e `STOP-Bang Questionnaire` foram mantidos no original com explicação em português quando útil. Commit final do bloco: `9570440345f89318e5364592760c5a9560e05dba`.
- Contagem cumulativa em staging: aproximadamente 14.720 palavras-fonte cobertas. Próxima sequência: Parte_01.md a partir da linha 1473 (`Weight Management`).


- 2026-10-27 — Bloco 018 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-018.md`; linhas 1473–1535 (696 palavras-fonte), sobre controle de peso e cessação do tabagismo. Mantidos os termos farmacológicos `GLP-1` e referências de capítulos; sem alterar nomes de moléculas. Commit: `3be8fe4183c14fdb4779ffccf0a4533752620fe6`.
- Contagem acumulada aproximada de texto-fonte em staging: 15.416 palavras. Próximo trecho: linhas 1538–1602, vacinação, saúde mental/adição, álcool/opioides, acidentes/suicídio e abordagem ao paciente.


- 2026-10-27 — Bloco 019 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-019.md`; linhas 1538–1611 (655 palavras-fonte), cobrindo vacinação, saúde mental/adição, álcool/opioides, acidentes/suicídio e abordagem ao paciente. Os nomes oficiais `General Practitioner Assessment of Cognition`, `Mini-Cog`, `CAGE` e `U.S. Preventive Services Task Force` permanecem no original. Commit: `c120436253cce14e0ed2cd800e2ec1f25843e44f`.
- Contagem cumulativa aproximada em staging: 16.071 palavras-fonte. Próximo trecho: `Parte_01.md` a partir da linha 1613; preservar os nomes dos autores exatamente como aparecem e continuar em ordem.


- 2026-10-27 — Bloco 020 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-020.md`; começa na linha 1613 e traduz o texto inicial sobre hesitação vacinal, cobertura/surtos e fatores associados. Inclui autores `Julie A. Bettinger, Hana Mitchell`, nomes oficiais `Edward Jenner`, `World Health Organization (WHO)`, `Pandemrix` e `WHO’s SAGE Working Group on Vaccine Hesitancy`. O fragmento solto “mission.” na linha 1673 foi sinalizado no cabeçalho como artefato de quebra do texto extraído, sem inventar frase para encaixá-lo. Commit: `16308ea2966e164d95785563b19490ab135ccda4`.
- Contagem acumulada aproximada em staging: 17.567 palavras-fonte. Próximo trecho: linhas 1731–1752, Tabela 3-1 (surtos de sarampo), que precisa manter imagem, legenda traduzida, todos os dados de tabela e fontes CDC/PHAC.


- 2026-10-27 — Bloco 021 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-021.md`, isolando a Tabela 3-1 (linhas 1731–1752). Mantém a referência à imagem original `imagens/parte_01/table-003-3-1-p0058.png`, a legenda traduzida, as 12 linhas de dados, as contagens/percentuais e os nomes oficiais `Centers for Disease Control and Prevention` e `Public Health Agency of Canada`. Commit: `4f1b631e24a13566025b52a2fe20a0ca418d5070`.
- Contagem cumulativa aproximada de texto-fonte em staging após o bloco 021: 17.900 palavras. Próximo trecho: linhas 1760–1780, definição SAGE/WHO e características/continuum da hesitação vacinal; verificar figura 3-1 na sequência.


- 2026-10-27 — Bloco 022 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-022.md`; linhas 1760–1842. Mantém a Figura 3-1 no ponto de referência, caminho relativo original e legenda com os autores, periódicos e obra em sua forma oficial. Traduz as definições SAGE de hesitação vacinal, complacência, conveniência e confiança. Commit: `6528ecd6989338da4c34ec4dfc572ddaf3df99f5`.
- A contagem acumulada aproximada de texto-fonte está acima de 18.000 palavras; o status de tradução continua **parcial e em staging**, não integrado como arquivo único. Próximo trecho: linhas 1845–1900, tendências sociais/culturais, mídias tradicionais e início de Internet/redes sociais.


- 2026-10-27 — Revisão de continuidade entre blocos: removida duplicação do parágrafo final sobre SAGE/hesitação vacinal que já constava no bloco 020. O bloco 022 agora começa em `Characteristics` e mantém a Figura 3-1/caption no ponto adequado. Commit da correção: `59a9dc8d75cff4db3e09bd039b4a486fefafcc66`.
- Correção de intervalo do bloco 020: embora o cabeçalho registre 1613–1729 para o corpo principal e a tabela 3-1 tenha sido separada no bloco 021, o bloco 020 também inclui a continuação 1760–1767 da definição SAGE para fechar o parágrafo da hesitação vacinal. Isso explica a sobreposição de linhas documentada antes da remoção da duplicação no bloco 022.


- 2026-10-27 — Bloco 023 de Parte 01 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-023.md`; linhas 1845–1957 (aprox. 1.612 palavras-fonte). Traduz tendências sociais/culturais, cuidado individualizado, parentalidade, mídia tradicional, Internet e redes sociais; manteve `MMR`, `WHO EARS`, `WHO`, `CDC`, nomes de plataformas e as distinções entre `misinformation` e `disinformation`. Commit: `9309bc959130ea28ede7886f27529dd60bde560c`.
- Contagem cumulativa aproximada em staging: 19.500 palavras-fonte. Próximo trecho: linhas 1960–2005, abordagem ao paciente e fatores para recomendações eficazes; seguir com blocos menores para preservar continuidade.


- 2026-10-27 — Bloco 024 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-024.md`; linhas 1960–2036. Traduz abordagem ao paciente e fatores para recomendações vacinais eficazes; preserva `MMR`, `HCP`, a referência à Fig. 3-1 e a distinção entre abordagens presuntiva/diretiva e participativa/orientadora. Commit: `1f14cd6dd755344131fff2bed78ae083d748fa44`.
- A tradução segue em staging: os blocos 001–024 são conteúdo parcial, não um `Parte_01.md` completo. Próximo trecho: linhas 2039–2070, transparência e precisão, Vaccine Information Statement e autoridades regulatórias, com os nomes oficiais mantidos.


- 2026-10-27 — Bloco 025 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-025.md`; cobre transparência e precisão, fontes acessíveis, reforço de recomendações e a Tabela 3-2 completa. Imagem original `imagens/parte_01/table-004-3-2-p0061.png` preservada, legenda traduzida e 12 falas-modelo traduzidas por categoria; órgãos reguladores, siglas e organizações oficiais mantidos em inglês. Como a extração do PDF espalhava os exemplos por várias colunas, o conteúdo da tabela foi reunido num bloco lógico junto à imagem. Commit: `41af39cfa85fd4a0756da16ea1073de7c599a37e`.
- Próximo trecho: linhas 2192 em diante, oportunidades perdidas de vacinação e o restante da seção clínica. O mapa do conteúdo da Tabela 3-2 fica no bloco 025; evitar repetir esses diálogos nos blocos seguintes.


- 2026-10-27 — Bloco 026 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-026.md`; linhas 2192–2242. Traduz oportunidades perdidas, uso de cada atendimento para vacinação, recomendações antecipadas, encaminhamento para vacinação e plataformas `mRNA`, `DNA` e vetor viral. Mantida a definição atribuída à WHO e as siglas clínicas. Commit: `751e1d36e7600d3cdf03107f75f18a91adcfcdf6`.
- Próximo trecho: linhas 2245–2323, eventos adversos após vacinação, equidade no acesso, cuidado culturalmente seguro, recusa vacinal e conclusão do capítulo.


- 2026-10-27 — Bloco 027 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-027.md`; linhas 2245–2323, abordando eventos adversos, desigualdade no acesso, cuidado culturalmente seguro, recusa vacinal e conclusão do capítulo. Nomes oficiais `U.S. Vaccine Adverse Event Reporting System`, `Canadian Adverse Event Following Immunization Surveillance System`, `Vaccines for Children Program` e `Tuskegee Syphilis Study` foram preservados. Commit inicial: `4aa7ea25fd46777948c4d20241edcb00a87ee11f`.
- 2026-10-27 — Controle de continuidade: removido de bloco 027 o crédito de autoria `Daniel B. Mark, John B. Wong`, pois pertence ao capítulo seguinte. Correção commitada: `692b5f237089abec0c4962bf7a1db411c343b761`. O próximo bloco deve começar com esse crédito e o texto na linha 2334, sem omitir a autoria.


- 2026-10-27 — Bloco 028 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-028.md`; linhas 2331–2385, abertura do capítulo de raciocínio clínico. O crédito `Daniel B. Mark, John B. Wong` foi mantido com o capítulo correto; preservados Sir William Osler, a citação, `MBE/EBM` e termos médicos. Commit: `493b26a3ada384762d29a47dec2d3592572b4717`.
- Próximo trecho: linhas 2387–2459, métodos para estudar raciocínio clínico, modelo de dois processos, reconhecimento de padrões e cenários de hemoptise.


- 2026-10-27 — Bloco 029 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-029.md`; linhas 2387–2459. Traduz estudo do raciocínio clínico, modelo de processo dual (Sistema 1/Sistema 2), reconhecimento de padrões e três cenários de hemoptise; conserva nomenclatura clínica e indica que a heurística exemplificada é apenas ilustrativa. Commit: `b5953dde20a87faf7adc83ee81d7ccd2a7dcb446`.
- Próximo trecho sequencial: linhas 2460–2530, caso de encerramento prematuro, risco de ancoragem e início da seção sobre análise deliberada.


- 2026-10-27 — Bloco 030 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-030.md`; linhas 2460–2533. Traduz caso de encerramento prematuro do raciocínio e heurísticas de representatividade/disponibilidade, preservando IM, IVAS/URI, ED, feocromocitoma, sarcoidose e osteossarcoma. Commit: `cc279fdba8a6867540179b8057f18eb16209488d`.
- Próximo trecho: linhas 2534–2608, heurísticas de ancoragem/simplicidade, estratégia de análise deliberada e início das medidas de probabilidade diagnóstica.


- 2026-10-27 — Bloco 031 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-031.md`; linhas 2534–2613. Traduz heurística da ancoragem, navalha de Occam, modelo hipotético-dedutivo, achados negativos e imperativos diagnósticos; preserva Bayes, DAC/CAD, IM, referências ao Cap. 291 e nomes dos métodos diagnósticos. Commit: `6f19645dbd86e3ffb18f158e2d898bb2be9a2282`.
- Próximo trecho: linhas 2614–2690, organização do conhecimento (exemplares, protótipos, illness scripts) e início dos métodos para medir probabilidade de doença.


- 2026-10-27 — Bloco 032 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-032.md`; linhas 2614–2665. Traduz organização do conhecimento clínico, exemplares, protótipos, `illness scripts` e prática deliberada; manteve o termo `metacognition` junto de `metacognição`. Commit inicial: `f9db1f75a0808b193757e2665e952c8d6c34ba35`; revisão terminológica: `fc12bb3a381516a63c6587c2f25bb86a63eb1ae6`.
- Próximo trecho: linhas 2668–2709, decisão clínica personalizada, decisão compartilhada e uso de evidências terapêuticas.


- 2026-10-27 — Bloco 033 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-033.md`; linhas 2668–2721. Traduz tomada de decisão personalizada, precisão/decisão compartilhada, raciocínio contrafactual e evidência clínica para tratamento; mantém `ACE inhibitors` como nome técnico em inglês junto da explicação em português. Commit: `d107fb5a00a3e4d00fd7b234ce7f2413bee8262d`.
- Próximo trecho: linhas 2724 em diante, influências não clínicas sobre decisões médicas e estilos de prática.


- 2026-10-27 — Bloco 034 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-034.md`; linhas 2725–2790. Traduz estilo de prática, medicina defensiva, ambiente de trabalho e sistemas de remuneração; preserva termos `EBM`, `MRI`, `pay for performance` e o conceito de “reflexo oculostenótico”. Commit: `1b36f0f044258047ab73518736caca8025fe8e4b`.
- Próximo trecho: linhas 2793–2838, desempenho/acurácia de exames diagnósticos e Tabela 4-1; manter a imagem original e a tabela textual acessível com TP/FP/FN/TN.


- 2026-10-27 — Bloco 035 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-035.md`; linhas 2793–2894. Inclui a referência à imagem original da Tabela 4-1, tabela textual acessível e fórmulas de sensibilidade/especificidade, TP/FP/FN/TN, SnNout/SpPin e curva ROC. Correção posterior de marcação da referência Fig. 4-1 commitada: `b83f468f1df27b611219ca5d2b1d1878f0269ce0`. Commit inicial do bloco: `3eeef32a982ca2324db809bebcc114c47cd57f60`.
- Próximo trecho: linhas 2896 em diante, probabilidades pré-teste/pós-teste e regra de Bayes. Manter fórmulas e referências de tabelas/figuras como elementos estruturados.


- 2026-10-27 — Bloco 036 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-036.md`; linhas 2896–2994. Mantém a Figura 4-1 com legenda traduzida, a fórmula de Bayes e o exemplo numérico (0,50; sensibilidade/especificidade 0,90; pós-teste 0,90); inicia a definição de razão de verossimilhança. Commit: `82911fec7ccec2e6bedf14be5d042dc00c524ce0`.
- Próximo trecho: linhas 2990–3020 em diante, Figura 4-2 (nomograma da regra de Bayes) e início das aplicações em doença arterial coronariana (CAD/DAC). Preservar imagem e legenda no mesmo lote.


- 2026-10-27 — Bloco 037 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-037.md`; reúne as aplicações da regra de Bayes em CAD/DAC com a Figura 4-2 e sua legenda, preservando probabilidades, sensibilidades/especificidades, razões de verossimilhança, URL e nome `Centre for Evidence-Based Medicine`. O conteúdo foi organizado na sequência lógica de leitura porque a extração do PDF havia separado a figura e o parágrafo. Commit: `2ff6732ca9a0729cfc41d37dfd67e17d3cc0eb71`.
- Próximo trecho: Parte_01.md a partir da linha 3269 (definição operacional da razão de verossimilhança positiva/negativa, com a parte introdutória da definição já incorporada ao bloco 036) e linhas 3302 em diante, simplificações e limitações da regra de Bayes. Evitar repetir a definição já consolidada nos blocos 036/037.


- 2026-10-27 — Bloco 038 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-038.md`; linhas 3273–3292 e 3302–3324. Traduz as razões de verossimilhança positiva/negativa com fórmulas e exemplos, além das limitações da regra de Bayes, independência condicional e variação da sensibilidade conforme gravidade da doença. A definição geral da razão de verossimilhança não foi repetida. Commit: `d123ed659e33ad1d1c76b87d074cf3d4502e8436`.
- Próximo trecho: linhas 3327–3389, modelos de predição de risco e Tabela 4-2 (Wells Clinical Prediction Rule for Pulmonary Embolism), cuja imagem, legenda e tabela textual devem permanecer juntas.


- 2026-10-27 — Bloco 039 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-039.md`; linhas 3327–3389. Preserva a referência ao PNG da Tabela 4-2, legenda em português, tabela textual acessível e pontuação da regra clínica de Wells. Mantidos os nomes oficiais `American College of Cardiology/American Heart Association` e `CHA₂DS₂-VASc`. Commit: `97aa4ec9a93baa0f002e61c31c370513a7ae7bfe`.
- Próximo trecho: linhas 3392 em diante, ferramentas formais de apoio à decisão, sistemas de apoio à decisão e inteligência artificial.


- 2026-10-27 — Bloco 040 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-040.md`; linhas 3392–3468. Traduz ferramentas formais de apoio à decisão, redes neurais, machine learning/deep learning, IA generativa/LLMs e análise de decisões; preserva `GPT-4`, `CISNET`, `National Cancer Institute` e valores do exemplo de rastreamento mamográfico. Commit: `a027210d3a44ebd0eb259ff2401c49b75598f921`.
- Próximo trecho: linhas 3471 em diante, diagnóstico como elemento da qualidade do cuidado e início de medicina baseada em evidências (MBE/EBM).


- 2026-10-27 — Bloco 041 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-041.md`; linhas 3471–3539. Traduz diagnóstico como qualidade do cuidado, introdução à MBE/EBM, as quatro etapas do método e uso/limitações de revisões sistemáticas. Preserva `Cochrane Database of Systematic Reviews` e `McMaster University`. Commit: `72faabd0c9f14dd87bbd8dc0ecc081635941bcc7`.
- Próximo trecho: linhas 3542–3610, fontes de evidência — ensaios clínicos e registros — com exemplos da pandemia de COVID-19 e vantagens/limitações de dados observacionais.


- 2026-10-27 — Bloco 042 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-042.md`; trecho efetivo ampliado para linhas 3542–3628, para concluir o parágrafo de controles contemporâneos/históricos e incluir princípios de ensaios clínicos randomizados, validade interna/externa e exigências regulatórias da `U.S. Food and Drug Administration`. Commit inicial: `1124a2a7c770370ff95c256847d34121243d06a3`; correção que completa o trecho: `7309a1a62d8d463f5f56530e941c0f3ec6c0b538`.
- Próximo trecho: linhas 3631–3673, metanálise, redução absoluta do risco (ARR) e número necessário para tratar (NNT), preservando fórmulas e números do exemplo.


- 2026-10-27 — Bloco 043 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-043.md`; linhas 3631–3673. Traduz metanálise, viés de publicação, ARR e NNT, mantendo o aviso de que o NNT não deve ser interpretado literalmente como causalidade e os valores do exemplo (mortalidade 12%→8%, ARR 4%, NNT 25; população de menor risco, ARR 2%, NNT 50). Commit: `b352f1d523adba2a07d280638bb07065f2bc991a`.
- Próximo trecho: linhas 3676 em diante, diretrizes de prática clínica e sua aplicação, preservando a definição oficial do Institute of Medicine e as referências de capítulos.


- 2026-10-27 — Bloco 044 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-044.md`; linhas 3676–3733. Traduz diretrizes de prática clínica e conclusão da seção, preservando a definição do `Institute of Medicine`, MBE/EBM e `ACE inhibitor`. Commit: `2eb305a4e585b0dfea91e3d89eeeed2f6005f851`.
- Próximo trecho: a partir da linha 3737 aparecem figuras identificadas como 5-1 a 5-4 e, mais adiante, 5-7 com legenda. Antes de publicar as figuras iniciais, localizar suas legendas correspondentes no material original e anexá-las corretamente.


- 2026-10-27 — Bloco 045 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-045.md`. Recuperadas do manifesto as legendas ausentes no fluxo de `Parte_01.md` para Figuras 5-1 a 5-4, com os PNGs originais referenciados junto das legendas traduzidas. Créditos, autores, títulos de artigos, periódicos, Copyright © e abreviações HELLP/HUS/TTP preservados. Commit: `bb6ababd54e7a4038f01f002cec6c115fd011bb5`.
- Próximo trecho sequencial de prosa: `Parte_01.md` linhas 3797–3843, continuação da medicina de precisão até a Figura 5-8. A legenda da Figura 5-7 já está no original; recuperar/alinhar a legenda da Figura 5-8 pelo manifesto antes de anexá-la. Não tratar as quatro figuras 5-1 a 5-4 como legendas de Parte 01/Caps. anteriores: são do Capítulo 5.


- 2026-10-27 — Bloco 046 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-046.md`; linhas 3787–3843, com as legendas recuperadas do manifesto para Figuras 5-7 e 5-8 e os PNGs originais no mesmo bloco. Preservados os créditos de E. Antman/J. Loscalzo, o periódico `Nature Reviews Cardiology` e o autor Gary J. Martin. O começo do trecho de prosa vem truncado na extração; a elipse informa que não foi inventado o início ausente. Commit: `9b0a0968f16d291ad17d75826685b821a4842b58`.
- Próximo trecho: linhas 3847 em diante, início do capítulo de rastreamento/prevenção, autoria Gary J. Martin; manter as referências às figuras 5-7/5-8 já traduzidas e seguir em ordem.


- 2026-10-27 — Bloco 047 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-047.md`; linhas 3847–3944. Traduz abertura do capítulo de rastreamento/prevenção, dados genômicos/BRCA, biomarcadores “ômicos”, dados de imagem e princípios de rastreamento. Tabela 6-1 preservada em PNG e transcrita em Markdown acessível; fonte WHO de 1968 mantida. Commit: `4f8105cb03356c49dfb9ac56b96a57f8db7fdd8f`.
- Próximo trecho: linhas 3945–4001, princípios básicos de rastreamento, Tabela 6-2 de risco cumulativo ao longo da vida e limitações do rastreamento para diferentes doenças.


- 2026-10-27 — Bloco 048 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-048.md`; linhas 3945–4001. Traduz princípios básicos de rastreamento, compara limitações de detecção precoce por doença e preserva a Tabela 6-2 como PNG mais tabela textual acessível, com todos os cinco riscos cumulativos e nota sobre população sem rastreamento/vacinação HPV. Commit: `9b006262914eb777a661ea8c5c28ae9de780ba64`.
- Próximo trecho: linhas 4004–4090, métodos de medir benefícios de saúde e Tabela 6-3; preservar métricas, duração de acompanhamento e valores da tabela.


- 2026-10-27 — Restauração das legendas das Figuras 5-1 a 5-4 concluída em `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-045.md` (blob SHA `1eddef2afda15f008a83b059f560e43f808a8069`). As legendas foram recuperadas de `imagens/parte_01/manifest.json`, pois não apareciam no fluxo de texto do Markdown, e traduzidas mantendo os créditos bibliográficos originais. Caminhos dos quatro PNGs preservados.
- 2026-10-27 — Bloco 046 confirmado no GitHub: `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-046.md`, com Figuras 5-7 e 5-8, legendas recuperadas/conferidas no manifesto e prosa entre as figuras. Inclui transcrição acessível dos rótulos do diagrama 5-7, sem alterar a imagem original. Commit de correção: `bed1418db3172d6cb1c9573bdbbe4a4217a199c7`.
- Correção de fronteira editorial: removido de bloco 046 o crédito `Gary J. Martin`, pois ele pertence ao capítulo seguinte (Capítulo 6, rastreamento/prevenção). O próximo bloco deve começar no material a partir da linha 3847 e manter esse crédito com o capítulo correto.
- Próximo trecho exato: `Parte_01.md` linhas 3847–3946; traduz introdução sobre rastreamento/prevenção, riscos genômicos/ômicos/imagem e Tabela 6-1. A legenda da Tabela 6-1 deve ser recuperada do manifesto de imagens, caso não esteja presente no texto extraído. O PNG correspondente é `imagens/parte_01/table-007-6-1-p0080.png`.


- 2026-10-27 — Bloco 049 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-049.md`; linhas 4004–4090. Traduz métodos de mensuração do benefício, viés de antecipação diagnóstica e de duração, comparações de incidência/mortalidade e NNT de rastreamento. Tabela 6-3 está preservada em PNG e transcrita em Markdown, com todos os intervalos de aumento médio de expectativa de vida. Commit: `dabc8c83b19378669c54537f55212057182d36e2`.
- Próximo trecho: linhas 4092–4150, danos do rastreamento/prevenção e introdução à ponderação entre benefícios, danos e custos.


- 2026-10-27 — Bloco 050 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-050.md`; linhas 4092–4170. Traduz danos do rastreamento/prevenção, falsos positivos, sobrediagnóstico, risco de radiação, custo-efetividade e QALY; preserva estimativas 15–40% e 15–37%, limite US$ 50.000–100.000/QALY e nome oficial `U.S. Preventive Services Task Force (USPSTF)`. Commit: `3e8aa3977c79200a688b1e7802aa0921c5e3b65c`.
- Próximo trecho: linhas 4178 em diante, Tabelas 6-4 e 6-5 de recomendações preventivas; as imagens são originais, mas a transcrição acessível precisa ser recuperada do conteúdo textual/manifesto antes de importar.


- 2026-10-27 — Bloco 051 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-051.md`; linhas 4178–4282. Mantém os PNGs originais das Tabelas 6-4 e 6-5, legendas em português, versão textual acessível, frequências, faixas etárias, referências de capítulo e URL da USPSTF. Como a extração da Tabela 6-5 contém células vazias/desalinhadas, os campos ambíguos foram marcados como não especificados e foi adicionada uma nota para conferir a imagem original, sem completar recomendações com suposições. Também traduz decisão compartilhada e comparações de métodos de rastreamento colorretal. Commit: `2faa84482c940d88c64c4dfa25e56c828648d59b`.
- Próximo trecho: linhas 4285–4318, aconselhamento sobre comportamentos saudáveis e implementação de estratégias de prevenção/rastreamento.


- 2026-10-27 — Alinhamento da fronteira entre blocos: o crédito `Gary J. Martin` permanece no início do bloco 047, pois pertence ao capítulo de rastreamento; removido do fim do bloco 046. Commit da correção de bloco 046: `bed1418db3172d6cb1c9573bdbbe4a4217a199c7`.
- 2026-10-27 — Bloco 047 corrigido para manter o crédito de autoria no local correto e remover a repetição do cabeçalho “Princípios básicos do rastreamento”, que já inicia o bloco 048. Tabela 6-1, texto acessível e fonte WHO/1968 permanecem no bloco 047. Commit: `e9a559a3df8469abc72f1c96fc11aed3fd6562fb`.
- Verificação de continuidade: os blocos 048–051 já existem na branch, cobrindo até a linha 4282; não recriar nem duplicar esses arquivos. Próximo trecho exato para continuidade: `Parte_01.md` linhas 4285–4318, aconselhamento sobre comportamentos saudáveis e implementação de estratégias de prevenção/rastreamento. O próximo chat deve buscar o status atual e continuar do ponto registrado aqui.


- 2026-10-27 — Bloco 052 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-052.md`; linhas 4285–4359. Traduz aconselhamento de hábitos saudáveis e implementação do rastreamento. Tabela 6-6 está em imagem e transcrição acessível; Tabela 6-7 mantém o PNG original e transcrição das quatro faixas etárias, causas de mortalidade, intervenções, referências internas e abreviações. Commit: `2e5236f0bd0eede327549a866d6ce951aae1b178`.
- Próximo trecho: linhas 4360 em diante, interpretação da Tabela 6-7, exemplos de incentivo à prevenção, conclusão e recursos relacionados.


- 2026-10-27 — Bloco 052 verificado e complementado: `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-052.md` agora cobre efetivamente as linhas 4285–4392, incluindo aconselhamento sobre comportamentos saudáveis, implementação de prevenção/rastreamento, Tabela 6-6 e Tabela 6-7. Ambas mantêm os PNGs originais (`table-011-6-6-p0083.png`, `table-013-6-7-p0084.png`) e a transcrição acessível com referências de capítulo, faixa etária, causas de mortalidade, opções preventivas, notas e abreviações. Adicionado o agradecimento a Katrina A. Armstrong; o autor `David W. Bates` inicia o capítulo seguinte e não foi incorporado ao bloco 052. Commit final: `09239182c661162f483ea4947b374a402e04c43a`.
- Próximo trecho exato: `Parte_01.md` linha 4394 — autor `David W. Bates`, início do capítulo sobre segurança e qualidade na assistência à saúde. Continuar na sequência da fonte, recuperando legendas de figuras por `imagens/parte_01/manifest.json` sempre que não estiverem presentes no Markdown.


- 2026-10-27 — Bloco 053 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-053.md`; linhas 4390–4487. Inicia o capítulo de David W. Bates sobre segurança e qualidade, traduz teoria da segurança/sistemas, lapsos versus enganos e fatores de risco sistêmicos. Figura 7-1 está vinculada ao PNG original com legenda traduzida e rótulos internos explicados. A repetição da Tabela 6-7 nas linhas 4374–4387 não foi reintroduzida, pois já está transcrita no bloco 052. Commit: `91b3f98013243a62da37f7a1c5287e97981464e4`.
- Próximo trecho: linhas 4490–4525, frequência de eventos adversos na assistência e resultados do Harvard Medical Practice Study; preservar percentuais e categorias.


- 2026-10-27 — Bloco 054 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-054.md`; linhas 4490–4542. Traduz frequência de eventos adversos, resultados do `Harvard Medical Practice Study`, categorias de erro, detecção de ADEs e dados de internação/ambulatório/pós-alta. Percentuais e denominadores preservados. Commit: `d374e54df62ee180cc73bcdfc0d74d8dc88c5b7b`.
- Próximo trecho: linhas 4545–4586, estratégias de prevenção de eventos adversos, checklists, CPOE e segurança de medicamentos.


- 2026-10-27 — Bloco 053 corrigido e verificado: `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-053.md` cobre as linhas 4394–4487, inicia o capítulo de segurança/qualidade com `David W. Bates`, e preserva a Figura 7-1 junto da legenda traduzida e dos créditos de James Reason. Os rótulos internos do diagrama foram transcritos em português para acessibilidade, sem alterar o PNG original. Removido o agradecimento a Katrina A. Armstrong deste bloco, pois já consta no fim do capítulo anterior/bloco 052. Commit: `d938882dc3663633e100f31e5847c5a2a91aa042`.
- Verificado também o bloco 054 já existente na branch: linhas 4490–4542, sobre frequência dos eventos adversos, com percentuais e estudos preservados. Próximo trecho ainda sem bloco próprio: `Parte_01.md` linhas 4545–4587, estratégias de prevenção de eventos adversos, checklists, CPOE, código de barras e bombas inteligentes.


- 2026-10-27 — Bloco 055 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-055.md`; linhas 4545–4586. Traduz checklists, CPOE e apoio à decisão clínica, leitura de códigos de barras, registros eletrônicos de administração e bombas inteligentes; mantém as métricas 55%, mais de 95%, um terço/dois terços e meia diária de internação. Commit: `e5542ab1a18a3e5e4112200eedf2eb714fb9a3f6`.
- Próximo trecho: linhas 4590 em diante, panorama nacional de segurança, medição da segurança e métodos de detecção de erros/eventos adversos.


- 2026-10-27 — Bloco 056 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-056.md`; linhas 4590–4694. Traduz panorama nacional de segurança, notificação/medição de eventos adversos, conclusão de segurança, teoria de estrutura-processo-desfecho e melhoria contínua. Figura 7-2 foi mantida com a legenda traduzida; `Plan-Do-Check-Act` foi preservado junto de PDCA/Planejar–Executar–Verificar–Agir. Commit: `a7bb0cd23489be657f9c97c678ea5771d62b3728`.
- Próximo trecho: linhas 4697 em diante, fatores que afetam qualidade, dados sobre qualidade nos EUA e estratégias de melhoria de desempenho.


- 2026-10-27 — Bloco 057 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-057.md`; linhas 4697–4801. Traduz fatores de qualidade, dados RAND (55% de cuidados recomendados; 54% preventivo/agudo e 56% crônico), estratégias de melhoria, SCAMPs e o Chronic Care Model. Figura 7-3 mantida no ponto de uso com legenda traduzida e crédito de Wagner et al. preservado. Commit: `f5ee262ebe2f479b8c90b99b6840fd047883e9e8`.
- Próximo trecho: linhas 4804 em diante, mensuração nacional da qualidade, divulgação pública, pagamento por desempenho e fechamento do capítulo.


- 2026-10-27 — Bloco 057 conferido: `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-057.md` (blob SHA `554bb204a2b5f7d28b4e81ac7bfaa7208b370ccf`), cobrindo linhas 4697–4801. Traduz fatores e dados de qualidade, estratégias individuais/sistêmicas, SCAMPs e estudos de HbA1c; inclui a Figura 7-3 junto da legenda traduzida, mantendo `Chronic Care Model`, `SCAMPs`, `RAND Corporation`, `Dartmouth Atlas of Health Care` e os créditos da figura. Próximo trecho: linhas 4804–4890, medição nacional da qualidade, divulgação pública, remuneração por desempenho e conclusões do capítulo.


- 2026-10-27 — Bloco 058 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-058.md`; linhas 4804–4894. Traduz mensuração nacional da qualidade, divulgação pública, remuneração por desempenho e conclusão do capítulo; preserva `National Quality Forum`, `The Joint Commission`, `Agency for Healthcare Research and Quality`, `Centers for Medicare and Medicaid Services`, as eCQMs e os valores 20 medidas, 1–2% e 40%. Commit: `ce8018dfbe8b1e607ae5b067baf10ae0b60174e5`.
- Próximo trecho: linhas 4896 em diante, autores Abraham Verghese e Steven McGee e início do capítulo sobre evolução histórica do exame físico; preservar nomes próprios e títulos latinos históricos.


- 2026-10-27 — Bloco 059 enviado em `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-059.md`; abertura do capítulo de exame físico, autores Abraham Verghese/Steven McGee, evolução histórica, Hipócrates, Vesalius/Auenbrugger e instrumentos à beira do leito. Títulos latinos e epônimos originais preservados junto da tradução. Commits: `660f2e62a699383aabae8ec12e5d00698bb27638` e extensão/correção terminológica `08d974431cfe4b88d7cccbe62ef3e107ae42560a`.
- 2026-10-27 — Bloco 060 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-060.md`; linhas 4958–5034. Traduz anedota de Joseph Bell, identifica o fragmento quebrado pelo fluxo de extração sem completar a frase por suposição e lista as cinco razões para a relevância atual do exame físico. Nomes próprios preservados. Commit: `5b848b51131b27eafb979aa8d0a5e7050c39f855`.
- Próximo trecho: Parte_01.md a partir da linha 5036, continuação das razões para o exame físico e seção seguinte sobre sua acurácia diagnóstica.


- 2026-10-27 — Bloco 061 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-061.md`; cobre texto de `Parte_01.md` linhas 5036–5131, reagrupando a Tabela 8-1 de sua ocorrência textual posterior para junto da primeira chamada no capítulo. PNG completo `imagens/parte_01/table-014-8-1-p0090.png` mantido junto da legenda traduzida e transcrição acessível da tabela (dermatologia, neurologia, reumatologia, cardiologia e oftalmologia). Traduz a relevância do exame físico, padrão diagnóstico, evidência clínica e livros/recursos de ensino; preservados Alvan Feinstein, `Clinical Judgment`, `Evidence-Based Physical Diagnosis`, Steven McGee, `JAMA Rational Clinical Exam`, David Simel e Drummond Rennie. Commit: `0572a911950c09cbb1882ee59b678c4368f89024`.
- Próximo trecho exato: `Parte_01.md` a partir de “RELIABILITY” (aprox. linhas 5103–5158). O fluxo de extração coloca a seção de confiabilidade logo após o texto introdutório do exame físico, antes da transcrição da Tabela 8-1; não repetir a tabela. Preservar κ/kappa e as faixas de concordância, incluindo κ=0,38–0,58 para infiltrado em radiografia de tórax, κ=0,83 para edema intersticial, κ=0,33 para lesões coronarianas, κ=0,32–0,55 para regurgitação valvar, κ=0,4 para colestase e κ=0,6 para cirrose quando aparecerem.


- 2026-10-27 — Bloco 062 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-062.md`; seção RELIABILITY, início de acurácia diagnóstica e Tabela 8-2. Mantém a imagem `imagens/parte_01/table-016-8-2-p0091.png`, legenda traduzida e transcrição acessível com dez contextos clínicos, diagnósticos, medianas e intervalos de probabilidade pré-teste. Traduz kappa/concordância entre observadores e introduz a razão de verossimilhança. Referência `Evidence-Based Physical Diagnosis`, 5ª edição, de S. R. McGee, preservada. Commit: `9516cd629e502136a6f9eecbceb60f915eb3f166`.
- Próximo trecho exato: continuação da seção de razão de verossimilhança e Tabela 8-3, `Parte_01.md` a partir da linha aproximada 5165 até a figura 8-1/“Physical Signs as Decision Points”. A Tabela 8-3 deve ficar junto de sua imagem `imagens/parte_01/table-017-8-3-p0091.png`, com a legenda traduzida e a transcrição de LR presente/ausente.


- 2026-10-27 — Bloco 063 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-063.md`; seção de LR, Tabela 8-3 e Figura 8-1. Ambos os PNGs originais estão referenciados no ponto de uso, com legendas traduzidas e transcrição acessível de todas as LR presentes/ausentes. Preservados valores NS, todas as LR, o exemplo de HPS, a regra prática de McGee e os rótulos da figura. Commit: `80c7c84a16f8f09b5b40514742043a756871f1b6`.
- Próximo trecho: regras clínicas de parada (Tabela 8-4), pistas para distúrbios não suspeitados/assintomáticos e início dos erros médicos por omissão no exame físico. Usar a imagem completa `imagens/parte_01/table-019-8-4-p0092.png` junto da legenda traduzida; manter a referência à imagem recortada `table-018` apenas se for realmente necessária para completar conteúdo, sem duplicar a tabela.


- 2026-10-27 — Bloco 064 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-064.md`; regras de parada da Tabela 8-4 e pistas incidentais da Tabela 8-5. PNGs `table-018-8-4-p0092.png` e `table-020-8-5-p0093.png` preservados, com legendas traduzidas e transcrição acessível. Mantidos os seis stop rules com LR (0,1; 0,2; 0,02; 0,1; 0,3; 0,2), critérios/nota do HINTS e D-dímero, cinco categorias da Tabela 8-5, epônimos e crédito bibliográfico. Commit: `a1e3f2e66babfd7ced32efcf530d573921b561ef`.
- Próximo trecho: Parte_01.md após a Tabela 8-5, começando por “Medical Error from Oversights in the Physical Examination”. Continuar com casos de exame físico incompleto e seção sobre radiologistas identificando achados óbvios que não foram reconhecidos no exame clínico; sinalizar qualquer frase cortada pelo fluxo de extração.


- 2026-10-27 — Bloco 065 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-065.md`; traduz erros por omissão no exame físico, exemplos clínicos, achados radiológicos que deveriam ter sido detectados clinicamente e causas sistêmicas de omissão. Preservados termos/epônimos como síndrome de Horner, gangrena de Fournier, regra da pupila e nomes das doenças; fragmento incompleto da extração foi sinalizado no cabeçalho. Commit: `00b188d549606d89201b52b3f752e8aa33fef83a`.
- Próximo trecho: seção “The Physical Examination as a Ritual Meaningful to Patient and Physician”, seguida de características dos rituais, percepção do paciente, transmissão de habilidades, placebo/nocebo e conclusão do capítulo. Preservar a citação de William Osler e nomes dos conceitos técnicos.


- 2026-10-27 — Bloco 066 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-066.md`; conclui a unidade sobre o exame físico com ritual clínico, percepção do paciente, transmissão de habilidades, placebo/nocebo e conclusão; acrescentado o agradecimento a George Verghese, PhD, que aparece antes das Figuras 9-1/9-2 no original. Commit do bloco: `c7be166d9dc15f1cf8289b3344be29804c5c37f9`; commit que acrescenta o agradecimento: `5aa5e9faeec3c0365eecf32038b78ae97447b3eb`.
- Próximo trabalho: início do conteúdo sobre burnout/bem-estar dos profissionais de saúde na mesma Parte_01. Figuras 9-1 e 9-2 têm legendas no manifesto (fatores associados ao burnout e soluções para burnout); localizar os parágrafos de origem antes de integrá-las, porque a extração Markdown colocou as figuras fora de ordem. Não misturar com o capítulo 8 já concluído.


- 2026-10-27 — Bloco 067 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-067.md`; inclui Figuras 9-1 e 9-2 com PNGs originais, legendas traduzidas, transcrição em português dos rótulos internos e crédito da fonte U.S. Surgeon General preservado. Traduz o fragmento legível sobre conexões profissionais, fortalecimento da força de trabalho, cultura de bem-estar e conclusão. O início da prosa associado às figuras estava ausente no fluxo extraído e foi explicitamente sinalizado, sem reconstrução inventada. Mantidos nomes oficiais, 20%, 61% e 80–90%. Commit: `6669d87790747caed3d5ea3c3b7b650034dd73de`.
- Próximo trecho: imagens do capítulo 10 — Figura 10-1 e Tabelas 10-1 a 10-4 — com legendas e estrutura acessível; recuperar as legendas e a ordem lógica pelo manifesto antes de criar o bloco.


- 2026-10-27 — Bloco 068 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-068.md`; suplemento visual do capítulo sobre erros diagnósticos. Figura 10-1 e recorte original da Tabela 10-1 preservados, com legendas traduzidas, rótulos do diagrama transcritos e os oito princípios da `National Academy of Medicine` em português. Também traduzida a prosa introdutória incorporada ao recorte, incluindo a estimativa 40.000–80.000 mortes anuais hospitalares nos EUA por erro diagnóstico, e a abertura da seção sobre vieses cognitivos. Commit: `83ee5389a67da7f5b2466490ae7d4fd2a78850e2`.
- Próximo bloco visual: Tabela 10-2 (“Selected Cognitive Biases Contributing to Diagnostic Errors”) com o PNG original `table-022-10-2-p0100.png` e tradução dos nove vieses listados; depois Tabelas 10-3/10-4, que possuem recortes de legenda e imagem principal separados na extração.


- 2026-10-27 — Bloco 069 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-069.md`; inclui a imagem original e a transcrição acessível da Tabela 10-2 com nove vieses cognitivos, suas definições e exemplos. Termos como *search satisficing*, framing bias e base-rate neglect foram traduzidos com formulação técnica em português. Commit: `e9295ab19e2ee674d03b578ec7618c71e4895e57`.
- Próximo bloco: Tabela 10-3, “Novos modelos para conceituar o diagnóstico e melhorar o diagnóstico”, composta de duas imagens de continuação (`table-024-10-3-p0100.png` e `table-025-10-3-p0101.png`). Preservar a ordem dos dois painéis e a fonte GD Schiff (2013).


- 2026-10-27 — Bloco 070 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-070.md`; Tabela 10-3, “Novos modelos para conceituar o diagnóstico e melhorar o diagnóstico”, traduzida nos dois painéis originais (`table-024-10-3-p0100.png` e `table-025-10-3-p0101.png`). Transcrição acessível mantém as colunas de pensamento tradicional versus novos paradigmas, com seções Geral, Práticas clínicas, Desafios/erros diagnósticos, Documentação/comunicação e Soluções sistêmicas; fonte G. D. Schiff, *Quality and Safety in Health Care*, 2013, preservada. A primeira gravação em nome não padronizado foi movida para o caminho consistente `parte-01-bloco-070.md` e o duplicado removido. Commit do conteúdo padronizado: `15b888147d6f89b5abc1913296cc7039e71b465f`.
- Próximo bloco: Tabelas 10-4 (“Exemplos de diagnósticos que não podem ser perdidos”) e 10-5 (“Tipos genéricos de armadilhas diagnósticas”); manter as imagens, traduzir todos os grupos/itens e preservar a prosa sobre sinais de alarme, evolução intermitente e erros diagnósticos.


- 2026-10-27 — Bloco 071 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-071.md`; traduz a prosa sobre incerteza diagnóstica e sinais de alarme e transcreve as Tabelas 10-4/10-5. Preservados o PNG composto `table-027-10-4-p0102.png` (contém ambas as tabelas e texto adjacente) e o recorte individual `table-026-10-5-p0102.png`, com as legendas e versão tabular acessível. Mantidos todos os grupos de “diagnósticos que não podem ser perdidos”, dez armadilhas diagnósticas e nomes próprios/termos oficiais. Commit: `c309998a6672887384ddf4c2310aa5c0d7cc563e`.
- Próximo trecho: Tabela 10-6, `imagens/parte_01/table-028-10-6-p0103.png`, que organiza funções de sistemas de informação para apoiar diagnóstico, seguida do parágrafo de encerramento do capítulo e autoria `Lenny López, Joseph R. Betancourt`.


- 2026-10-27 — Bloco 072 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-072.md`; Tabela 10-6 traduzida com PNG original e transcrição acessível das dez funções/exemplos de TI em saúde. Preservados `ChatGPT`, `Harrison’s`, `UpToDate`, créditos de G. Schiff/D. W. Bates e R. El-Kareh et al., e autores Lenny López/Joseph R. Betancourt. Inclui fechamento do capítulo sobre prevenção de erros diagnósticos. Commit: `22a8c43aec7662d9211ef811085b4cc18554b50d`.
- Próxima unidade da fonte: inicia capítulo sobre disparidades raciais e étnicas em saúde, com autores Lenny López/Joseph R. Betancourt. A prosa introdutória começa logo após essa assinatura; manter nomes de populações conforme a nomenclatura original, traduzindo a terminologia em português sem apagar categorias sociais/históricas da fonte.


- 2026-10-27 — Bloco 073 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-073.md`; início do capítulo sobre disparidades raciais/étnicas, incluindo Figura 11-1 (expectativa de vida por origem hispânica/raça/sexo, 2020) com 10 valores transcritos e Figura 11-2 (expectativa de vida por setor censitário, 2010–2015), ambas com PNG original, legenda traduzida e fontes oficiais. Preservados os valores econômicos de 2018, quedas de expectativa de vida de 2019–2021 e percentuais de contribuição por fatores. Commit: `1b83c44d03cecb2b555d96e16d61751acc8cbbde`.
- Próximo trecho: continuar evidências sobre disparidades na qualidade do cuidado, anexar Figura 11-3 com legenda e eventual transcrição de dados; preservar dados de transplante renal, procedimentos cardiovasculares, analgesia e cirurgia oncológica.


- 2026-10-27 — Bloco 074 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-074.md`; inclui evidências de disparidades no cuidado, Figura 11-3 (lista de espera para transplante renal), Figura 11-4 (medidas de qualidade por raça/etnia) e Figura 11-5 (mudanças nas disparidades 2000–2020). Os três PNGs originais estão vinculados aos textos e legendas traduzidas; Figuras 11-4/11-5 têm tabelas acessíveis com as contagens dos grupos e categorias. Também traduz a abertura de “Causas fundamentais das disparidades”, incluindo raça/racismo e o conceito `weathering effect`. Commit: `0b42a0fa2d2b99168c47f08451b28f6f6460a962`.
- Próximo trecho: continuar `Parte_01.md` após “weathering effect”, cobrindo racismo estrutural/residencial, uso de raça em algoritmos clínicos e estimativa de GFR (CKD-EPI); anexar Figura 11-6 (`imagens/parte_01/figure-024-11-6-p0108.png`) com legenda e transcrição acessível dos níveis do quadro social determinantes da saúde.


- 2026-10-27 — Bloco 075 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-075.md`; continuação sobre racismo estrutural, algoritmos de risco racializados (CKD-EPI/eGFR), aprendizado de máquina e viés de alocação, determinantes sociais da saúde, Figura 11-6 com imagem/legenda e transcrição da matriz, quatro temas do SVI e fatores de complexidade do sistema de saúde. Preservados NAM/IOM, NIMHD, CDC, CKD-EPI, GFR/eGFR e os valores +15,9%, ±30%, 80–90%. Commit: `39ec48af03c37cd8bbad44245414a6f277276336`.
- Próximo trecho: continuar fatores do sistema de saúde e avançar para fatores do prestador/paciente; incluir Figura 11-7 (mortalidade prematura por número de determinantes sociais desfavoráveis), Figura 11-8 (comunicação–satisfação/adesão/desfechos) e Figura 11-9 (dificuldades de comunicação por raça/etnia), com legendas e dados acessíveis transcritos dos PNGs. Preservar 25% dos hospitais/90% de pacientes negros Medicare, pesquisa com 6.722 adultos e percentuais 19%, 16%, 23%, 33%, 27%, além do dado de 42% dos médicos e 62% de emergência no trecho posterior.


- 2026-10-27 — Bloco 076 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-076.md`; conclui “Outros fatores do sistema de saúde” e traduz comunicação profissional–paciente. Figuras 11-8 e 11-9 mantidas com PNGs originais, legendas/fontes traduzidas e rótulos acessíveis; Figura 11-9 inclui tabela dos 6.722 entrevistados e percentuais (total 19%, brancos 16%, afro-americanos 23%, hispânicos/latinos 33%, asiático-americanos 27%). Preservados `Institute of Medicine`, `National Academy of Sciences` e `Commonwealth Fund Health Care Quality Survey`. Commit: `81af984f04d6b54ab739d4434911891f187492b8`.
- Próximo trecho: “Clinical Decision-Making” — incerteza clínica e estereótipos; manter a pesquisa sobre vieses implícitos, os valores de 42% dos médicos e 62% dos médicos de emergência, e seguir para fatores relacionados ao paciente/trust, Figura 11-10 e início das recomendações.


- 2026-10-27 — Bloco 077 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-077.md`; traduz “Clinical Decision-Making” (incerteza, estereotipagem, preconceito/discriminação e vieses implícitos), fatores relacionados ao paciente e confiança no sistema. Figura 11-10 mantida com legenda/fonte traduzidas e tabela acessível (tratamento injusto no passado: brancos 15%, negros 35%, hispânicos 36%; receio futuro: brancos 22%, negros 65%, hispânicos 58%). Preservados 42% dos médicos, 62% de medicina de emergência, o `Tuskegee Syphilis Study` e a `Kaiser Family Foundation`. Commit: `2cb8e14f3e5a6163ce3fa1de217c45a83851afcb`.
- Próximo trecho: início de “Key Recommendations to Address Racial/Ethnic Disparities in Health Care”; traduzir intervenções do sistema de saúde (coleta de dados de raça/etnia/idioma, dados de SDOH, seguro/acesso, diretrizes, intérpretes e diversidade da força de trabalho) com todos os percentuais e instituições preservados.


- 2026-10-27 — Bloco 075 complementado com a Figura 11-7 e tabela acessível de número em risco; commit `c0201ce08517eb709b6b21edc54a8af697fdbf51`.
- 2026-10-27 — Bloco 076 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-076.md`; Figuras 11-8/11-9 com legendas, fontes e dados de comunicação por raça/etnia; commit `81af984f04d6b54ab739d4434911891f187492b8`.
- 2026-10-27 — Bloco 077 enviado a `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-077.md`; tomada de decisão clínica, incerteza, estereótipos/vieses implícitos, confiança no sistema de saúde e Figura 11-10 com transcrição acessível (42% dos médicos; 62% em emergência; pesquisa com 3.884 pessoas e percentuais 15/35/36 e 22/65/58). Commit: `c09dad9cafd1df18379436ded5bebcc0469e8397`.
- Próximo trecho: continuar fatores do paciente após confiança no sistema de saúde; depois fatores do sistema/profissional, recomendações para reduzir disparidades, resumo e referências do capítulo. Preservar a ordem da fonte e continuar anexando os PNGs originais junto das legendas.


## Painel visual de progresso — checkpoint 2026-10-27
> Percentuais separados por etapa para não confundir blocos preparados com uma parte completa, validada ou pronta para publicação.

| Etapa | Progresso verificável | Barra |
|---|---:|---|
| Inventário estrutural da fonte | 20/20 partes e 505/505 capítulos indexados | `100% ██████████` |
| Blocos de tradução localizados e registrados no histórico desta branch | até o bloco 077 | `77 blocos; percentual global não calculado` |
| Parte 01 integralmente montada e validada como um único arquivo | 0/1 | `0% ░░░░░░░░░░` |
| Partes integralmente traduzidas e validadas | 0/20 confirmadas | `0% ░░░░░░░░░░` |
| PNGs originais transferidos para o GitHub | 0/3.516 registrados como transferidos no inventário | `0% ░░░░░░░░░░` |
| Revisão médica/editorial final aprovada | 0 partes aprovadas | `0% ░░░░░░░░░░` |
| Publicação em produção | não autorizada/não executada | `BLOQUEADA` |

**Como interpretar:** o bloco 077 é o último bloco de tradução encontrado nesta branch e cobre a discussão sobre tomada de decisão clínica, confiança no sistema de saúde e Figura 11-10. O número de blocos não é uma porcentagem confiável do livro: os blocos variam de tamanho, e ainda é necessário consolidar a cobertura exata contra os arquivos-fonte. Por isso, não declarar “77% concluído”.

### Continuidade imediata
- Próximo trecho editorial identificado no checkpoint: “Key Recommendations to Address Racial/Ethnic Disparities in Health Care”.
- Antes de traduzir o bloco 078, recuperar/abrir o trecho original correspondente e conferir sua continuidade com o final do bloco 077. Não reconstruir o original de memória.
- Conferir o PNG original de Figura 11-10 e demais assets referenciados; a presença de um caminho Markdown não comprova que o binário esteja versionado no GitHub.
- Manter todo o trabalho nesta branch. Sem sobrescrita integral, publicação, migração ou deploy até validação e autorização expressa.


## Política editorial — medicamentos sem disponibilidade confirmada no Brasil (2026-10-27)

### Objetivo
Adicionar notas contextuais para estudantes brasileiros sem alterar, resumir ou “corrigir” silenciosamente o texto traduzido do Harrison. A nota deve ficar visualmente separada do texto original/traduzido, junto à primeira menção relevante do medicamento ou no ponto clínico em que ele é discutido.

### Modelo de nota no AVA
> **Nota para o contexto brasileiro — situação regulatória/comercial**
> - **Medicamento/princípio ativo:** [nome conforme a fonte]
> - **Situação verificada:** [sem registro localizado na Anvisa / registro inativo ou cancelado / registrado, mas comercialização não confirmada / descontinuação notificada / indisponibilidade temporária relatada]
> - **Verificado em:** [AAAA-MM-DD]
> - **Fonte oficial:** [link direto para a consulta da Anvisa ou aviso oficial]
> - **Contexto clínico:** O texto original descreve o uso no contexto de sua fonte. Esta nota informa a situação brasileira e não constitui recomendação individual de prescrição, substituição ou importação.

### Regras para evitar afirmações incorretas
1. Não usar “não existe no Brasil” apenas porque uma busca por marca comercial não retornou resultado. Pesquisar princípio ativo, nome internacional, marca, apresentação e fabricante.
2. Distinguir ausência de registro, registro cancelado/inativo, registro válido sem comercialização confirmada, descontinuação comunicada e falta temporária/distribuição local. São situações diferentes.
3. Consultar primeiro a base oficial de medicamentos da Anvisa e, quando pertinente, a lista oficial de descontinuação. Guardar URL e data da consulta.
4. Se não for possível confirmar a disponibilidade comercial, escrever “disponibilidade comercial no Brasil não confirmada nesta consulta”, nunca “indisponível” como fato.
5. Não sugerir automaticamente substitutos terapêuticos. Se houver alternativa brasileira relevante, registrar somente após validação clínica e regulatória, deixando claro que a escolha depende de indicação, apresentação, dose, contraindicações e avaliação profissional.
6. Não mudar a tradução do Harrison nem inserir a nota dentro de uma citação do autor. A nota é uma camada editorial adicional, identificada como tal.
7. Reavaliar as notas antes da publicação e datar a verificação; registro e disponibilidade podem mudar.

### Fontes oficiais de referência
- Consulta de medicamentos da Anvisa: https://consultas.anvisa.gov.br/#/medicamentos/
- Sistema de Consultas da Anvisa: https://www.gov.br/anvisa/pt-br/sistemas/sistema-de-consultas
- Descontinuação de medicamentos: https://www.gov.br/anvisa/pt-br/assuntos/fiscalizacao-e-monitoramento/mercado/descontinuacao-de-medicamentos

### Estado de implementação
- [x] Padrão editorial definido e registrado.
- [ ] Criar componente visual de nota no AVA (callout independente do texto-fonte).
- [ ] Definir campos estruturados para medicamento, status, data e fonte.
- [ ] Aplicar somente aos medicamentos identificados e verificados; não inserir avisos genéricos sem evidência.
- [ ] Validar renderização e acessibilidade em desktop/mobile.
- [ ] Revisar as notas antes de qualquer publicação; nenhuma publicação autorizada por este registro.


### Checkpoint de tradução — bloco 078 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-078.md`, a partir do trecho da fonte recuperado no PDF de Harrison 22e sobre recomendações para enfrentar disparidades raciais/étnicas na assistência.
- Conteúdo traduzido: coleta/monitoramento de dados de raça, etnia e idioma; dados de determinantes sociais da saúde (SDOH); fontes nacionais de monitoramento; cobertura de seguro e acesso; diretrizes baseadas em evidências; interpretação linguística; representatividade da força de trabalho em saúde.
- Estatísticas e fontes citadas no trecho foram mantidas, incluindo 98/95/94%, 45/40/38%, cobertura ACA 16,3% → 8,8% → 7,7%, e composição da força de trabalho médica de 2021.
- Commit do bloco: `8132c809ef99e3de1e83465f95f8f62c9362e7cd`.
- Limite de integridade: o bloco termina com marcador explícito de continuidade pendente; ainda não está certificado como bloco completo. Próxima ação é recuperar a continuação exata da fonte e concluir as intervenções restantes sem inferir texto ausente.
- Imagens: este trecho recuperado não exigiu nova figura identificada; o PNG da Figura 11-10 segue referenciado no bloco 077, mas a transferência dos binários originais ao GitHub ainda não está confirmada. Não marcar upload de imagem como concluído.
- Produção/deploy: nenhum executado.


### Checkpoint de tradução — bloco 078 concluído (2026-10-27)
- A continuação da fonte foi recuperada diretamente do PDF, páginas físicas 111–113: intervenções para profissionais e pacientes, recomendações gerais, implicações para a prática clínica, conclusão e leituras adicionais do capítulo 11.
- O bloco 078 foi atualizado para incluir a sequência até o fim da seção de disparidades raciais/étnicas; a próxima seção da fonte inicia o capítulo 12, “Ethical Issues in Clinical Medicine”.
- Conteúdo adicionado: educação intercultural; impacto de raça/etnia/cultura na decisão clínica; participação dos pacientes; conscientização e pesquisa; competência cultural, prevenção de estereótipos e construção de confiança; conclusão e oito referências de leitura adicional.
- O bloco 078 agora não contém marcador de continuação pendente. Isso confirma o fechamento textual deste trecho, mas não significa que a Parte 01 esteja integralmente montada, revisada ou aprovada.
- Arquivo: `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-078.md`.
- Commit do bloco concluído: `17f036bc4d07efcac3d991542b129367ac61d283`.
- Figuras/imagens: não foi adicionada nova figura neste trecho. O upload binário dos 3.516 PNGs originais continua sem confirmação no GitHub; não marcar como concluído.
- Produção, migrações e deploy: intocados; sem autorização de release.
- Próximo trabalho: conferir o bloco 078 contra a extração completa para detalhes de fidelidade, depois avançar para o capítulo 12 a partir do texto-fonte, mantendo blocos sequenciais e referências verificáveis.


### Checkpoint de tradução — bloco 079 iniciado (2026-10-27)
- Iniciado o capítulo 12, “Ethical Issues in Clinical Medicine”, com autoria de Christine Grady e Bernard Lo, a partir das páginas físicas 113–114 do PDF.
- Traduzidos a introdução do capítulo, abordagens para problemas éticos e os princípios de respeito ao paciente, decisões sobre tratamento, tomada de decisão compartilhada e consentimento informado.
- O bloco termina deliberadamente com marcador de continuidade: o texto-fonte segue para exceções ao consentimento em emergências e outros princípios éticos, que ainda precisam ser recuperados e traduzidos.
- Arquivo: `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-079.md`.
- Commit: `2942c2a553265b45e3f452b3a65b4d114067128b`.
- Bloco 078 concluído textualmente e registrado no commit `17f036bc4d07efcac3d991542b129367ac61d283`; checkpoint de status atualizado no commit `8d1166d43700d0604c882ac4299317b162626082`.
- Progresso global permanece sem porcentagem de tradução integral: blocos variam de tamanho; Parte 01 ainda não foi consolidada em um único arquivo validado. Imagens originais: 0/3.516 transferências confirmadas no GitHub.
- Produção/deploy/migrações: intocados.


### Checkpoint de tradução — continuação do capítulo 12 (2026-10-27)
- Bloco 079 ampliado com a sequência verificada da fonte sobre atendimento de emergência sem consentimento quando cabível, limites do respeito às escolhas, avaliação de capacidade decisória, representantes, confidencialidade e início da beneficência.
- Commit da atualização do bloco 079: `bcdf280c385f28c85ceac358988cc9e121bd73f7`.
- Criado bloco 080 com tradução baseada nas páginas físicas 114–116: beneficência, acessibilidade econômica de medicamentos, políticas institucionais, justiça distributiva e alocação de recursos, ética das virtudes, juramentos/códigos, valores pessoais, objeções de consciência, médico como responsável pelo acesso a serviços e riscos ocupacionais.
- O bloco 080 termina com marcador de continuidade após “Riscos e encargos ocupacionais”; o trecho seguinte da fonte é “Moral Distress and Well-Being”, seguido de conflitos de interesse e demais questões profissionais. Portanto, o bloco 080 ainda não está completo.
- Arquivo: `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-080.md`.
- Commit do bloco 080: `794b18e8a15a8a694b189c9cadf1f0a57d1ee305`.
- Imagens originais: nenhuma transferência binária nova confirmada; contagem global continua 0/3.516 PNGs enviados ao GitHub.
- Produção, migrações e deploy permanecem intocados.


### Checkpoint de tradução — bloco 081 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-081.md`, com base direta nas páginas físicas 116–117 do PDF Harrison 22e.
- Conclui o capítulo 12 a partir de “Moral Distress and Well-Being”: sofrimento moral, conflitos de interesse, incentivos financeiros, relações com empresas farmacêuticas, formação de habilidades clínicas, resposta a erros médicos, comprometimento da capacidade profissional e ética em pesquisa.
- Inclui a continuação da seção de pesquisa clínica, tecnologias emergentes (terapias celulares/gênicas, IA e LLMs), pesquisa internacional, experiências clínicas internacionais, conclusão e leituras adicionais.
- O limite foi conferido contra a fonte: o capítulo 12 termina nas leituras adicionais da página física 117; o capítulo 13 começa em seguida e foi explicitamente excluído do bloco.
- Commit do bloco 081: `24209d3dc331b5ca271d3ca5ddb68d7f47f725c3`.
- Próxima etapa: abrir o bloco 081 no GitHub para conferência editorial e iniciar o capítulo 13 a partir da página física 117, mantendo a separação de capítulos. Ainda não há validação médica final.
- Imagens: nenhum PNG binário foi transferido nesta etapa; total confirmado no GitHub continua em 0/3.516.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 082 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-082.md`, com base nas páginas físicas 118–119 do PDF Harrison 22e.
- Inicia o capítulo 13, “Palliative and End-of-Life Care”, com autoria preservada, epidemiologia/causas de morte, Tabela 13-1 transcrita em tabela Markdown acessível, seção sobre local da morte, hospice, estrutura dos cuidados paliativos, avaliação abrangente, domínios físico/psicológico/social/espiritual e comunicação de más notícias.
- Foram preservados números, anos, denominadores, nomes oficiais de instrumentos e instituições, referências e URL. A Figura 13-1 tem legenda e fonte traduzidas, mas o PNG original não foi anexado nesta gravação; a transferência binária global permanece sem confirmação.
- O bloco termina com marcador de continuidade após o último parágrafo recuperado da página física 119; não foi marcado como capítulo completo.
- Commit do bloco 082: `8273fa305346960e80d7be1186d8272d6b111d69`.
- Próxima etapa: recuperar o parágrafo seguinte da fonte e continuar o capítulo 13 sequencialmente, preservando a terminologia e sem inferir trechos ausentes.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 083 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-083.md`, com base na página física 120 do PDF Harrison 22e.
- Continuação do capítulo 13: estruturas de comunicação para doenças graves (SPIKES, GUIDE, BREAKS, SHARE, ABCDE e Serious Illness Conversation Guide), avaliação contínua dos objetivos de cuidado e protocolo de sete etapas.
- Tabela 13-2 traduzida para formato Markdown acessível, com as seis etapas P-SPIKES, objetivos, perguntas/frases possíveis e fonte bibliográfica preservada.
- Limite do trecho registrado: a fonte continua após a Tabela 13-2; o bloco não encerra o capítulo. Não foi adicionado PNG da tabela nesta etapa, e o upload de mídia original permanece sem confirmação.
- Commit do bloco 083: `fcf12411b0507abc16d8fd5608561d9e91b46b4f`.
- Próxima etapa: recuperar as páginas físicas seguintes e continuar o capítulo 13 após a Tabela 13-2.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 084 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-084.md`, com base nas páginas físicas 121–122 do PDF Harrison 22e.
- Conteúdo: continuação da definição de objetivos de cuidado; planejamento antecipado, estatísticas de prevalência, seis etapas, Tabela 13-3 transcrita em Markdown, tipos de diretivas, aspectos legais norte-americanos, reembolso e início das intervenções sobre sintomas físicos.
- Tabelas 13-3 e 13-4 foram representadas em formato textual acessível. Nomes oficiais, percentuais, códigos de faturamento e URLs foram mantidos; incluída ressalva de que regras legais dos EUA não devem ser presumidas equivalentes à legislação brasileira.
- O trecho termina após a Tabela 13-4, cuja lista está transcrita; o capítulo 13 continua. PNGs originais não foram transferidos nesta etapa.
- Commit do bloco 084: `60d3fbf684df8d59cff827052b535311b7a7d963`.
- Próxima etapa: recuperar as páginas físicas seguintes e continuar o manejo dos sintomas físicos, sem extrapolar recomendações ou doses.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 085 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-085.md`, com base nas páginas físicas 123–124 do PDF Harrison 22e.
- Traduzidas a avaliação geral dos sintomas, frequência/tipos/avaliação da dor, intervenções farmacológicas e não farmacológicas, princípios gerais de analgesia com opioides, efeitos adversos, constipação, sonolência, risco de uso inadequado e início dos adjuvantes para dor neuropática.
- Figura 13-2 foi descrita textualmente no bloco; seu PNG original não foi anexado. Doses e afirmações farmacológicas foram mantidas como tradução da fonte, com nota explícita de que não são orientação de prescrição e requerem revisão médica/regulatória atual antes de uso no Brasil.
- O bloco termina no início da descrição posológica da gabapentina, pois a fonte continua na página seguinte; não foi marcado como seção completa.
- Commit do bloco 085: `1865f5c77c129371339182593d8bfc29877dd648`.
- Próxima etapa: recuperar a continuação da gabapentina e os adjuvantes para dor neuropática, seguindo a fonte sem atualizar silenciosamente os esquemas.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 086 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-086.md`, com base nas páginas físicas 125–126 do PDF Harrison 22e.
- Continuação dos adjuvantes para dor neuropática; constipação (frequência, etiologia, avaliação e intervenção); Tabela 13-5 convertida para Markdown; início da seção sobre náusea (frequência, etiologia e intervenção).
- Nomes de instrumentos, fármacos e receptores foram mantidos; doses que aparecem no texto-fonte estão explicitamente identificadas como tradução não validada para uso clínico atual no Brasil. Requer revisão médica/regulatória.
- O bloco termina antes da seção sobre dispneia; não encerra a parte de sintomas físicos. Tabela em formato textual, sem PNG original anexado.
- Commit do bloco 086: `afd285b37faf686f74432fe593e560f99b8f57b2`.
- Próxima etapa: traduzir a seção de dispneia e fadiga a partir da página física 126, seguindo a sequência do original.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 087 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-087.md`, com base nas páginas físicas 126–127 do PDF Harrison 22e.
- Traduzidas as seções sobre dispneia (frequência, avaliação e intervenções), Tabela 13-6 em Markdown, fadiga (frequência, etiologia, avaliação e intervenções) e sedação paliativa.
- Nomes de escalas e entidades mantidos; dados farmacológicos traduzidos da fonte e sinalizados como não validados para prescrição atual. Sedação paliativa marcada como procedimento especializado, proporcional e dependente de consentimento/protocolo.
- O bloco termina antes da seção de sintomas psicológicos/depressão, que continua na página física 127. Tabela 13-6 em texto; PNG original não anexado.
- Commit do bloco 087: `be406a5b339c8cf20ef7f57c56c0c89d1f914d08`.
- Próxima etapa: continuar a seção sobre depressão e outros sintomas psicológicos, respeitando o texto-fonte.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 088 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-088.md`, com base nas páginas físicas 128–129 do PDF Harrison 22e (páginas impressas 85–86).
- Traduzidas as intervenções para depressão em pacientes no fim da vida e o início da seção de delirium: frequência, etiologia, avaliação e primeiras intervenções.
- Mantida a sequência do original; os esquemas farmacológicos presentes na fonte foram identificados como conteúdo não validado para prescrição atual no Brasil e sujeitos a revisão médica/regulatória.
- O bloco termina no aviso à família diante dos primeiros sinais de delirium. A continuação do manejo do delirium, insônia e necessidades sociais/financeiras fica para o bloco seguinte.
- PNGs originais não foram anexados nesta etapa; nenhuma imagem foi recriada ou declarada como transferida.
- Commit do bloco 088: `5122b77c029c4a351a78642ee0146507bd52b03c`.
- Próxima etapa: continuar a partir da página física 129, com manejo do delirium, insônia e necessidades sociais.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 089 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-089.md`, baseado nas páginas físicas 129–131 do PDF Harrison 22e (páginas impressas 86–88).
- Traduzidos o restante do manejo de delirium, Tabela 13-7 em texto Markdown, insônia, encargos financeiros, relacionamentos, cuidadores familiares, necessidades existenciais e início da organização dos serviços de cuidados paliativos/hospice.
- Dados e políticas do Medicare, FMLA e hospice permanecem explicitamente identificados como contexto dos EUA, sem equivalência presumida com SUS ou legislação brasileira.
- Doses e recomendações clínicas da fonte estão marcadas como não validadas para uso atual no Brasil. As tabelas foram transcritas em texto; os PNGs originais não foram anexados nem declarados como transferidos.
- Commit do bloco 089: `54ba1d5f7e491698d1cf38524d370fde77384148`.
- Próxima etapa: continuar a seção de serviços paliativos, encaminhamento precoce e suspensão/não início de tratamentos de suporte à vida, a partir da página física 131.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 090 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-090.md`, com base nas páginas físicas 131–132 do PDF Harrison 22e (páginas impressas 88–89).
- Traduzidos a continuação dos serviços de cuidados paliativos e do encaminhamento precoce; aspectos legais e critérios de decisão sobre não iniciar/suspender intervenções de suporte à vida; práticas de retirada de ventilação mecânica; e a discussão sobre cuidados considerados fúteis.
- Dados do Medicare/hospice e referências jurídicas são explicitamente contextualizados como norte-americanos, sem extrapolação para o SUS ou para o direito brasileiro.
- Doses e condutas farmacológicas sobre retirada ventilatória foram identificadas como conteúdo da fonte que exige revisão especializada e não constitui protocolo validado para uso atual no Brasil.
- Commit do bloco 090: `b81d54c2922990f1cae22d66690c1a2af169ba63`.
- Próxima etapa: traduzir a seção subsequente sobre eutanásia e suicídio assistido por médico, preservando a distinção entre transcrição editorial e orientação jurídica.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 091 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-091.md`, com base nas páginas físicas 132–133 do PDF Harrison 22e (páginas impressas 89–90).
- Traduzida a seção sobre eutanásia e suicídio assistido por médico, incluindo a Tabela 13-8, terminologia, aspectos legais segundo a edição, dados de práticas e complicações relatadas, e abordagem clínica diante de pedidos.
- As definições e tabelas foram convertidas para Markdown. Os dados legais/estatísticos são identificados como descrições históricas da edição e não como orientação jurídica atual ou descrição da legislação brasileira.
- Commit do bloco 091: `6afda59dd5e2afb949db69d4cd1c9da671eac1cb`.
- Próxima etapa: cuidados nas últimas horas de vida, Tabela 13-9 e referências finais do capítulo 13.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 092 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-01-bloco-092.md`, com base nas páginas físicas 134–135 do PDF Harrison 22e (páginas impressas 91–92).
- Traduzidos os cuidados nas últimas horas de vida e a Tabela 13-9 em Markdown, além das referências bibliográficas e dos sites listados pela edição no encerramento do capítulo 13.
- Doses e condutas da tabela são sinalizadas como transcrição não validada para uso clínico atual no Brasil. URLs foram mantidas como referências da edição, sem afirmação de que continuam ativas.
- O bloco conclui o capítulo 13 conforme as páginas lidas. A tabela foi reconstruída em texto; o PNG original não foi anexado nem recriado.
- Commit do bloco 092: `cb968ecc35a453d2fb36fffb80d58da9e11a4455`.
- Produção, deploy e migrações permanecem intocados.

### Revisão de continuidade — blocos 089–090 (2026-10-27)
- Corrigida a formulação editorial sobre *benztropine* no bloco 089, eliminando uma pergunta provisória e mantendo o nome original junto da tradução para posterior validação no Brasil. Commit de correção: `e89a2f4e3cb2a6a8483cf0c27845d6b1950a89f6`.
- Removido do início do bloco 090 o parágrafo sobre MCCM/VBID já incluído no final do bloco 089, eliminando duplicação entre os blocos. Commit de correção: `8b8079c315db5d63c097cce2c54c847da9817134`.
- O próximo trabalho de tradução é o capítulo subsequente da Parte 1. Antes de declarar qualquer capítulo como pronto para publicação, ainda é necessária revisão editorial/médica e validação da preservação dos ativos gráficos originais.


### Checkpoint de tradução — bloco 093 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-093.md`, iniciando o capítulo 14, “Dor: fisiopatologia e manejo”, nas páginas físicas 136–138 do PDF Harrison 22e (páginas impressas 93–95).
- Traduzidos a introdução, o sistema sensorial da dor, nociceptores periféricos, sensibilização periférica e central, inflamação induzida por nociceptores, mecanismos centrais, dor referida, trato espinotalâmico e início da modulação da dor.
- Figuras 14-1 a 14-4 descritas textualmente e legendas/elementos da Figura 14-5 iniciados em texto; os gráficos originais não foram anexados ou recriados.
- O bloco termina com uma frase interrompida pelo limite da página-fonte; a tradução continuará na página seguinte, sem completar por inferência.
- Commit do bloco 093: `6c79109595537f4aa37eb0964cac9c01bd0437ce`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 094 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-094.md`, com base nas páginas físicas 139–140 do PDF Harrison 22e (páginas impressas 96–97).
- Traduzidas a continuação da modulação da dor, dor neuropática, dor mantida pelo sistema simpático, tratamento da dor aguda, aspectos de ácido acetilsalicílico/paracetamol/AINEs e inibidores seletivos de COX-2.
- Tabela 14-1 reconstruída em Markdown, incluindo analgésicos não opioides, opioides, antidepressivos e adjuvantes anticonvulsivantes. As doses e observações são explicitamente identificadas como reprodução de uma edição que requer revisão e não devem ser usadas como guia de prescrição.
- O bloco termina na discussão de inibidores de COX-2, em continuidade com a página-fonte seguinte. O gráfico/tabela original não foi anexado ou recriado.
- Commit do bloco 094: `a16ea08c3ec8e20e21b0afb062b164d1528f368e`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 095 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-095.md`, com base na página física 141 do PDF Harrison 22e (página impressa 98), em continuidade ao manejo farmacológico da dor aguda.
- Traduzidas as recomendações relativas aos inibidores seletivos de COX-2, opioides, efeitos adversos e monitoramento, PCA, vias alternativas, antagonistas opioides periféricos e associação de opioides com inibidores da COX.
- Esquemas de dose e afirmações sobre segurança permanecem marcados como transcrição da edição, não validados para prescrição atual.
- Commit do bloco 095: `6a9ecb7b67426fcc4993ed183cb0ba1f45858509`.
- Próxima etapa: seção de dor crônica, avaliação e tratamento multimodal.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 096 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-096.md`, com base nas páginas físicas 142–143 do PDF Harrison 22e (páginas impressas 99–100).
- Traduzidos a avaliação e o tratamento da dor crônica, antidepressivos, anticonvulsivantes, canabinoides e uso crônico de opioides. A Tabela 14-2 foi reconstruída em Markdown.
- Recomendações e menções às diretrizes norte-americanas permanecem atribuídas à edição consultada e não foram tratadas como orientações atuais do Brasil.
- O bloco introduz a seção sobre tratamento da dor neuropática, cuja continuação está no trecho seguinte.
- Commit do bloco 096: `1e3e9a3c6f56623c5daa5dd484d22cc9e55ce9d6`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 097 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-097.md`, com base na página física 144 do PDF Harrison 22e (página impressa 101).
- Traduzidas as Tabelas 14-3 e 14-4 sobre seleção, consentimento, monitoramento e checklist de terapia opioide crônica; continuado o tratamento da dor neuropática e incluídas as leituras adicionais do capítulo.
- As tabelas foram reconstruídas em Markdown e identificadas como conteúdo da edição consultada. A Tabela 14-3 cita uma diretriz de 2009 e a Tabela 14-4 conserva as orientações e os limiares apresentados pela fonte; ambos requerem conferência com diretrizes oficiais atuais antes de eventual aplicação.
- O bloco encerra o capítulo 14 conforme as páginas consultadas. Os gráficos/tabelas originais não foram anexados ou recriados.
- Commit do bloco 097: `fc1d2d00fa13e11693ca87c0178c2ac3e8630211`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 098 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-098.md`, iniciando o capítulo 15, “Desconforto torácico”, com base nas páginas físicas 145–146 do PDF Harrison 22e (páginas impressas 102–103).
- Traduzidas a introdução, epidemiologia, classificação de causas, isquemia/lesão miocárdica, características do desconforto isquêmico e Tabela 15-1 em Markdown.
- A Figura 15-1 foi descrita textualmente; o ativo gráfico original não foi anexado ou recriado. Percentuais da figura permanecem identificados como dados da fonte.
- Incluída nota de que o bloco é conteúdo didático, não instrumento de autodiagnóstico; a produção continua intocada.
- Commit do bloco 098: `cd095ca81f1ba7085b11ebd6fcdf75f16afdbaed`.
- Próxima etapa: continuar a etiologia do desconforto torácico e a abordagem do paciente.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 099 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-099.md`, com base nas páginas físicas 147–149 do PDF Harrison 22e (páginas impressas 104–106).
- Traduzidas as outras causas cardiopulmonares e não cardiopulmonares, o começo da abordagem do paciente, Tabela 15-2, a história clínica e o início do exame físico.
- A Tabela 15-2 foi reconstruída em Markdown; a Figura 15-2 foi descrita com as características listadas no texto extraído, sem inventar razões de verossimilhança que não aparecem numericamente no texto. O PNG original não foi anexado.
- O bloco termina na avaliação abdominal; o exame físico e as etapas diagnósticas continuam na página-fonte seguinte.
- Commit do bloco 099: `88a423bbb5136a026f363c55bdc78e50a305db6c`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 100 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-100.md`, com base nas páginas físicas 150–151 do PDF Harrison 22e (páginas impressas 107–108).
- Traduzidos exame físico (continuação), ECG, radiografia de tórax, biomarcadores cardíacos, ferramentas integradas de apoio à decisão, descrição das Figuras 15-3 e 15-4 e início da imagem coronariana/testes de estresse.
- As figuras 15-3 e 15-4 foram representadas textualmente; os arquivos gráficos originais não foram anexados ou recriados. Tabelas de escores foram reconstruídas em Markdown e mantidas como conteúdo da edição, não como protocolo validado.
- O bloco termina em uma frase aberta no limite da página-fonte, a ser continuada sem completar por inferência.
- Commit do bloco 100: `8b5e90c7b269127d4be1a5010a69b74817df8680`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 101 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-101.md`, com base nas páginas físicas 151–152 do PDF Harrison 22e (páginas impressas 108–109).
- Concluídos os testes de imagem sob estresse, ECG de esforço, ecocardiografia, ressonância magnética, avaliação ambulatorial e leituras adicionais do capítulo 15.
- O capítulo 15 está concluído conforme as páginas consultadas. Referências foram mantidas e traduzidas; imagens originais não foram transferidas.
- Commit do bloco 101: `8cf1c2b81be9227dc8fbf883b6586c0ab2bcdd4f`.
- Próxima etapa: iniciar o capítulo 16, “Dor abdominal”.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 102 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-102.md`, iniciando o capítulo 16, “Dor abdominal”, com base nas páginas físicas 152–153 do PDF Harrison 22e (páginas impressas 109–110).
- Traduzidas a introdução, os itens visíveis da Tabela 16-1, a classificação da Tabela 16-2 em Markdown e os mecanismos de dor por inflamação peritoneal e obstrução de vísceras ocas.
- A Tabela 16-1 está marcada como parcial, pois continua na fonte; o bloco termina em frase interrompida pelo limite da página, sem completar por inferência.
- Commit do bloco 102: `6d82f1890c63afea6789678d488d843ee3818188`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 103 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-103.md`, com base nas páginas físicas 153–154 do PDF Harrison 22e (páginas impressas 110–111).
- Traduzidos os distúrbios vasculares, dor da parede abdominal, dor referida de origem torácica/espinal/genital, crises metabólicas, imunocomprometimento e início das causas neurogênicas.
- Mantida a continuidade do capítulo 16, sem completar trechos por inferência. Não havia novos ativos gráficos a transferir neste bloco.
- Commit do bloco 103: `dcba1768764698f5d4368fbf610c2c2281821d81`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 104 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-104.md`, com base nas páginas físicas 155–156 do PDF Harrison 22e (páginas impressas 112–113).
- Concluídos os mecanismos de dor abdominal, diagnósticos diferenciais por localização (Tabela 16-3), abordagem clínica, exame físico, exames laboratoriais e de imagem, agradecimento e leituras adicionais.
- Tabela 16-3 reconstruída em Markdown; nenhum ativo gráfico original foi anexado ou recriado neste bloco.
- O capítulo 16 está concluído conforme as páginas extraídas.
- Commit do bloco 104: `ec86036ea93fa4010baef7d4cc94750938f6be54`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 105 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-105.md`, com base nas páginas físicas 156–158 do PDF Harrison 22e (páginas impressas 113–115).
- Traduzidas a introdução do capítulo 17, anatomia/fisiologia da cefaleia, avaliação de cefaleia aguda de início recente, Tabela 17-2, causas secundárias selecionadas, cefaleia diária crônica, Tabela 17-3, opções de prevenção e introdução ao manejo do uso excessivo de analgésicos.
- Tabelas 17-1 a 17-3 reconstruídas em Markdown a partir dos elementos da fonte; os esquemas farmacológicos foram identificados como conteúdo da edição a revisar antes de eventual uso clínico atual.
- O bloco termina na redução ambulatorial de analgésicos, em continuidade com a página seguinte.
- Commit do bloco 105: `7f6d9f1d2fe1d341bbf293f236a58c4aacc5edff`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 106 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-106.md`, com base nas páginas físicas 159–160 do PDF Harrison 22e (páginas impressas 116–117).
- Traduzidos o manejo hospitalar da cefaleia por uso excessivo de medicamentos, a cefaleia diária persistente de início recente, cefaleias por baixo ou alto volume/pressão de LCR, cefaleia pós-traumática, atenção primária e referências finais do capítulo 17.
- Tabela 17-4 reconstruída em Markdown; Figura 17-1 descrita em texto, sem anexar ou recriar o arquivo gráfico.
- Doses e procedimentos são marcados como conteúdo da edição a validar antes de qualquer uso clínico.
- O capítulo 17 está concluído conforme as páginas consultadas.
- Commit do bloco 106: `2a08775e1b657435ae4e3e0d251808cb54ceb3ff`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 107 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-107.md`, com base nas páginas físicas 161–163 do PDF Harrison 22e (páginas impressas 118–120).
- Iniciado o capítulo 18, “Dor lombar”: epidemiologia, classificação nociceptiva/neuropática/nociplástica, Tabela 18-1, evolução natural e etiologias nociceptivas (miofascial, discogênica, facetária e sacroilíaca).
- Figura 18-1 foi descrita em texto. A tabela foi reconstruída em Markdown; os arquivos gráficos originais não foram anexados nem recriados.
- O bloco termina na continuação dos testes provocativos para dor sacroilíaca, mantendo a sequência com a fonte.
- Commit do bloco 107: `922b7f40dc3ba7fde4804b346f679ec9af93404a`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 108 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-108.md`, com base nas páginas físicas 163–165 do PDF Harrison 22e (páginas impressas 120–122).
- Traduzidas hérnia de disco, estenose espinal, história/exame físico, Tabela 18-2 com manobras de exame físico, introdução aos sinais de alerta e imagem complementar.
- Figuras 18-2 a 18-4 descritas textualmente, sem anexar ou recriar arquivos gráficos. A tabela foi reconstruída em Markdown.
- O bloco termina na introdução dos sinais de alerta; a Tabela 18-4 e a continuação da avaliação seguem no próximo bloco.
- Commit do bloco 108: `24e2d11ade76aac357bfdcf4219405f40b1bb5f0`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 109 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-109.md`, com base nas páginas físicas 166–169 do PDF Harrison 22e (páginas impressas 123–126).
- Reconstruídas em Markdown as Tabelas 18-3 (etiologias, fatores de risco, apresentação, exame, diagnóstico e tratamento) e 18-4 (sinais de alerta e patologias associadas).
- Traduzidos ainda os testes eletrodiagnósticos e os bloqueios seletivos de raiz nervosa.
- A tabela terapêutica é conteúdo da edição e não um protocolo individualizado; exige revisão clínica atual. Imagens originais não foram anexadas nem recriadas.
- Commit do bloco 109: `36bcf1ba0fb61127a320d824455b6970863b9d0a`.
- Próxima etapa: manejo multimodal/interdisciplinar, farmacoterapia e terapias psicológicas da dor lombar.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 110 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-110.md`, com base nas páginas físicas 169–171 do PDF Harrison 22e (páginas impressas 126–128).
- Traduzidos tratamento multimodal/interdisciplinar, farmacoterapia, terapias psicológicas/físicas/integrativas, procedimentos intervencionistas, injeções epidurais, cirurgia e leituras adicionais.
- O capítulo 18 está concluído conforme as páginas consultadas. Recomendações terapêuticas são identificadas como conteúdo da edição, não como protocolo clínico individualizado.
- Commit do bloco 110: `5765472b6dee9393c2737a3be71ef69f92592889`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 111 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-111.md`, iniciando o capítulo 19, “Dor cervical”, com base nas páginas físicas 172–173 do PDF Harrison 22e (páginas impressas 129–130).
- Traduzidas a introdução, a abordagem clínica, testes físicos para radiculopatia/mielopatia, orientações sobre exames, Tabela 19-1 de características neurológicas por raiz e Tabela 19-2 de sinais para investigação adicional.
- Iniciada a discussão das causas degenerativas, incluindo radiculopatia e mielopatia cervical degenerativa.
- As tabelas foram reconstruídas em Markdown; as Figuras 19-1 e demais imagens originais não foram anexadas nem recriadas.
- Commit do bloco 111: `f5da752ad7029174955f54cd47f92dee8aa3a13d`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 112 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-112.md`, com base nas páginas físicas 174–175 do PDF Harrison 22e (páginas impressas 131–132).
- Traduzidas causas neoplásicas, infecciosas, vasculares, congênitas, autoimunes/inflamatórias, endócrinas/metabólicas, traumáticas e miofasciais da dor cervical, além do tratamento da dor cervical sem e com radiculopatia.
- Figuras 19-1 e 19-2 foram descritas textualmente; os ativos gráficos originais não foram anexados ou recriados.
- O bloco termina no tratamento cirúrgico da radiculopatia cervical; a continuação da seção de tratamento e as referências ficam para o próximo bloco.
- Commit do bloco 112: `172c8730975fd52be28c76bf6e5e59ebc70b65d8`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 113 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-113.md`, com base na página física 176 do PDF Harrison 22e (página impressa 133).
- Concluídos os diagnósticos diferenciais de dor originada no ombro/região cervicobraquial: síndromes do desfiladeiro torácico, plexo braquial e nervos periféricos, dor mecânica do ombro e leituras adicionais.
- O capítulo 19 está concluído conforme as páginas consultadas. As figuras originais não foram transferidas nem recriadas.
- Commit do bloco 113: `9d9a82831e001207e2e5f669dc94a4013d3bd38e`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 114 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-114.md`, com base nas páginas físicas 176–179 do PDF Harrison 22e (páginas impressas 133–136).
- Traduzidos o capítulo 20, “Febre”: temperaturas corporais normais, febre versus hipertermia, pirógenos e citocinas pirogênicas, mecanismos hipotalâmicos, avaliação clínica/laboratorial, febre em pacientes sob terapia anticitocina, tratamento e leituras adicionais.
- Tabela 20-1 foi reconstruída em Markdown e a Figura 20-1 foi descrita em texto; o ativo gráfico original não foi anexado nem recriado.
- Os valores e conceitos refletem o trecho da edição consultada e requerem revisão médica/editorial antes de eventual uso clínico.
- Commit do bloco 114: `d6408c36df639cf671ac18000016b4d08340094f`.
- Próxima etapa: iniciar o capítulo 21, “Febre e exantema”.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 115 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-115.md`, com base nas páginas físicas 180–182 do PDF Harrison 22e (páginas impressas 137–139).
- Iniciado o capítulo 21, “Febre e exantema”: abordagem clínica, morfologia das lesões, classificação dos exantemas e linhas iniciais da Tabela 21-1, reconstruídas em Markdown.
- A tabela está explicitamente marcada como parcial, pois continua nas páginas seguintes. Imagens de referência não foram anexadas nem recriadas.
- Commit do bloco 115: `c8e7aa30601583184410ff76aef7f4154cc1e663`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 116 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-116.md`, com base nas páginas físicas 183–184 do PDF Harrison 22e (páginas impressas 140–141).
- Continuação da Tabela 21-1 em Markdown: erupções periféricas e eritemas confluentes/descamativos, incluindo febres riquetsiais, doença de Lyme, dengue, febre tifoide, doença mão-pé-boca, eritema multiforme, endocardite e exantemas associados à COVID-19.
- A tabela continua nas páginas seguintes; os itens foram separados por categoria para facilitar revisão e preservar dados da fonte.
- Commit do bloco 116: `a9fef449a01214214b14ab0675bdfdaaa7a64620`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 117 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-117.md`, com base nas páginas físicas 185–186 do PDF Harrison 22e (páginas impressas 142–143).
- Ampliada a Tabela 21-1 em Markdown: DRESS, SSJ/NET, varicela, mpox, HSV, infecções disseminadas, rickettsiose variceliforme, pustulose exantemática, infecções bacterianas graves, RIME e vasculite urticariforme.
- A tabela continua nas páginas seguintes; as descrições e associações permanecem atribuídas à edição consultada, sem adicionar conclusões clínicas por inferência.
- Commit do bloco 117: `9916fad929a26fa75ea60f1caaa85cb880dcf81a`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 118 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-118.md`, com base nas páginas físicas 187–190 do PDF Harrison 22e (páginas impressas 144–147).
- Concluídas em Markdown as categorias nodulares, purpúricas e com úlceras/escaras da Tabela 21-1.
- Traduzida a discussão clínica sobre exantemas maculopapulares de distribuição central e iniciada a seção sobre erupções periféricas.
- Figuras citadas permanecem apenas descritas por referência; os arquivos gráficos originais não foram anexados nem recriados.
- Commit do bloco 118: `9a987965263b6354e79c255c521dac5ebec538a4`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 119 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-119.md`, com base nas páginas físicas 190–191 do PDF Harrison 22e (páginas impressas 147–148).
- Concluída a discussão clínica do capítulo 21 para as erupções eritematosas/descamativas, vesiculobolhosas/pustulosas, urticariformes, nodulares, purpúricas e com úlceras/escaras.
- Traduzidas as legendas das Figuras 21-3 a 21-8 e as leituras adicionais. Os arquivos gráficos originais não foram anexados nem recriados.
- O capítulo 21 está concluído conforme as páginas consultadas. A Tabela 21-1 foi reconstruída em Markdown distribuída nos blocos 115–118.
- Commit do bloco 119: `b3be9905b8829b7395419e7d4d150231e27e8310`.
- Próxima etapa: iniciar o capítulo 22, “Febre de origem indeterminada”.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 120 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-120.md`, com base nas páginas físicas 192–193 do PDF Harrison 22e (páginas impressas 149–150).
- Iniciado o capítulo 22, “Febre de origem indeterminada”: definição contemporânea da FOI conforme a edição, definição relacionada de inflamação de origem indeterminada, etiologia/epidemiologia, Tabela 22-1 reconstruída em Markdown e padrões regionais da investigação.
- Os critérios e percentuais são atribuídos à edição consultada e não foram apresentados como diretriz clínica atual independente.
- Commit do bloco 120: `296bd9ea4aa5c87514eef89ecdeaf8a5778cb866`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 121 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-121.md`, com base nas páginas físicas 194–195 do PDF Harrison 22e (páginas impressas 151–152).
- Traduzidos o diagnóstico diferencial da FOI e a primeira parte da Tabela 22-2: infecções bacterianas inespecíficas/específicas, fúngicas, parasitárias e virais, além de doenças reumáticas/autoimunes, vasculites, granulomatoses e síndromes autoinflamatórias.
- A Tabela 22-2 foi dividida por categoria etiológica; as causas listadas na fonte foram mantidas sem atualização clínica independente.
- Commit do bloco 121: `120fd0342117297dd64fb64a9a43cf17d52d69a6`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 122 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-122.md`, com base nas páginas físicas 194–196 do PDF Harrison 22e (páginas impressas 151–153).
- Concluída a Tabela 22-2 em suas categorias restantes: neoplasias, causas diversas e distúrbios termorregulatórios.
- Traduzida a abordagem diagnóstica estruturada da FOI, incluindo critérios de pesquisa, uso de pistas potencialmente diagnósticas, limitações de exames e a descrição textual da Figura 22-1.
- A tabela/figura foram reconstruídas em texto; o fluxograma gráfico original não foi anexado nem recriado.
- Commit do bloco 122: `d9d841014b71c0eac64b8842ed0958d5a05e55c1`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 123 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-123.md`, com base nas páginas físicas 196–198 do PDF Harrison 22e (páginas impressas 153–155).
- Concluídos o manejo da PET/TC e de alternativas de imagem, exames tardios e segunda opinião especializada, tratamento (antibióticos/tuberculostáticos, colchicina, AINEs, glicocorticoides e inibição de IL-1), prognóstico e leituras adicionais do capítulo 22.
- A Figura 22-2 foi preservada apenas como referência/descrição textual; o ativo gráfico original não foi anexado nem recriado.
- O capítulo 22 está concluído conforme as páginas consultadas.
- Commit do bloco 123: `214885ad4cf3d349aa20545c56a79941ff7f9396`.
- Próxima etapa: iniciar o capítulo 23, “Síncope”.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 124 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-124.md`, com base nas páginas físicas 198–200 do PDF Harrison 22e (páginas impressas 155–157).
- Iniciado o capítulo 23, “Síncope”: definição, epidemiologia, Tabela 23-1 de características de alto risco, fisiopatologia, padrões de EEG e início da classificação de síncope mediada neuralmente.
- Figuras 23-1 e 23-2 foram descritas textualmente; seus gráficos originais não foram anexados nem recriados.
- Commit do bloco 124: `8e307dd6168e767fcc7e47ed64552967d982534d`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 125 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-125.md`, com base nas páginas físicas 201–202 do PDF Harrison 22e (páginas impressas 158–159).
- Traduzidos subtipos e características clínicas da síncope mediada neuralmente, tratamento, Tabela 23-2 (causas de síncope) e início da hipotensão ortostática, incluindo sintomas e etiologias neurogênicas.
- Tabela 23-2 e Figura 23-3 foram reconstruídas/descrevidas em texto; os arquivos gráficos originais não foram anexados nem recriados.
- Commit do bloco 125: `c40810adc6faddacd4b1078d5a38e6eb09bd399e`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 126 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-126.md`, com base nas páginas físicas 202–204 do PDF Harrison 22e (páginas impressas 159–161).
- Traduzidos tratamento da hipotensão ortostática, síncope cardíaca, diagnóstico diferencial e avaliação inicial, incluindo testes autonômicos, monitorização cardíaca e avaliação psiquiátrica.
- Tabela 23-2 e figuras já descritas em blocos anteriores; nenhum arquivo gráfico original foi anexado ou recriado.
- Commit do bloco 126: `1e61d7add94e0f97434e330d53b0291b5ffd7b1f`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 127 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-127.md`, com base na página física 205 do PDF Harrison 22e (página impressa 162).
- Traduzidas as referências bibliográficas e encerrado o capítulo 23, “Síncope”, conforme as páginas consultadas.
- As figuras e tabelas do capítulo foram descritas/reconstruídas em texto nos blocos anteriores; os arquivos gráficos originais não foram anexados nem recriados.
- Commit do bloco 127: `a221427047050d8f1abd13e338dd6d853c03c0c0`.
- Próxima etapa: iniciar o capítulo 24, “Tontura e vertigem”.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 128 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-128.md`, com base nas páginas físicas 205–207 do PDF Harrison 22e (páginas impressas 162–164).
- Iniciado o capítulo 24, “Tontura e vertigem”: definição e tipos de tontura, história clínica, exame ocular/vestibular, teste do impulso cefálico, manobra de Dix–Hallpike, acuidade visual dinâmica, exames complementares, neurite vestibular e VPPB.
- Tabela 24-1 reconstruída em Markdown e Figura 24-1 descrita textualmente; os arquivos gráficos originais não foram anexados nem recriados.
- Commit do bloco 128: `ee1eb4ad4e4b039163c208db08bd7225fac02f5c`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 129 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-129.md`, com base nas páginas físicas 207–208 do PDF Harrison 22e (páginas impressas 164–165).
- Traduzidas enxaqueca vestibular, doença de Ménière, schwannoma vestibular, hipofunção vestibular bilateral, distúrbios vestibulares centrais e tontura funcional.
- Concluídos o tratamento geral da vertigem, a Tabela 24-2 e as leituras adicionais.
- A Tabela 24-2 foi reconstruída em Markdown; o ativo gráfico da Figura 24-1 foi apenas descrito no bloco 128, não anexado nem recriado.
- Commit do bloco 129: `487275b7e556a9df576294c6e66bd01cd1e724be`.
- O capítulo 24 está concluído conforme as páginas consultadas. Próxima etapa: capítulo 25, “Fadiga”.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 130 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-130.md`, com base nas páginas físicas 208–210 do PDF Harrison 22e (páginas impressas 165–167).
- Iniciado o capítulo 25, “Fadiga”: definição e distinções clínicas, epidemiologia, e diagnóstico diferencial psiquiátrico, neurológico, do sono, endócrino, hepatorrenal, metabólico/nutricional, infeccioso, medicamentoso, cardiovascular/pulmonar, oncológico, hematológico e imunomediado.
- O próximo bloco seguirá com gravidez, síndromes de causa pouco clara, história/exame físico e investigação laboratorial.
- Commit do bloco 130: `470ff920be65fa33507aa86354b2803b0243e636`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 131 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-131.md`, com base nas páginas físicas 210–211 do PDF Harrison 22e (páginas impressas 167–168).
- Traduzidos gravidez e síndromes de causa pouco clara, abordagem clínica à fadiga, história/exame físico, investigação laboratorial e tratamento, incluindo limitações e ressalvas de estratégias terapêuticas.
- O bloco termina antes do prognóstico e das leituras adicionais, que serão registrados em seguida.
- Commit do bloco 131: `fee457e161a9d58a000f2e2ea3bc6019ba08da9c`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 132 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-132.md`, com base na página física 211 do PDF Harrison 22e (página impressa 168).
- Traduzidos prognóstico e referências adicionais do capítulo 25.
- O capítulo 25, “Fadiga”, está concluído conforme as páginas consultadas.
- Commit do bloco 132: `28a14f17718a86a2d335b6d0498df3837640dbbd`.
- Próxima etapa: capítulo 26, “Causas neurológicas de fraqueza e paralisia”.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 133 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-133.md`, com base nas páginas físicas 211–213 do PDF Harrison 22e (páginas impressas 168–170).
- Iniciado o capítulo 26, “Causas neurológicas de fraqueza e paralisia”: definição, distinções clínicas, Tabela 26-1, sinais de neurônio motor superior/inferior, mecanismos de fraqueza e descrição textual das Figuras 26-1 e 26-2.
- A tabela foi reconstruída em Markdown e as figuras descritas em texto; os arquivos gráficos originais não foram anexados nem recriados.
- Commit do bloco 133: `16748138d4f00408ac76b4c3f459548edc355ca8`.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 134 (2026-10-27)
- Criado `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-134.md`, com base nas páginas físicas 213–215 do PDF Harrison 22e (páginas impressas 170–172).
- Traduzidos padrões de fraqueza por distribuição corporal (hemiparesia, paraparesia, quadriparesia, monoparesia, fraqueza distal/proximal e restrita), Tabela 26-2 de causas de fraqueza episódica, algoritmo de investigação inicial e referências.
- Figura 26-3 foi descrita textualmente; os arquivos gráficos originais não foram anexados nem recriados.
- O capítulo 26 está concluído conforme as páginas consultadas.
- Commit do bloco 134: `e72c42859b06be0ca80c7c15bca74475824078c7`.
- Próxima etapa: iniciar o capítulo 27, “Dormência, formigamento e perda sensorial”.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 135 (2026-10-27, UTC-03)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-135.md`.
- Fonte: páginas físicas 215–218 do PDF Harrison 22e (páginas impressas 172–175); início do capítulo 27, “Dormência, formigamento e perda sensorial”.
- Conteúdo traduzido: sintomas sensitivos positivos/negativos, terminologia, anatomia das vias sensitivas, exame clínico, sensibilidade primária e cortical, teste sensitivo quantitativo, estudos eletrodiagnósticos e localização das alterações sensitivas.
- A Tabela 27-1 foi reconstruída em Markdown e as legendas das Figuras 27-1, 27-2 e 27-3 foram traduzidas. **As imagens originais não foram transferidas nem recriadas**; seu envio e a vinculação aos caminhos reais continuam pendentes de Git LFS.
- O arquivo tem 3.139 palavras incluindo títulos e notas de revisão; permanece em staging, sem revisão médica/editorial concluída e sem autorização de publicação.
- Commit do bloco: `c086362ad8c86a0236b874f8ebb3ae3bfdd6dbdf`.
- Próximo trecho exato: continuação de “Nerve and Root”, a partir de mononeuropatias múltiplas, no PDF físico p. 218 (página impressa 175), seguindo para as demais localizações sensitivas.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 136 (2026-10-27, UTC-03)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-136.md`.
- Fonte: páginas físicas 218–219 do PDF Harrison 22e (páginas impressas 175–176), continuação e encerramento do capítulo 27.
- Conteúdo: mononeuropatias múltiplas e polineuropatias; neuronopatia sensitiva; localização em medula espinal, tronco encefálico, tálamo e córtex; crises sensitivas focais; sintomas psicogênicos; tratamento e leituras adicionais.
- As doses de medicamentos foram mantidas conforme a edição, acompanhadas de nota explícita de que não constituem prescrição e exigem revisão de atualidade, segurança e disponibilidade no Brasil.
- O arquivo contém 1.569 palavras incluindo títulos e notas editoriais. Continua em staging, sem aprovação médica/editorial e sem autorização de publicação.
- Commit do bloco: `34594728d36ced3f166e4c34bb443639160dac7f`.
- O capítulo 27 está traduzido em rascunho nos blocos 135–136. Próxima etapa: iniciar o capítulo 28, “Distúrbios da marcha, desequilíbrio e quedas”, a partir do PDF físico p. 220 (página impressa 177), bloco 137.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 137 (2026-10-27, UTC-03)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-137.md`.
- Fonte: páginas físicas 220–221 do PDF Harrison 22e (páginas impressas 177–178), início do capítulo 28, “Distúrbios da marcha, desequilíbrio e quedas”.
- Conteúdo: prevalência, anatomia e fisiologia da marcha, classificação geral, Tabela 28-1 reconstruída em Markdown, marcha cautelosa, marcha espástica/de pernas rígidas, parkinsonismo e congelamento da marcha, outros distúrbios do movimento e distúrbio frontal da marcha/hidrocefalia de pressão normal.
- Contagem do arquivo: 2.614 palavras, incluindo títulos e notas editoriais. Estatísticas da fonte foram mantidas sem validação independente.
- A Tabela 28-1 foi reconstruída a partir do texto extraído; as figuras/imagens originais não foram anexadas nem recriadas. O bloco permanece em staging, sem revisão médica/editorial concluída e sem autorização de publicação.
- Commit do bloco: `330ca86af37b66543d9dd921d1c222981f1aa377`.
- Próximo trecho exato: seção “Cerebellar Gait Ataxia” / “Ataxia da marcha de origem cerebelar”, continuação no PDF físico p. 221–222 (páginas impressas 178–179); próximo bloco 138.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 138 (2026-10-27, UTC-03)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-138.md`.
- Fonte: páginas físicas 221–223 do PDF Harrison 22e (páginas impressas 178–180), continuação do capítulo 28.
- Conteúdo: ataxia cerebelar da marcha; Tabela 28-2 reconstruída em Markdown; ataxia sensitiva; doença neuromuscular; distúrbios tóxicos/metabólicos; distúrbio funcional da marcha; abordagem da marcha lentamente progressiva; definição e mecanismos do equilíbrio.
- Contagem do arquivo: 1.416 palavras, incluindo títulos e notas. A extração textual da Tabela 28-2 não explica integralmente os símbolos “+”; isso foi documentado como pendência, sem inferir significado adicional.
- Nenhum gráfico original foi anexado/recriado. Conteúdo em staging, sem aprovação médica/editorial e sem autorização de publicação.
- Commit do bloco: `d4f078d96f03f674fed5f7fd2217689c15942599`.
- Próximo trecho: continuação de “Disorders of Balance”, incluindo Tabela 28-3 e avaliação de risco de quedas, a partir do PDF físico p. 223 (página impressa 180); próximo bloco 139.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 139 (2026-10-27, UTC-03)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-139.md`.
- Fonte: páginas físicas 223–224 do PDF Harrison 22e (páginas impressas 180–181), continuação e encerramento do capítulo 28.
- Conteúdo: avaliação de distúrbios do equilíbrio, quedas, fatores de risco, Tabela 28-3 reconstruída em Markdown, avaliação clínica e exame físico, padrões de queda, medidas de prevenção/reabilitação e leituras adicionais.
- Contagem do arquivo: 2.582 palavras, incluindo títulos e notas editoriais. Dados e limites foram mantidos conforme a edição; recomendações de prevenção precisam ser confrontadas com diretrizes brasileiras atuais antes de uso clínico.
- Nenhuma imagem original foi anexada ou recriada. O capítulo 28 está traduzido em rascunho nos blocos 137–139; todos continuam em staging, sem aprovação médica/editorial e sem autorização de publicação.
- Commit do bloco: `c113d3635e51847b1fd9290e1e68cd5179c05211`.
- Próximo trecho: iniciar o capítulo 29, “Confusão e delirium”, a partir do PDF físico p. 224 (página impressa 181), bloco 140.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 140 (2026-10-27, UTC-03)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-140.md`.
- Fonte: páginas físicas 224–226 do PDF Harrison 22e (páginas impressas 181–183), início do capítulo 29, “Confusão e delirium”.
- Conteúdo: apresentação e características clínicas; subtipos hiperativo/hipoativo; fatores de risco; epidemiologia e patogênese; abordagem clínica, critérios CAM; história, medicamentos e exame físico inicial.
- Contagem do arquivo: 2.700 palavras, incluindo títulos e notas. Percentuais históricos da edição foram preservados, sem recalcular ou atualizar silenciosamente.
- Nenhuma imagem original foi anexada ou recriada. O bloco permanece em staging, sem revisão médica/editorial e sem autorização de publicação.
- Commit do bloco: `7b60977c6a7212266247a4c0600c7296fecc7db5`.
- Próximo trecho: continuação do exame neurológico e investigação etiológica/manejo de delirium, a partir do PDF físico p. 226 (página impressa 183); próximo bloco 141.
- Produção, deploy e migrações permanecem intocados.


### Checkpoint de tradução — bloco 141 (2026-10-27, UTC-03)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-141.md`.
- Fonte: páginas físicas 226–228 do PDF Harrison 22e (páginas impressas 183–185), continuação da avaliação clínica do delirium.
- Conteúdo: achados do exame neurológico; Tabela 29-1 (diagnóstico diferencial); etiologias medicamentosas/tóxicas, metabólicas, infecciosas e cerebrovasculares; causas epilépticas e delirium no fim da vida; Tabela 29-2 (avaliação escalonada); investigação laboratorial e por neuroimagem, punção lombar e EEG.
- Contagem do arquivo: 1.913 palavras, incluindo títulos e notas editoriais. As tabelas foram reconstruídas em Markdown a partir da extração textual.
- Nenhuma imagem original foi transferida ou recriada. Conteúdo em staging, sem revisão médica/editorial e sem autorização de publicação.
- Commit do bloco: `a300a8689279eeee1c2409ae0b4d91678b9f794e`.
- Próximo trecho: tratamento e prevenção do delirium, a partir do final da página física 228 (página impressa 185); próximo bloco 142.
- Produção, deploy e migrações permanecem intocados.


## CORREÇÃO DE PROCEDIMENTO — 2026-10-27 (prioridade máxima)

A fonte obrigatória de tradução deste trabalho é o pacote enviado em Markdown: `harrison_S/Parte_01.md` a `Parte_20.md`, junto a `harrison_S/imagens/parte_01/` … `parte_20/` e seus manifestos. O pacote foi validado: 20 Markdown UTF-8, 3.516 PNG íntegros, 3.516 referências de imagem encontradas e nenhuma referência ausente (ver `harrison-source-validation.md` e `harrison-source-manifest.csv` na Library).

**Importante:** os blocos `parte-02-bloco-135.md` até `parte-02-bloco-141.md` foram redigidos com base no PDF, e não foram comparados linha a linha com `Parte_02.md`. Foram marcados com aviso de QUARENTENA EDITORIAL e não podem ser tratados como tradução fiel, consolidados, importados ou publicados. Preservam-se apenas como rascunhos de referência; devem ser substituídos por tradução realizada diretamente do Markdown-fonte.

A partir desta correção:
1. Usar `Parte_02.md` como única fonte textual do próximo trecho; não reconstruir texto a partir do PDF.
2. Preservar literalmente a ordem e os caminhos Markdown das imagens. Relacionar cada legenda à imagem indicada no próprio arquivo e validar com `harrison-ava-assets-manifest.csv`.
3. Não inventar, recriar ou substituir imagens originais. A transferência binária de PNGs para o armazenamento de destino permanece uma etapa própria e pendente.
4. Traduzir em lotes sequenciais, mantendo tabelas, listas, links, legendas, nomes próprios, referências e estrutura; comparar o início/fim de cada lote com o arquivo-fonte antes de registrá-lo como concluído.
5. Nunca declarar um bloco como fiel ou pronto antes da comparação direta com o Markdown original.

O checkpoint editorial válido de continuidade para uma nova tradução deve ser reestabelecido lendo `Parte_02.md` do pacote enviado e identificando o próximo segmento textual exato. O avanço dos blocos 135–141 não conta como cobertura fiel do original.


### Retomada corrigida diretamente do Markdown-fonte — 2026-10-27
- **Bloco 135 refeito e retirado da quarentena:** `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-135.md`.
- Fonte direta: `harrison_S/Parte_02.md`, linhas 8445–8661. Commit: `413a2fedb3e64be9d3194ab09550a74b7ec569e6`.
- Caminho da imagem original preservado literalmente: `imagens/parte_02/figure-046-27-1-p0216.png`; legenda traduzida após a imagem no mesmo ponto do Markdown.
- A origem contém um trecho truncado/misturado na seção de terminologia. A lacuna foi explicitamente sinalizada; não foi preenchida consultando o PDF nem por inferência.
- **Blocos 136–141 continuam em quarentena** até serem refeitos diretamente das linhas correspondentes de `Parte_02.md`, preservando todas as referências às imagens e a ordem original.
- Próxima faixa-fonte: `Parte_02.md`, a partir da linha 8662.


### Retomada corrigida — novos checkpoints diretos do Markdown
- **Bloco 136 refeito e retirado da quarentena:** `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-136.md`; fonte `Parte_02.md`, linhas 8662–8975; commit `2be1de2bc8d1097adc4e653dafefb291ce3cff4e`.
  - Caminhos originais preservados: `imagens/parte_02/table-044-27-1-p0217.png`, `figure-047-27-2-p0217.png`, `figure-048-27-3-p0218.png`.
- **Bloco 137 refeito e retirado da quarentena:** `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-137.md`; fonte `Parte_02.md`, linhas 8976–9076; commit `bd421acd56276d3285fd572f62e087ab052862d5`.
  - Caminho original preservado: `imagens/parte_02/table-045-28-1-p0220.png`.
- Lacunas presentes no próprio Markdown foram sinalizadas no texto, sem preenchimento a partir do PDF ou por inferência.
- **Blocos 138–141 permanecem em quarentena** até serem substituídos por tradução direta das linhas correspondentes do Markdown.
- Próxima faixa de origem: `Parte_02.md`, linha 9077 em diante.


### Checkpoint de recuperação — blocos 135–141 refeitos a partir de Parte_02.md (2026-10-27)
O aviso anterior de quarentena para os blocos 135–141 fica **superado para os arquivos atuais**: cada um foi substituído por tradução direta de um intervalo identificado de `harrison_S/Parte_02.md`. Os rascunhos anteriores derivados do PDF não foram usados como texto-fonte.

| Bloco atual | Fonte Markdown | Commit mais recente do conteúdo |
|---|---|---|
| 135 | linhas 8445–8661 | `413a2fedb3e64be9d3194ab09550a74b7ec569e6` |
| 136 | linhas 8662–8975 | `dc93f842d31dee136cd4c8fda0b606c748b839bc` |
| 137 | linhas 8976–9076 | `bd421acd56276d3285fd572f62e087ab052862d5` |
| 138 | linhas 9077–9245 | `842a9b5fa9281c56ae85c8f63bb34406eb77a3a8` |
| 139 | linhas 9248–9351 | `388d1ad848a916458bc6518ac24e4316b366a9cb` |
| 140 | linhas 9353–9588 | `4f14fde19cca9c123e3b1d2c78c20953c1c6a522` |
| 141 | linhas 9589–9687 | `31518cd115afabe86d3eca525cc0418559c5711b` |

Caminhos de imagens preservados no Markdown:
- Bloco 135: `imagens/parte_02/figure-046-27-1-p0216.png`.
- Bloco 136: `imagens/parte_02/table-044-27-1-p0217.png`, `figure-047-27-2-p0217.png`, `figure-048-27-3-p0218.png`.
- Bloco 137: `imagens/parte_02/table-045-28-1-p0220.png`.
- Bloco 138: `imagens/parte_02/table-046-28-2-p0222.png`.
- Bloco 140: `imagens/parte_02/table-047-28-3-p0223.png`.
- Bloco 141: `imagens/parte_02/table-048-29-1-p0227.png` e `table-049-29-2-p0228.png`.

**Problemas encontrados no próprio Markdown-fonte:** há trechos cortados ou misturados na seção de terminologia do capítulo 27 (linhas 8505–8510), na transição de texto próxima à Tabela 28-1 (linha 9018) e na organização de conteúdo do capítulo 29. As lacunas foram sinalizadas e não foram reconstruídas usando o PDF. A sequência após a linha 9687 passa para o início de “Coma” e insere mais adiante a Figura 29-1; esse ordenamento foi documentado, não corrigido silenciosamente.

**Limite de conclusão:** os textos foram refeitos a partir do Markdown; ainda não houve revisão médica/editorial final. Os caminhos relativos das imagens estão preservados, mas a transferência binária dos 3.516 PNGs para o repositório/armazenamento de publicação continua pendente. Não houve deploy, publicação nem alteração da produção.

Próxima faixa-fonte exata: `harrison_S/Parte_02.md`, a partir da linha 9688, mantendo a ordem do arquivo e registrando qualquer mistura estrutural encontrada.


### Checkpoint de tradução direta do Markdown — bloco 142 (2026-10-27)
- Arquivo: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-142.md`.
- Fonte direta: `harrison_S/Parte_02.md`, linhas 9688–9767.
- Tradução feita na ordem literal do Markdown. O trecho inclui início do conteúdo sobre coma, checklist de delirium, Figura 29-1 e manejo agudo do delirium; o próprio Markdown intercala esses conteúdos e interrompe a frase sobre estado vegetativo. A mistura foi mantida e documentada, sem reordenar ou completar com o PDF.
- Caminho original preservado: `imagens/parte_02/figure-049-29-1-p0229.png`.
- Commit: `b7919409777b31bea67abe743e87ca08f4c84d11`.
- Próxima faixa-fonte: `Parte_02.md`, linha 9768 em diante. Revisão médica/editorial continua pendente.

### Estado atual da recuperação
- Blocos 135–142 foram agora gravados a partir de intervalos identificados do Markdown original; os rascunhos antigos derivados do PDF foram substituídos nos blocos 135–141.
- A ordem e os caminhos das imagens presentes no Markdown foram preservados. O conteúdo de texto embutido nas imagens originais Tabela 29-1 e Tabela 29-2 permanece apenas nas imagens, pois a fonte Markdown não traz transcrição textual desses quadros.
- O pacote original contém 3.516 PNGs válidos, mas **a transferência binária desses arquivos para o repositório/armazenamento de publicação continua pendente**. Preservar o caminho Markdown não significa que a imagem já esteja hospedada na branch.
- Nenhum deploy, publicação ou alteração de produção foi executado.


### Checkpoint de tradução direta do Markdown — bloco 143 (2026-10-27)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-143.md`.
- Fonte direta: `harrison_S/Parte_02.md`, linhas 9768–9909. Commit: `3d4d92dcaf4140bf26a6ad6ff42f2d37b9de11df`.
- Conteúdo: prognóstico dos estados vegetativo e de consciência mínima; mutismo acinético, abulia, catatonia e estado de encarceramento; anatomia e fisiologia do coma; herniações transtentoriais.
- Caminhos originais preservados: `imagens/parte_02/figure-050-30-1-p0230.png` e `imagens/parte_02/figure-051-30-2-p0231.png`. O Markdown-fonte não fornece legenda textual da Figura 30-1; isso foi explicitado, sem inventar legenda.
- A lacuna no texto original após “The” e o fragmento “and (D) foraminal.” foram anotados, sem completar a partir do PDF.
- Próxima faixa-fonte: `Parte_02.md`, linha 9910 em diante. Revisão médica/editorial permanece pendente; a transferência binária das imagens continua pendente.


### Checkpoint de tradução direta do Markdown — bloco 144 (2026-10-27)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-144.md`.
- Fonte direta: `harrison_S/Parte_02.md`, linhas 9910–10070. Commit: `73871f6dff768cb8e3b4701d44e8110421df472c`.
- Conteúdo: coma devido a alterações metabólicas, medicamentos e toxinas; coma epiléptico; dano estrutural bilateral difuso; abordagem inicial, história clínica, exame físico geral e início do exame neurológico.
- O texto foi traduzido na ordem do Markdown, inclusive a interrupção da seção de posturas de decorticação/descerebração no final do intervalo. Nenhuma lacuna foi completada pelo PDF.
- Próxima faixa-fonte: `Parte_02.md`, linha 10071 em diante. Revisão médica/editorial pendente. As imagens binárias continuam sem transferência ao repositório; não houve deploy nem publicação.


### Checkpoint de tradução direta do Markdown — bloco 145 (2026-10-27)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-145.md`.
- Fonte direta: `harrison_S/Parte_02.md`, linhas 10071–10230. Commit: `7cd98e6d902182544ca4df774a2458687e4425a3`.
- Conteúdo: nível de despertar; reflexos do tronco encefálico; sinais pupilares; movimentos oculares; reflexos oculocefálico e oculovestibular.
- Caminho original preservado: `imagens/parte_02/figure-052-30-3-p0233.png`.
- O Markdown-fonte contém fragmentos interrompidos e texto isolado (“neurons”), que foram documentados sem completar pelo PDF.
- Próxima faixa-fonte: `Parte_02.md`, linha 10231 em diante. Revisão médica/editorial pendente; imagens binárias ainda não transferidas para o repositório; produção não alterada.


### Checkpoint de tradução direta do Markdown — bloco 146 (2026-10-27)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-146.md`.
- Fonte direta: `harrison_S/Parte_02.md`, linhas 10231–10390. Commit: `03c397822351d13694ea25e4402f6ad438f2e34f`.
- Conteúdo: reflexo corneano; padrões respiratórios; exames laboratoriais e de imagem; diagnóstico diferencial do coma; Tabela 30-1 reconstruída a partir do texto Markdown; avaliação de coma cerebrovascular e início da seção sobre hidrocefalia aguda.
- Caminho original da tabela preservado: `imagens/parte_02/table-050-30-1-p0234.png`.
- O início deste bloco completa a frase interrompida sobre o reflexo corneano ao fim do bloco 145. A faixa termina com outra frase incompleta sobre hidrocefalia, mantida para continuação no próximo bloco.
- Próxima faixa-fonte: `Parte_02.md`, linha 10391 em diante. Revisão médica/editorial pendente; transferência binária das imagens ainda não concluída.


### Checkpoint de tradução direta do Markdown — bloco 147 (2026-10-27)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-147.md`.
- Fonte direta: `harrison_S/Parte_02.md`, linhas 10391–10540. Commit: `d6272431dbce44400c8aeef63b9425fe12a29b5d`.
- Conteúdo: continuação da hidrocefalia aguda; critérios de morte encefálica; tratamento e prognóstico do coma; início da introdução ao capítulo/seção de demência conforme a sequência literal do Markdown.
- Nenhuma nova imagem está referenciada nesta faixa. A ordem original, inclusive a transição para demência, foi mantida.
- Próxima faixa-fonte: `Parte_02.md`, linha 10541 em diante. Revisão médica/editorial pendente; transferência binária das imagens ainda não concluída.


### Checkpoint de tradução direta do Markdown — bloco 148 (2026-10-27)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-148.md`.
- Fonte direta: `harrison_S/Parte_02.md`, linhas 10541–10714. Commit: `7e29073f53d50a8fd4aefd220ab916081b160b0a`.
- Conteúdo: continuação da introdução à demência; anatomia funcional; causas; fatores de risco e condições potencialmente reversíveis; CCL, CCBL e demência rapidamente progressiva; bases moleculares das demências degenerativas.
- Caminhos originais preservados: `imagens/parte_02/table-051-31-1-p0237.png` e `imagens/parte_02/table-052-31-2-p0238.png`.
- A frase de fatores de risco termina incompleta em “Improved” no Markdown; o ponto foi anotado sem completar pelo PDF.
- Próxima faixa-fonte: `Parte_02.md`, linha 10715 em diante. Revisão médica/editorial pendente; não houve publicação, deploy ou alteração de produção.


### Checkpoint de tradução direta do Markdown — bloco 149 (2026-10-27)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-149.md`.
- Fonte direta: `harrison_S/Parte_02.md`, linhas 10715–10870. Commit: `48d38049d61f71711fa8cdf775af011028e0cd73`.
- Conteúdo: tabela textual da base molecular das demências; início da abordagem do paciente com demência; Tabelas 31-3 e 31-4 reconstruídas em Markdown, com as imagens originais nos pontos de uso; início do diagnóstico diferencial por idade de início.
- Caminhos preservados: `imagens/parte_02/table-053-31-3-p0238.png` e `imagens/parte_02/table-054-31-4-p0239.png`.
- O trecho-fonte termina no meio da frase sobre demência de início tardio; a continuação segue no próximo bloco.
- Próxima faixa-fonte: `Parte_02.md`, linha 10871 em diante. Revisão médica/editorial pendente; PNGs ainda não transferidos ao repositório; produção intacta.


### Checkpoint de tradução direta do Markdown — bloco 150 (2026-10-27)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-150.md`.
- Fonte direta: `harrison_S/Parte_02.md`, linhas 10871–11040. Commit: `105c72ebf73a61f197c64add28c35f833d1cc1e8`.
- Conteúdo: diagnóstico diferencial por idade de início; investigação de RPD e causas tratáveis; exame físico/neurológico; avaliação cognitiva, funcional e neuropsiquiátrica; início dos exames laboratoriais e padrões de neuroimagem.
- Não há referências novas a imagens Markdown explícitas neste intervalo. As referências cruzadas às Figuras 31-1, 31-2 e 31-3 permanecem no texto, conforme a fonte.
- A última frase sobre o padrão FDG-PET da DCL fica interrompida em “while” no Markdown e será continuada no próximo bloco.
- Próxima faixa-fonte: `Parte_02.md`, linha 11041 em diante. Revisão médica/editorial pendente; nenhuma publicação ou alteração de produção.


### Checkpoint de tradução direta do Markdown — bloco 151 (2026-10-27)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-151.md`.
- Fonte direta: `harrison_S/Parte_02.md`, linhas 11041–11200. Commit: `68233be8584b4577a1a4df9641371ca20c2488f2`.
- Conteúdo: biomarcadores de DA e DCL; PET com amiloide e tau; marcadores de LCR e sangue; considerações globais; início do tratamento da demência.
- Caminhos de imagens preservados: `imagens/parte_02/figure-053-31-1-p0241.png`, `figure-054-31-2-p0241.png` e `figure-055-31-3-p0241.png`.
- O texto-fonte interrompe a frase sobre tratamento com levetiracetam no final deste bloco; a continuação será mantida no próximo arquivo.
- Próxima faixa-fonte: `Parte_02.md`, linha 11201 em diante. Revisão médica/editorial pendente; a transferência binária das imagens ainda não foi concluída.


### Checkpoint de tradução direta do Markdown — bloco 152 (2026-10-27)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-152.md`.
- Fonte direta: `harrison_S/Parte_02.md`, linhas 11201–11360. Último commit: `c63837a64324e87176be3e44ee6fc0f04cd10a88`.
- Conteúdo: tratamento farmacológico e não farmacológico da demência; segurança e apoio a cuidadores; início do capítulo sobre redes neurais, rede perissilviana, áreas de Broca/Wernicke e afasias.
- Caminho original preservado: `imagens/parte_02/figure-056-32-1-p0243.png`. A introdução/legenda dessa figura não aparece no trecho do Markdown e foi assinalada como lacuna, sem reconstrução.
- Acrescentada uma nota editorial separada para verificar na Anvisa a situação brasileira dos fármacos mencionados junto a aprovações da FDA (brexpiprazol, aducanumabe, lecanemabe e donanemabe); nenhuma disponibilidade foi presumida.
- Próxima faixa-fonte: `Parte_02.md`, linha 11361 em diante. Revisão médica/editorial pendente, imagens binárias ainda não transferidas ao repositório e produção sem alterações.


### Correção de posição da imagem — bloco 153
- O bloco `parte-02-bloco-153.md` foi ajustado para manter a Tabela 32-1 no ponto exato da fonte: inserida dentro do parágrafo sobre afasia de Wernicke, após “A produção da linguagem é fluente, mas bastante” e antes da continuação “parafásica e circunlocutória”.
- Caminho preservado: `imagens/parte_02/table-055-32-1-p0244.png`.
- Commit de correção: `b452b89234d22586e6eb0af9f9de0b9fc0158dd1`.


### Checkpoint de tradução direta do Markdown — bloco 154 (2026-10-27)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-154.md`.
- Fonte direta: `harrison_S/Parte_02.md`, linhas 11521–11690. Commit: `e4c0a0cadd5fa7676bd0c63aa1e5f2dacb869bdd`.
- Conteúdo: afasias de condução, transcorticais, global, de isolamento, anômica e subcortical; surdez verbal pura; alexia sem agrafia; apraxias; síndrome de Gerstmann; início da seção sobre pragmática e prosódia.
- Não há novos caminhos de imagem nesta faixa. Referências cruzadas aos capítulos e Tabela 32-1 foram mantidas.
- A seção termina no meio da definição de pragmática; a continuação seguirá no próximo bloco.
- Próxima faixa-fonte: `Parte_02.md`, linha 11691 em diante. Revisão médica/editorial pendente; nenhuma publicação ou alteração de produção.


### Checkpoint de tradução direta do Markdown — bloco 155 (2026-10-27)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-155.md`.
- Fonte direta: `harrison_S/Parte_02.md`, linhas 11691–11850. Commit: `e132ba72bbc065400b0cb7913dffd3e8ec5ba67c`.
- Conteúdo: pragmática e prosódia; APP e subtipos; rede parietofrontal para orientação espacial; negligência hemispatial e início do exame clínico.
- Caminhos das imagens preservados: `imagens/parte_02/figure-057-32-2-p0247.png` e `imagens/parte_02/figure-058-32-3-p0248.png`. As legendas foram traduzidas e mantidas após cada imagem.
- A frase do exame clínico termina no meio do período no fim desta faixa, para continuação no próximo bloco.
- Próxima faixa-fonte: `Parte_02.md`, linha 11851 em diante. Revisão médica/editorial pendente; nenhuma publicação ou alteração de produção.


### Checkpoint de tradução direta do Markdown — bloco 156 (2026-10-27)
- Arquivo criado: `content/medicina-harrison/translation-staging/pt-br/parte-02-bloco-156.md`.
- Fonte direta: `harrison_S/Parte_02.md`, linhas 11851–12010. Commit: `bfa623af4500fa390e459a1de1ef8120c5f83eb0`.
- Conteúdo: avaliação clínica da negligência hemispatial, síndrome de Bálint, simultanagnosia, apraxias espacial/construtiva, atrofia cortical posterior, prosopagnosia/agnosia visual, demência semântica e início da rede límbica.
- Caminho original preservado: `imagens/parte_02/figure-059-32-4-p0249.png`; legenda traduzida na posição original, no meio da frase fragmentada sobre reconhecimento de objetos por sons.
- A última frase sobre funções do sistema límbico foi interrompida no final do intervalo e será continuada no próximo bloco.
- Próxima faixa-fonte: `Parte_02.md`, linha 12011 em diante. Revisão médica/editorial pendente; nenhuma publicação ou alteração de produção.


## ALERTA DE FIDELIDADE — checkpoints anteriores ao bloco 135 (2026-10-27)

A recuperação direta do Markdown nesta sessão cobre atualmente os blocos 135–156 da Parte 02, cada um ligado a intervalos de linhas de `harrison_S/Parte_02.md`. **Isso não valida automaticamente os blocos 001–134.** Vários checkpoints anteriores descrevem sua fonte apenas por páginas físicas do PDF, e a fidelidade de sua transcrição, ordem e posicionamento de imagens ainda não foi confirmada contra o Markdown enviado.

Até concluir essa auditoria:
- Não tratar os blocos 001–134 como tradução fiel aprovada.
- Não consolidar/importar/publicar esses blocos.
- Auditar cada um contra seu intervalo real em `Parte_02.md`, preservar cada caminho de imagem e legenda no ponto de uso e substituir o rascunho se houver derivação do PDF, resumo, texto reconstruído ou imagem descrita em vez de mantida.
- A tradução e a presença dos binários de imagem são critérios separados: um caminho Markdown correto não significa que o PNG já foi carregado no destino.

A produção continua intocada. Nenhum deploy ou publicação foi executado.


### Continuação e correção de sequência — 2026-10-27

#### Correção de sobreposição
- O bloco 146 cobre `Parte_02.md`, linhas 10231–10520.
- O bloco 147 foi corrigido para cobrir somente as linhas 10521–10539 (início do capítulo de demência); commit `eec618e2b4dc1f1bc1bbf91b89077a4de11d1809`.
- O bloco 148 teve o início ajustado para a linha 10540, eliminando a duplicação da frase de transição; commit `18f9bd6bf2d8fb82a4171ae90e9b77d870a22883`.

#### Blocos seguintes confirmados na fonte Markdown
- Bloco 150: `Parte_02.md`, linhas 10871–11040; tradução já existente, com os intervalos e texto de origem registrados.
- Bloco 151: linhas 11041–11200; três referências de imagem originais preservadas: `figure-053-31-1-p0241.png`, `figure-054-31-2-p0241.png`, `figure-055-31-3-p0241.png`.
- Bloco 152: linhas 11201–11360; referência `imagens/parte_02/figure-056-32-1-p0243.png` preservada.
- Bloco 153: linhas 11361–11520; referência `imagens/parte_02/table-055-32-1-p0244.png` preservada.
- Bloco 154: linhas 11521–11690; sem nova referência inline de imagem no intervalo.
- Bloco 155: linhas 11691–11850; caminhos das Figuras 32-2 e 32-3 preservados.
- Bloco 156: linhas 11851–12010; caminho `imagens/parte_02/figure-059-32-4-p0249.png` preservado.
- Bloco 157: criado a partir de `Parte_02.md`, linhas 12011–12190; commit `f77cba2a3a5fa6bd9a92d8c6d0fa995de50c8a52`. A frase final incompleta no Markdown foi sinalizada, sem reconstrução.

#### Auditoria 094–118
- Os 25 blocos seguem em quarentena. Relatório: `docs/medicina-harrison-auditoria-blocos-094-118.md`.
- Não considerar esses rascunhos como tradução fiel ou postagem pronta até que cada trecho seja conferido contra o Markdown original e as imagens sejam reinseridas exatamente nos pontos de origem.
- Próxima faixa de origem: `harrison_S/Parte_02.md`, linha 12191 em diante.
- Revisão médica/editorial ainda pendente. A transferência binária dos PNGs para o armazenamento de publicação permanece separada e não foi concluída. Produção, deploy e migrações permanecem intocados.


## Barra de progresso — 2026-10-27

**Seção ativa: 2 de 20 — `Parte_02.md`.**

`Parte_01.md` tem 9.792 linhas; `Parte_02.md` tem 41.716 linhas. O ponteiro de trabalho avançou até a linha 13.449 de `Parte_02.md`.

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 (10%)` — isso mede apenas quantas seções foram iniciadas, não quantas foram concluídas/aprovadas.
- Posição interna na seção ativa: `[██████░░░░░░░░░░░░░░] 32,2%` — posição aproximada por linhas, até 13.449/41.716.
- Posição ponderada no total dos 20 Markdown: `[█░░░░░░░░░░░░░░░░░░░] 5,9%` — posição sequencial estimada somando as linhas de `Parte_01.md` e o ponto atual de `Parte_02.md`, sobre 392.726 linhas no pacote.
- **Esses percentuais são indicadores de posição no material-fonte, não de tradução aprovada.** Os blocos 094–118 permanecem em quarentena de fidelidade até comparação/reconstrução direta. A Parte 01 ainda precisa de auditoria equivalente antes de ser declarada fiel e aprovada.

### Novos blocos traduzidos diretamente de `Parte_02.md`
- Bloco 158: linhas 12191–12464 — conclusão da rede pré-frontal e início do capítulo de sono e vigília. Commit `a1a1c0d47dbb482d7cda249dee3796793f0436d1`.
- Bloco 159: linhas 12465–12568 — arquitetura do sono, Figuras 33-1 e 33-2; caminhos originais preservados. Commit `bbf42338b533942de97203bc094fb1ee0d85a4ce`.
- Bloco 160: linhas 12569–12733 — ciclos sono–vigília, homeostase e ritmicidade circadiana. Commit `77070f0604f10b4482741ba65d8d0de33b395b52`.
- Bloco 161: linhas 12734–12903 — avaliação da sonolência diurna, sono insuficiente, apneia do sono e Tabela 33-1. Caminho `imagens/parte_02/table-056-33-1-p0256.png` preservado. Commit `a8feb80b93dc99a6f705bfadaa7c3b8e03e5c079`.
- Bloco 162: linhas 12904–13069 — narcolepsia e tratamento; caminho `imagens/parte_02/figure-062-33-3-p0257.png` preservado. Commit `72d121e65e458a5886dc62ff4a8d11fd53eb89ad`.
- Bloco 163: linhas 13070–13252 — avaliação/tratamento da insônia e Tabela 33-2; caminhos `table-057-33-2-p0259.png` e `table-058-33-2-p0259.png` preservados. Commit `7d0ad585429c2171711db96c56b83827ed0c159b`.
- Bloco 164: linhas 13253–13449 — medicamentos para insônia, síndrome das pernas inquietas, movimento periódico dos membros e início das parassonias. Commit `d935adcbc5a5c5c34ca9a777dbbedf162b0b90d1`.

**Próximo intervalo exato:** `harrison_S/Parte_02.md`, linha 13450 em diante — transtorno comportamental do sono REM.


## Barra de progresso — atualização em 2026-10-27

**Seção ativa: 2/20 — `Parte_02.md`.**

`Parte_02.md` tem 41.716 linhas; a tradução direta avançou até a linha 14.433.

- **Seções visitadas:** `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` (seções iniciadas, não seções aprovadas).
- **Posição dentro da seção 2:** `[███████░░░░░░░░░░░░░] 34,6%` (linha 14.433 de 41.716).
- **Posição sequencial ponderada nos 20 arquivos:** `[█░░░░░░░░░░░░░░░░░░░] 6,2%` (linhas de `Parte_01.md` mais posição atual em `Parte_02.md`, divididas pelas 392.726 linhas totais).
- Estes são indicadores de posição na fonte, **não** percentuais de tradução aprovada. Parte 01 ainda precisa de auditoria de fidelidade; blocos 094–118 continuam em quarentena e não contam como conteúdo aprovado.

### Blocos acrescentados desde a última atualização
- Bloco 165: `Parte_02.md` linhas 13450–13645; transtorno comportamental do sono REM e distúrbios circadianos. Commit `445a6a0770f8dbaac1bd827a51a6b8c6bdeaface`.
- Bloco 166: linhas 13646–13722; tratamento do trabalho em turnos, jet lag e implicações médicas da ritmicidade circadiana. Commit `8ada461ae70d3dab3d6f7cb8fa0c18e02eaa1a1d`.
- Bloco 167: linhas 13723–13870; sistema visual e parte da avaliação visual; sequência de trechos misturada no Markdown foi mantida e documentada. Commit `7f0a87e4914672b51e4f58900c3c806ba9d3b07a`.
- Bloco 168: linhas 13871–14064; pupilas, movimentos oculares, estereopsia, visão de cores e campos visuais. Commit `32dd4454e2c2125022da33e553b595668ffae8df`.
- Bloco 169: linhas 14064–14145; abrasões da córnea, Figura 34-1 e hemorragia subconjuntival. Commit `acb3bbd957a07a8fa9656c801903f52db0de3543`.
- Bloco 170: linhas 14147–14224; pinguécula, blefarite, dacriocistite, conjuntivite e olho seco. Commit `f59d1b174f459b400c47110ac6caed35407dd8a1`.
- Bloco 171: linhas 14226–14343; ceratite, herpes, episclerite/esclerite, uveítes e glaucoma agudo de ângulo fechado. Commit `25efde1c4f1958782c5f848842a1f64d7a5744ab`.
- Bloco 172: linhas 14346–14433; endoftalmite, amaurose fugaz, Figuras 34-2 e 34-3. Commit `6491a13dd1b14582d21b7c79f350d774f5467485`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 14434 — início da Figura 34-4, após a frase sobre oclusão venosa retiniana.


## Barra de progresso — atualização em 2026-10-27 (bloco 185)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções iniciadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%`. Isto conta seções visitadas, não seções aprovadas.
- Posição dentro de `Parte_02.md`: `[████████░░░░░░░░░░░░] 38.6%` — até a linha 16086 de 41716.
- Posição sequencial ponderada nos 20 Markdown: `[█░░░░░░░░░░░░░░░░░░░] 6.6%` — linha equivalente 25878 de 392726 no pacote completo.
- Estes percentuais indicam apenas posição no arquivo-fonte, não tradução aprovada. Os blocos 094–118 permanecem em quarentena de fidelidade; a auditoria da Parte 01 e a revisão médica/editorial continuam pendentes.

### Checkpoints novos — blocos 177–185
- Bloco 177: linhas 14994–15117; tumores oculares, abordagem da perda visual e proptose. Figura 34-18 preservada: `figure-080-34-18-p0276.png`. Commit `5829d4a806cacc32244ca1f705d93043ef677446`; cabeçalho “Proptose” corrigido no commit `92e1189ae1fb0facb528b0162bef74a3facd5187`.
- Bloco 178: linhas 15118–15238; ptose e trecho intercalado de diplopia, na ordem original. Commit `3ee0f34199ae891d65f98bc988aa905daf681313`.
- Bloco 179: linhas 15239–15368; diplopia e paresias dos nervos motores oculares. Commit `60828610d23d52cbaa43c78a4ea81fc6df548dcf`.
- Bloco 180: linhas 15369–15483; distúrbios supranucleares do olhar, oftalmoplegia internuclear, Parinaud e nistagmo. Figura 34-19 preservada: `figure-081-34-19-p0279.png`. Commit `217c076bda21907845ee62a80dd1ccdcc3342977`.
- Bloco 181: linhas 15484–15534; nistagmo e sequência de imagens do capítulo seguinte. Foram preservados seis caminhos de figuras (35-1 a 35-6) e a Tabela 35-1, exatamente onde aparecem no Markdown. Commit `637ce15566c7a533c7dbfb02dd7dce3cf7606b25`.
- Bloco 182: linhas 15535–15620; fragmento sobre perda de olfato/paladar e fisiologia da audição. Commit `95781d7729922b635cf180b756d5c5ca30e9e88d`.
- Bloco 183: linhas 15621–15760; perda auditiva condutiva e terceira janela. Figura 36-1 preservada: `figure-088-36-1-p0288.png`. Commit `aa2ddca9cfb29b3ee4e18b982928db92ca9af260`.
- Bloco 184: linhas 15761–15920; Tabela 36-1, perda auditiva neurossensorial, presbiacusia e doença de Ménière. Tabela original preservada: `table-060-36-1-p0289.png`. Commit `11db2e740aae865d8f60d75ae3cd30f7bd30eb19`.
- Bloco 185: linhas 15921–16086; doença de Ménière, perda auditiva central, trauma e zumbido. Figura 36-2 preservada: `figure-089-36-2-p0289.png`. Commit `e4b06fd1e8aa5318b3807c60f05f395e2f0038fe`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 16087 — “Causas genéticas da perda auditiva”.


## Barra de progresso — atualização em 2026-10-27 (bloco 191)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções iniciadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` (seções visitadas, não aprovadas).
- Posição dentro de `Parte_02.md`: `[████████░░░░░░░░░░░░] 40.9%` — até a linha 17044 de 41716.
- Posição sequencial ponderada do pacote completo: `[█░░░░░░░░░░░░░░░░░░░] 6.8%` — posição equivalente 26836 de 392726 linhas nos 20 arquivos.
- Esses percentuais medem posição na fonte, **não** tradução aprovada. Os blocos 094–118 permanecem em quarentena de fidelidade; a Parte 01 e os blocos recentes ainda exigem revisão editorial e validação final. A transferência binária dos PNGs para o armazenamento de publicação continua pendente.

### Checkpoints adicionais
- Bloco 186: `Parte_02.md` linhas 16087–16252; causas genéticas da perda auditiva, avaliação clínica e testes de Rinne/Weber. Tabela 36-2 preservada em `imagens/parte_02/table-061-36-2-p0291.png`. Commit `402a9c0122794589d6f16014f41c640ed19d80e4`.
- Bloco 187: linhas 16253–16423; avaliação audiológica, audiometria, Figura 36-3, timpanometria, respostas evocadas e exames de imagem. Figura preservada em `imagens/parte_02/figure-090-36-3-p0292.png`. Commit `101952c9abd3d1b3358b41c9f164ef3a61f2f275`.
- Bloco 188: linhas 16426–16567; tratamento da perda auditiva, dispositivos de amplificação, implantes cocleares e terapias moleculares. Figura 36-4 preservada em `imagens/parte_02/figure-091-36-4-p0294.png`. Commit `b76c81a94256b425f161259440c535b67a45baa3`.
- Bloco 189: linhas 16571–16678; zumbido, prevenção da perda auditiva, Tabelas 36-3 e 36-4 preservadas. Commit `ac5f1e469abff6378efa885cc8f13e47958b900a`.
- Bloco 190: linhas 16682–16848; infecções do trato respiratório superior, uso ambulatorial de antibióticos e resfriado comum. Fragmentos truncados do Markdown foram explicitamente marcados. Commit `a1fccb957394b1c490f1ac0e6ff50a66a4a45459`.
- Bloco 191: linhas 16851–17044; dor de ouvido, otite externa e otite média aguda. Tabela 37-1 preservada em `imagens/parte_02/table-064-37-1-p0297.png`. Commit `30faf810c739bf1053749573850148651291b882`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 17047 — otite média com efusão.


## Barra de progresso — atualização em 2026-10-27 (bloco 197)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%`; isso não significa que 2 seções estejam concluídas ou aprovadas.
- Posição dentro de `Parte_02.md`: `[█████████░░░░░░░░░░░] 42.6%` — até a linha 17790 de 41716.
- Posição sequencial ponderada nos 20 Markdown: `[█░░░░░░░░░░░░░░░░░░░] 7%` — equivalente à linha 27582 de 392726 no pacote completo.
- Percentuais representam posição por linhas na fonte, não percentuais de tradução aprovada. Os blocos 094–118 continuam em quarentena de fidelidade. Revisão médica/editorial e transferência binária das imagens ainda pendentes.

### Checkpoints — blocos 192–197
- Bloco 192: linhas 17047–17147; otite média com efusão e mastoidite aguda. Commit `b88bcba87336e6231e892e5a9efadf039082e3ce`.
- Bloco 193: linhas 17148–17230; sintomas sinusais e início da sinusite aguda. Commit `9b373b6f054fd3a1580aa4a22a36e4f527796d24`.
- Bloco 194: linhas 17230–17385; tratamento da sinusite aguda/crônica e início de dor de garganta. Tabelas 37-2 e 37-3 preservadas nos caminhos originais. Commit `a5f86b221cb7eee36cbfff3514eae3950395bba5`.
- Bloco 195: linhas 17389–17590; tabela diferencial da faringite, critérios de Centor, testes e tratamento da faringite estreptocócica. Tabela 37-4 preservada. Commit `8b281309baec264fb26a5e0b8cbc6010033729b7`.
- Bloco 196: linhas 17591–17670; doses da Tabela 37-5 e faringites não estreptocócicas, síndrome de Lemierre, gonococo, difteria e HIV agudo. Tabela 37-5 preservada. Commit `825ae53f623cbceada3786f13e5f24e88f6e1a73`.
- Bloco 197: linhas 17671–17790; abscessos da cabeça e pescoço, epiglotite e laringite. Commit `3f199bdbcd90931bdeb896f09e1ef53899b44c6e`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 17792 em diante — continuação da laringite.


## Barra de progresso — atualização em 2026-10-27 (bloco 208)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%`. Isso conta seções iniciadas, não concluídas.
- Posição na seção ativa: `[█████████░░░░░░░░░░░] 45.9%` — linha 19134 de 41716 em `Parte_02.md`.
- Posição sequencial ponderada nas 20 partes: `[█░░░░░░░░░░░░░░░░░░░] 7.4%` — linha equivalente 28926 de 392726 no pacote completo.
- **Importante:** esses percentuais representam posição no arquivo-fonte, não tradução aprovada. A Parte 01 ainda exige auditoria equivalente. Os blocos 094–118 permanecem em quarentena de fidelidade. A revisão médica/editorial e a transferência binária dos PNGs seguem pendentes.

### Checkpoints — blocos 198–208
- Bloco 198: linhas 17792–17970; conclusão da laringite, doenças dentárias/periodontais e referências às tabelas de doenças da mucosa oral. Commit atual `169ef638ebbb2b86f8ac4b11b8b331da2ce74e99`.
- Bloco 199: linhas 17971–18085; introdução às doenças da mucosa oral e primeira imagem da Tabela 38-1 preservada: `imagens/parte_02/table-069-38-1-p0305.png`. Commit `1d87beb5d08f8ae217b369d27cc87669cd7bb59a`.
- Bloco 200: linhas 18089–18201; continuação da Tabela 38-1, doenças dermatológicas, doenças da língua e Tabela 38-2. Caminhos preservados: `table-070-38-1-p0306.png` e `table-072-38-2-p0307.png`. Commit `f32b56c80e909f5655fa0951b55bfbcb3a86a745`.
- Bloco 201: linhas 18202–18335; Tabelas 38-2 e 38-3, além de conteúdo textual da Tabela 38-4 que aparece antes da imagem dela na fonte. Caminhos: `table-072-38-2-p0307.png`, `table-071-38-3-p0307.png`. Commit `ab3677e5334e9bc2ac956121547f042b4cda39e6`.
- Bloco 202: linhas 18338–18430; dor oral não odontológica e HIV/AIDS, Tabelas 38-5 e 38-4 nos pontos da fonte. Caminhos: `table-074-38-5-p0308.png`, `table-073-38-4-p0308.png`. Commit `4b1a9ebd9c146de175eef629475ccfb3ff45efdc`.
- Bloco 203: linhas 18430–18520; doenças das glândulas salivares e início dos cuidados odontológicos em pacientes clinicamente complexos. Commit `6057976a94e1eb9162e4d1ca03dc4e2b4e6c3a91`.
- Bloco 204: linhas 18521–18605; cuidados odontológicos complexos, halitose e saúde oral no envelhecimento. Commit `7e6d2543a5c7c7e07c8673bcb4ba864538cf9d63`.
- Bloco 205: linhas 18608–18785; início de dispneia, mecanismos, avaliação e Tabela 39-1; caminhos preservados para `figure-092-39-1-p0311.png`, `table-075-39-1-p0311.png` e `table-076-39-2-p0312.png`. Commit `8d2e9580cb3a78be2894a81a75ca64f8a6713c85`.
- Bloco 206: linhas 18785–18950; diagnóstico diferencial, Tabela 39-2 reconstruída em Markdown a partir da extração e Figura 39-2 preservada (`figure-093-39-2-p0313.png`). Commit `7dc251d8b158ef8964ec6675256428aff110b282`.
- Bloco 207: linhas 18952–19030; história clínica e exame físico na dispneia. Commit `6baada3621e215d1cbafa009bc849ac9660b0697`.
- Bloco 208: linhas 19032–19134; imagem torácica, exames laboratoriais, diferenciação cardiopulmonar e tratamento da dispneia. Commit `c25c1fc9093937b3f49ce67911b99c38bb66b04f`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 19136 em diante.


## Barra de progresso — atualização em 2026-10-27 (bloco 209)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[██████████░░░░░░░░░░] 46,4%` — linha 19.345 de 41.716.
- Posição sequencial estimada no pacote completo: `[█░░░░░░░░░░░░░░░░░░░] 7,5%` — linha equivalente 29.137 de 392.726.
- Esses percentuais são posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial e transferência binária das imagens continuam pendentes.

### Checkpoint — bloco 209
- **Bloco 209:** linhas 19136–19345; início do capítulo de tosse, mecanismo do reflexo, tosse prejudicada, tosse sintomática e avaliação da tosse crônica. Caminhos preservados: `imagens/parte_02/figure-094-40-1-p0315.png` e `imagens/parte_02/table-077-40-1-p0315.png`.
- Commit: `045304a5bafbdd10bcb42d5e88f272b028d4f5ce`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 19346 em diante — continuação de “Tosse crônica com radiografia de tórax normal”.


## Barra de progresso — atualização em 2026-10-27 (bloco 210)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[█████████░░░░░░░░░░░] 46,7%` — linha 19.502 de 41.716.
- Posição sequencial estimada no pacote completo: `[█░░░░░░░░░░░░░░░░░░░] 7,5%` — linha equivalente 29.294 de 392.726.
- Esses percentuais indicam posição na fonte, não taxa de tradução aprovada. A revisão médica/editorial, a auditoria de fidelidade e a transferência binária das imagens seguem pendentes.

### Checkpoint — bloco 210
- **Bloco 210:** linhas 19346–19502; causas de tosse crônica com radiografia normal, inibidores da ECA, drenagem pós-nasal, refluxo gastroesofágico, asma variante da tosse, bronquite eosinofílica, tratamento, considerações globais e antitussígenos. Caminho da imagem preservado: `imagens/parte_02/figure-095-41-1-p0318.png`.
- Commit do bloco: `ff1996cefa2981d070f442e0ac15c961d03cafa2`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 19503 em diante — “Estudos diagnósticos”.


## Barra de progresso — atualização em 2026-10-27 (bloco 211)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[█████████░░░░░░░░░░░] 46,9%` — linha 19.585 de 41.716.
- Posição sequencial estimada no pacote completo: `[█░░░░░░░░░░░░░░░░░░░] 7,5%` — linha equivalente 29.377 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. A revisão médica/editorial e a transferência binária das imagens continuam pendentes.

### Checkpoint — bloco 211
- **Bloco 211:** linhas 19503–19585; estudos diagnósticos e intervenções na hemoptise com risco de morte, broncoscopia, controle do sangramento, embolização das artérias brônquicas e agradecimento. Caminho da tabela preservado: `imagens/parte_02/table-078-42-1-p0321.png`.
- Commit do bloco: `e22bf44235a7824f6155a2ab5a47551e67070368`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 19589 em diante — cianose e baqueteamento digital.


## Barra de progresso — atualização em 2026-10-27 (bloco 212)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[█████████░░░░░░░░░░░] 47,1%` — linha 19.656 de 41.716.
- Posição sequencial estimada no pacote completo: `[█░░░░░░░░░░░░░░░░░░░] 7,5%` — linha equivalente 29.448 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial e transferência binária das imagens continuam pendentes.

### Checkpoint — bloco 212
- **Bloco 212:** linhas 19589–19656; causas de cianose, avaliação diferencial da cianose central/periférica, baqueteamento digital e osteoartropatia hipertrófica. As referências de figuras/tabelas que pertencem à sequência seguinte são mantidas nos blocos correspondentes.
- Commit do bloco: `4b518503aee62e88c7113e1c916fae820114b990`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 19660 em diante — Figura 43-1, Tabela 43-1 e continuação sobre edema.


## Barra de progresso — atualização em 2026-10-27 (bloco 213)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[█████████░░░░░░░░░░░] 47,5%` — linha 19.814 de 41.716.
- Posição sequencial estimada no pacote completo: `[█░░░░░░░░░░░░░░░░░░░] 7,5%` — linha equivalente 29.606 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoint — bloco 213
- **Bloco 213:** linhas 19660–19814; sequência sobre edema, edema medicamentoso e nutricional, edema localizado, distribuição e abordagem clínica. Referências preservadas e alinhadas à ordem da fonte: `figure-096-43-1-p0323.png`, `table-079-43-1-p0324.png` e `table-080-43-2-p0325.png`. A extração começa um parágrafo no meio da frase; o fragmento ausente não foi reconstruído.
- Commit inicial do bloco: `750d9d37a1c1696499618053210b2540681d5ce`; ajuste da posição da Tabela 43-2: `e5a341385c445166c9a743ab6dfaea2d1441689c`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 19818 em diante — introdução aos sopros cardíacos.


## Barra de progresso — atualização em 2026-10-27 (bloco 214)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[██████████░░░░░░░░░░] 47,9%` — linha 19.967 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 7,6%` — linha equivalente 29.759 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoint — bloco 214
- **Bloco 214:** linhas 19818–19967; avaliação dos sopros cardíacos, mecanismos de formação, timing, duração, caráter, intensidade, localização e irradiação. Caminhos originais preservados para `imagens/parte_02/figure-097-44-1-p0326.png` e `imagens/parte_02/figure-098-44-2-p0327.png`. A Figura 44-2 foi posicionada no ponto correspondente da sequência extraída.
- Commit inicial do bloco: `ef3273c0d3d263099e1a11672271299cb2ecf4a8`; ajuste de posição da Figura 44-2: `14f14eee474ace0f23ca0ce637c395bb74ef7069`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 19970 em diante — sopros cardíacos sistólicos precoces.


## Barra de progresso — atualização em 2026-10-27 (bloco 218)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[██████████░░░░░░░░░░] 48,7%` — linha 20.325 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 7,7%` — linha equivalente 30.117 de 392.726.
- Os percentuais indicam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 215–218
- **Bloco 215:** linhas 19970–20049; sopros sistólicos precoces, regurgitação mitral aguda, DSV e RT. Referência da Tabela 44-1 preservada: `imagens/parte_02/table-081-44-1-p0327.png`. Commit: `0b545a237f1b2f7b8c8a32b235f072225de5efab`.
- **Bloco 216:** linhas 20052–20119; sopros mesossistólicos, estenose aórtica, CMHO e Figura 44-3 sobre manobras posturais. Caminho preservado: `imagens/parte_02/figure-099-44-3-p0328.png`. Commit: `5d578934add8cb708b430906a2d869d3a6c93da6`.
- **Bloco 217:** linhas 20121–20190; estenose pulmonar, DSA e segmento sobre PVM. O trecho-fonte tem uma frase interrompida pela extração e continuada em linhas posteriores; o bloco seguinte registra a continuação recuperada. Caminho preservado: `imagens/parte_02/figure-100-44-p0328.png`. Commit do bloco: `c35ef7338ee0d46677b348983613efa87eb71b59`; nota de fidelidade atualizada em `0f9c53908686e336c4292b37bf0cbd84a62b6fab`.
- **Bloco 218:** linhas 20192–20325, incluindo continuação localizada na linha 20300; sopros sistólicos tardios e holossistólicos, RM, RT, Figura 44-4 e continuação dos sopros de DSA. Caminho preservado: `imagens/parte_02/figure-101-44-4-p0329.png`. Commit: `d13395d24674b10327c73f307ab535dfa726efd6`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 20328 em diante — sopros sistólicos tardios.


## Barra de progresso — atualização em 2026-10-27 (bloco 219)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[██████████░░░░░░░░░░] 49,0%` — linha 20.440 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 7,7%` — linha equivalente 30.232 de 392.726.
- Os percentuais indicam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoint — bloco 219
- **Bloco 219:** linhas 20328–20440; sopros sistólicos tardios e holossistólicos, Figura 44-5, continuação sobre cabos de dispositivos cardíacos implantáveis, DSV e início dos sopros diastólicos precoces/RA. Caminho da figura preservado: `imagens/parte_02/figure-102-44-5-p0330.png`.
- Commit: `67b2a69ab6e80386d5d84b288ab7f9189fd21e8a`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 20442 em diante — sopro mesossistólico associado à regurgitação aórtica e continuação dos sopros diastólicos.


## Barra de progresso — atualização em 2026-10-27 (bloco 220)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[██████████░░░░░░░░░░] 49,3%` — linha 20.552 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 7,7%` — linha equivalente 30.344 de 392.726.
- Os percentuais indicam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoint — bloco 220
- **Bloco 220:** linhas 20442–20552; sopro mesossistólico na RA grave, sinais periféricos da RA, distinção entre RA aguda e crônica, regurgitação pulmonar e indicação de ETT. Figura 44-6 e legenda traduzidas; caminho preservado: `imagens/parte_02/figure-103-44-6-p0330.png`.
- A frase interrompida pela extração em linhas 20442–20443 foi completada somente com o texto recuperado em linhas 20518–20520 da própria fonte.
- Commit: `8da385f2949fabe9a8581f835c44abdd82ac60b4`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 20555 em diante — sopros mesodiastólicos.


## Barra de progresso — atualização em 2026-10-27 (bloco 221)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[██████████░░░░░░░░░░] 49,5%` — linha 20.628 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 7,7%` — linha equivalente 30.420 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoint — bloco 221
- **Bloco 221:** linhas 20555–20628; sopros mesodiastólicos, estenose mitral/tricúspide, mixoma atrial, sopro de Carey-Coombs e início dos sopros contínuos. Referências cruzadas preservadas para Figuras 44-1, 44-6 e 44-7.
- Commit: `a1a008987119a173adaa1595fb4ed29aa931010c`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 20630 em diante — sopros contínuos não patológicos.


## Barra de progresso — atualização em 2026-10-27 (bloco 224)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[██████████░░░░░░░░░░] 50,1%` — linha 20.909 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 7,8%` — linha equivalente 30.701 de 392.726.
- Os percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 222–224
- **Bloco 222:** linhas 20630–20707; sopros contínuos não patológicos, sopro venoso e mamário, Figura 44-7 e Tabela 44-2. Caminhos preservados: `imagens/parte_02/figure-104-44-7-p0331.png` e `imagens/parte_02/table-082-44-2-p0332.png`. Commit: `8879d4661df5c1386008248bf499fbb3ab45964e`.
- **Bloco 223:** linhas 20710–20795; ausculta dinâmica, respiração, resistência vascular sistêmica, retorno venoso e Figura 44-8. Caminho preservado: `imagens/parte_02/figure-105-44-8-p0332.png`. Commit: `0c4e734a77d6c3ba3d9e7f0b3bf446103103dcad`.
- **Bloco 224:** linhas 20798–20909; resposta do sopro ao batimento pós-extrassístole, contexto clínico e indicações/limitações da ecocardiografia. Commit: `11c454ad8557a45b76139137e13b28521627a4e4`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 20914 em diante — outros exames cardíacos e abordagem integrada.


## Barra de progresso — atualização em 2026-10-27 (bloco 226)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[██████████░░░░░░░░░░] 50,4%` — linha 21.038 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 7,9%` — linha equivalente 30.830 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoint — bloco 226
- **Bloco 226:** linhas 20950–21038; início do capítulo 45, “Palpitações”, definição, causas, avaliação de risco, métodos de documentação de arritmias e conduta geral. Commit: `8f71f7c2a4103889bb0c2a43415be5d789cc62a9`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 21042 em diante — figuras 46-1/46-2 e início do capítulo sobre disfagia.


## Barra de progresso — atualização em 2026-10-27 (bloco 227)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[██████████░░░░░░░░░░] 50,6%` — linha 21.103 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 7,9%` — linha equivalente 30.895 de 392.726.
- Os percentuais são posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens continuam pendentes.

### Checkpoint — bloco 227
- **Bloco 227:** linhas 21042–21103; início do capítulo 46, “Disfagia”, terminologia e fisiologia inicial da deglutição. Caminhos preservados: `imagens/parte_02/figure-106-46-1-p0335.png` e `imagens/parte_02/figure-107-46-2-p0335.png`.
- Commit: `0b2a2179b5a00f7efa594835cd50efed19366a86`.
- A extração fica fragmentada após esse ponto e intercala conteúdo de colunas distintas; a sequência seguinte será tratada sem duplicar parágrafos repetidos.

**Próximo ponto de auditoria:** `harrison_S/Parte_02.md`, linha 21104 em diante — continuação da fisiologia e fisiopatologia da disfagia, com extração intercalada.


## Barra de progresso — atualização em 2026-10-27 (bloco 228)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[██████████░░░░░░░░░░] 50,8%` — linha 21.187 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 7,9%` — linha equivalente 30.979 de 392.726.
- Os percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoint — bloco 228
- **Bloco 228:** linhas 21104–21187; controle neuromuscular do esôfago e fisiopatologia da disfagia. Trechos redundantes causados pela extração intercalada de colunas foram excluídos para evitar duplicação. A frase final, truncada na fonte extraída, foi marcada como pendente. Commit: `30ad562e988029d35666f1e68341d6d09842cd90`.

**Próximo ponto de auditoria:** `harrison_S/Parte_02.md`, linha 21188 em diante — continuar a fisiopatologia da disfagia e conferir o trecho final truncado no arquivo-fonte.


## Barra de progresso — atualização em 2026-10-27 (bloco 229)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[██████████░░░░░░░░░░] 51,1%` — linha 21.319 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 7,9%` — linha equivalente 31.111 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoint — bloco 229
- **Bloco 229:** linhas 21224–21319; legenda anatômica fragmentária recuperada, disfagia orofaríngea, divertículo de Zenker, barra cricofaríngea e disfagia esofágica. Caminho da Figura 47-1 preservado: `imagens/parte_02/figure-108-47-1-p0337.png`.
- Commit: `eab8a610bde4b74d8b0724a2a644c63902968d52`.
- Atualização relacionada: a frase sobre cronicidade da disfunção motora no bloco 228 foi completada com a continuação localizada na fonte (linhas 21231–21232), commit `72a46bc2ba87914eeef3ed0c74c4f4adf219bca0`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 21322 em diante — abordagem ao paciente com disfagia, começando pelo algoritmo e pela história clínica.


## Barra de progresso — atualização em 2026-10-27 (bloco 231)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[██████████░░░░░░░░░░] 51,6%` — linha 21.521 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 8,0%` — linha equivalente 31.313 de 392.726.
- Esses percentuais indicam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 230–231
- **Bloco 230:** linhas 21322–21445; algoritmo/figura de abordagem à disfagia, história clínica e exame físico. As duas partes da Figura 47-2 foram preservadas: `imagens/parte_02/figure-109-47-2-p0338.png` e `imagens/parte_02/figure-110-47-2-p0338.png`. Commit: `450c662f562de42ee4c2035e31b42d6b8db7fb82`.
- **Bloco 231:** linhas 21448–21521; procedimentos diagnósticos e tratamento da disfagia oral, faríngea e esofágica. Commit: `a09faafa9c5eed99aba4588a302cad717ebe00ae`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 21523 em diante — fim do capítulo de disfagia e início do capítulo sobre náuseas e vômitos.


## Barra de progresso — atualização em 2026-10-27 (bloco 233)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[██████████░░░░░░░░░░] 52,1%` — linha 21.750 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 8,0%` — linha equivalente 31.542 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 232–233
- **Bloco 232:** linhas 21523–21633; introdução a náuseas e vômitos, mecanismos, diagnóstico diferencial, Tabela 48-1 e causas motoras/sensoriais gastrointestinais. Caminho da tabela preservado: `imagens/parte_02/table-083-48-1-p0340.png`. Commit: `0bc4a68e920f679a30e5afb4048b5f3a2905fa1a`.
- **Bloco 233:** linhas 21645–21750; síndromes de interação intestino-cérebro, causas extra-abdominais e metabólicas, história/exame físico e exames diagnósticos. Commit: `4e11b12a416d941523f61ff901d6ce068a7bbbea`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 21753 em diante — tratamento de náuseas e vômitos.


## Barra de progresso — atualização em 2026-10-27 (bloco 235)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[███████████░░░░░░░░░] 52,5%` — linha 21.907 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 8,1%` — linha equivalente 31.699 de 392.726.
- Os percentuais indicam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens continuam pendentes.

### Checkpoints — blocos 234–235
- **Bloco 234:** linhas 21753–21850; princípios gerais, antieméticos, Tabela 48-2 e estimulantes da motilidade gastrointestinal. Caminho preservado: `imagens/parte_02/table-084-48-2-p0342.png`. Commit: `71cd76ffd4f8e3da1b0a93876be6483a75aeaf73`.
- **Bloco 235:** linhas 21852–21907; manejo de distúrbios motores refratários, segurança dos medicamentos antieméticos/pró-cinéticos e contextos clínicos especiais. Commit: `f3e9c33419d2513d2c33377627e344a564f9c5f4`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 21910 em diante — indigestão.


## Barra de progresso — atualização em 2026-10-27 (bloco 236)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[███████████░░░░░░░░░] 52,8%` — linha 22.029 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 8,1%` — linha equivalente 31.821 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoint — bloco 236
- **Bloco 236:** linhas 21910–22029; mecanismos da indigestão, refluxo gastroesofágico, disfunção motora gástrica, hipersensibilidade visceral, ativação imune e diagnóstico diferencial, incluindo dispepsia funcional, úlcera e malignidade.
- Commit: `ca7b890fc95493f6f9b2a46885dd386b7c36ecd4`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 22031 em diante — abordagem clínica da indigestão.


## Barra de progresso — atualização em 2026-10-27 (bloco 238)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[███████████░░░░░░░░░] 53,3%` — linha 22.246 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 8,2%` — linha equivalente 32.038 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 237–238
- **Bloco 237:** linhas 22031–22125; história/exame físico da indigestão, sinais de alerta, investigação diagnóstica de DRGE e dispepsia e Tabela 48-3. Caminho preservado: `imagens/parte_02/table-085-48-3-p0344.png`. Commit: `707d46499f9bbf3c625b723524a8b4ef0f439d76`.
- **Bloco 238:** linhas 22128–22246; tratamento da indigestão, dieta, supressão ácida, erradicação de `H. pylori`, agentes de motilidade, neuromoduladores, opções complementares e cirurgia antirrefluxo. Commit: `aaf7ac01d5e59677100566fa9a00adb70365a2e2`.

**Próximo ponto de auditoria:** `harrison_S/Parte_02.md`, linha 22248 em diante — diagrama/legenda sobre motilidade colônica e continuação da fisiologia intestinal; a extração intercala fragmentos de figuras com texto de colunas.


## Barra de progresso — atualização em 2026-10-27 (bloco 241)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[███████████░░░░░░░░░] 53,9%` — linha 22.514 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 8,2%` — linha equivalente 32.306 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 239–241
- **Bloco 239:** linhas 22248–22330; rótulos diagramáticos sobre a função do cólon, inervação, absorção e secreção de líquidos, motilidade do intestino delgado e armazenamento ileocólico. O fragmento de frase no início foi sinalizado como incompleto. Figura 49-1 posicionada junto à referência textual, caminho `imagens/parte_02/figure-111-49-1-p0347.png`; atualização de posicionamento commit `be1a3073d76d89a2835bae1ede696ca3247f045b`. Commit inicial do bloco: `aa8190d130251620782848df7d52da999fec1572`.
- **Bloco 240:** linhas 22331–22434; continuação sobre microbiota e função de reservatório colônico, notas de fidelidade para extração incompleta da Tabela 49-1 e abreviaturas recuperadas. Caminho da tabela preservado: `imagens/parte_02/table-086-49-1-p0346.png`. Commit: `4f65bc6f4c66b3420a34da595527e78a5a44110d`.
- **Bloco 241:** linhas 22439–22514; motilidade colônica após refeições, tônus, defecação, mecanismo de evacuação e Figura 49-2. Caminho preservado: `imagens/parte_02/figure-112-49-2-p0347.png`. Commit: `013ea4fc132bbe30dbc62ae0fca16feab431e80f`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 22517 em diante — seção “Diarreia: definição”.


## Barra de progresso — atualização em 2026-10-27 (bloco 243)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[███████████░░░░░░░░░] 54,6%` — linha 22.720 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 8,3%` — linha equivalente 32.512 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 242–243
- **Bloco 242:** linhas 22517–22624; definição de diarreia, pseudodiarreia, incontinência fecal, causas infecciosas agudas e cinco grupos de risco. Commit: `1e1bcd104e9619a4f4db79421464e966b2bf61a4`.
- **Bloco 243:** linhas 22614–22720; manifestações clínicas das infecções, Tabela 49-2 traduzida em tabela Markdown, causas não infecciosas da diarreia aguda e início da abordagem ao paciente. Caminho preservado: `imagens/parte_02/table-087-49-2-p0349.png`. Commit: `f78eaa6a8b3468cb71e081cdc56b6ec17d11170d`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 22721 em diante — critérios diagnósticos e tratamento da diarreia aguda.


## Barra de progresso — atualização em 2026-10-27 (bloco 246)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[███████████░░░░░░░░░] 55,2%` — linha 23.010 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 8,4%` — linha equivalente 32.802 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 244–246
- **Bloco 244:** linhas 22711–22812; critérios de investigação da diarreia aguda, métodos microbiológicos, Figura 49-3 e avaliação da diarreia persistente. Caminho preservado: `imagens/parte_02/figure-113-49-3-p0350.png`. Commit: `b0916fbd125c0aa51c8b187aa44b850f6cf18513`.
- **Bloco 245:** linhas 22813–22856; reposição hídrica e eletrolítica, agentes sintomáticos, antibióticos e profilaxia em viajantes. Commit: `0a76c674e3b2abaff5ed726f40b2b4d98126793d`.
- **Bloco 246:** linhas 22859–23010; introdução à diarreia crônica, causas secretórias e Tabela 49-3 traduzida a partir do conteúdo textual legível. Caminho preservado: `imagens/parte_02/table-088-49-3-p0351.png`. A extração interrompe a frase sobre enteropatia semelhante à celíaca; essa limitação está marcada. Commit: `f3df3d8dcc14bd966e41d23e714f8ccb571d2be5`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 23011 em diante — continuação de causas de diarreia crônica e causas osmóticas.


## Barra de progresso — atualização em 2026-10-27 (bloco 248)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[███████████░░░░░░░░░] 55,8%` — linha 23.255 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 8,4%` — linha equivalente 33.047 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 247–248
- **Bloco 247:** linhas 23011–23120; complemento das causas iatrogênicas, causas secretórias hormonais, defeitos congênitos de absorção de íons, diarreia osmótica e intolerância a FODMAPs/trigo. Commit: `210d34812961469052cc77b6f5fbc3037edecb75`.
- **Bloco 248:** linhas 23121–23255; esteatorreia, má digestão intraluminal, má absorção mucosa, obstrução linfática pós-mucosa, causas inflamatórias, dismotilidade e diarreia factícia. Commit: `87e21a46cf0de905b5b9fa3857e62a2cde7cb9d3`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 23257 em diante — abordagem clínica da diarreia crônica.


## Barra de progresso — atualização em 2026-10-27 (bloco 253)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[███████████░░░░░░░░░] 56,5%` — linha 23.571 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 8,5%` — linha equivalente 33.363 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 249–253
- **Bloco 249:** linhas 23257–23402; abordagem clínica da diarreia crônica, história/exame físico, testes iniciais e algoritmo. Figura 49-4 preservada em `imagens/parte_02/figure-114-49-4-p0353.png`. Commit: `d7ef47e7091ad15930f9b6de53d9348e91b3f3f0`.
- **Bloco 250:** linhas 23404–23452; investigação adicional por tipo de diarreia e exames dirigidos. Commit: `8a1e9d21ea1475a6755452d88ca55415a5335712`.
- **Bloco 251:** linhas 23455–23492; tratamento curativo, supressivo e empírico da diarreia crônica. Commit: `e47acf28541424819b2fd8d904ddf75d65612e37`.
- **Bloco 252:** linhas 23495–23522; definição da constipação, consistência fecal e fatores psicossociais/culturais. Commit: `c688f40e2439c7c66038d5cc82d9c262a305bf3e`.
- **Bloco 253:** linhas 23525–23571; causas da constipação e Tabela 49-5 em Markdown. Caminho preservado: `imagens/parte_02/table-090-49-5-p0355.png`. Commit: `b864935d4cecd0c9a7266753df31b510e0c7a62e`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 23573 em diante — abordagem clínica da constipação.


## Barra de progresso — atualização em 2026-10-27 (bloco 256)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[███████████░░░░░░░░░] 57,1%` — linha 23.839 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 8,6%` — linha equivalente 33.631 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 254–256
- **Bloco 254:** linhas 23573–23668; abordagem clínica da constipação, sinais de alerta, Figura 49-5 e novos agentes secretores. Caminho preservado: `imagens/parte_02/figure-115-49-5-p0356.png`. Commit: `5e2b143517a8841dd981682556cf6506957fa001`.
- **Bloco 255:** linhas 23671–23791; investigação da constipação grave, trânsito colônico, testes anorretais/assoalho pélvico, defecografia e avaliação neurológica. Commit: `3259ee883e846c60e5daef8743661647a17832ce`.
- **Bloco 256:** linhas 23794–23839; tratamento da constipação por mecanismo, laxantes, biofeedback e indicações/limitações cirúrgicas. Commit: `9976c680237fb343e1463976bc7868efe0c4d81e`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 23841 em diante — início do capítulo sobre perda de peso involuntária.


## Barra de progresso — atualização em 2026-10-27 (bloco 258)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[████████████░░░░░░░░] 57,6%` — linha 24.037 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 8,6%` — linha equivalente 33.829 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 257–258
- **Bloco 257:** linhas 23841–23977; perda de peso involuntária, fisiologia do envelhecimento, causas neoplásicas, gastrointestinais, infecciosas, neurológicas, psicossociais e medicamentosas. Tabela 50-1 preservada por referência: `imagens/parte_02/table-091-50-1-p0358.png`. Commit: `de80f134b4011b3e74af138c3af80f99041e78e6`.
- **Bloco 258:** linhas 23978–24037; avaliação e tratamento da perda de peso involuntária. Tabela 50-2 preservada por referência: `imagens/parte_02/table-092-50-2-p0359.png`. A extração textual não recupera o conteúdo das células; isso foi sinalizado. Commit: `f69c6021d98e48317ed1d14bb0f0f095f534b9e5`.

**Próximo ponto de auditoria:** `harrison_S/Parte_02.md`, linha 24041 em diante — figuras do capítulo sobre sangramento gastrointestinal; conferir o título/autoria e o texto a seguir antes de iniciar a tradução.


## Barra de progresso — atualização em 2026-10-27 (bloco 260)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[████████████░░░░░░░░] 58,0%` — linha 24.208 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 8,7%` — linha equivalente 34.000 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 259–260
- **Bloco 259:** linhas 24041–24113; fragmentos finais sobre sangramento gastrointestinal inferior e sangramento do intestino delgado/de origem obscura, além de pesquisa positiva de sangue oculto. Referências preservadas: `figure-116-51-1-p0360.png`, `figure-117-51-2-p0362.png` e `table-093-51-1-p0362.png`. O fragmento inicial começa no meio da frase; a limitação foi sinalizada. Commit: `339a56eb1740024cd8fdd08f5f1b2f8c0d941222`.
- **Bloco 260:** linhas 24116–24208; icterícia, diagnóstico diferencial de coloração amarela, bilirrubinúria e produção/metabolismo da bilirrubina. O título/numeração do capítulo não foi recuperado e foi tratado como título descritivo. Commit: `ca417a5b8ee8e14c41b66c7abbc216b80c368475`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 24210 em diante — medição da bilirrubina sérica.


## Barra de progresso — atualização em 2026-10-27 (bloco 266)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[████████████░░░░░░░░] 59,7%` — linha 24.903 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 8,8%` — linha equivalente 34.695 de 392.726.
- Esses percentuais indicam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 261–266
- **Bloco 261:** linhas 24210–24330; medição da bilirrubina, bilirrubina urinária e abordagem inicial da icterícia; Figura 52-1 referenciada em `imagens/parte_02/figure-118-52-1-p0365.png`. Commit: `21c9c6a1654218b01c9bba7ab50805a3b4a27c33`.
- **Bloco 262:** linhas 24333–24496; hiperbilirrubinemia isolada, Tabela 52-1 e síndromes hereditárias de Crigler-Najjar, Gilbert, Dubin-Johnson e Rotor; caminho `imagens/parte_02/table-094-52-1-p0366.png`. Commit: `dcd863ca871c63111339beb6497066bc1a4c3a7e`.
- **Bloco 263:** linhas 24499–24591; história, exame físico e exames laboratoriais na icterícia. Commit: `59d07293547f7240112a5de0dfa1385d40b93e93`.
- **Bloco 264:** linhas 24592–24671; condições hepatocelulares e Tabela 52-2; caminho `imagens/parte_02/table-095-52-2-p0367.png`. Commit: `194d4ec76c4dd7fe88840bc505f8c7cdc841895d`.
- **Bloco 265:** linhas 24674–24788; diagnóstico diferencial da colestase intra/extra-hepática e Tabela 52-3 traduzida a partir da extração; referências `imagens/parte_02/figure-119-52-p0367.png` e `imagens/parte_02/table-096-52-3-p0368.png`. A frase interrompida pela quebra da extração foi marcada para continuação. Commit: `caa0e29c0bab1c143670490bc460279fd3eb3485`.
- **Bloco 266:** linhas 24790–24903; continuação das causas intra e extra-hepáticas, colangiopatia associada à AIDS, considerações globais e alerta para avaliação urgente de insuficiência hepática aguda. Commit: `d29ba364213d05e46d009de2ebab5a23dfb87e2e`.

**Próximo ponto de auditoria:** `harrison_S/Parte_02.md`, linha 24905 em diante — a extração começa no meio de uma frase sobre distensão abdominal e não fornece o título/cabeçalho completo dessa seção.


## Barra de progresso — atualização em 2026-10-27 (bloco 271)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[████████████░░░░░░░░] 60,7%` — linha 25.307 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 8,9%` — linha equivalente 35.099 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 267–271
- **Bloco 267:** linhas 24905–25008; distensão abdominal, história, exame físico e exames de imagem/laboratoriais. Caminho preservado: `imagens/parte_02/figure-120-53-1-p0370.png`. O fragmento inicial começa no meio da frase e foi sinalizado. Commit: `4c92a73ec615948e2016137de3703d0ea828bf75`.
- **Bloco 268:** linhas 25010–25142; ascite, patogênese com/sem cirrose, causas, paracentese e interpretação inicial do GASA; Figura 53-2 preservada em `imagens/parte_02/figure-121-53-2-p0371.png`. Commit: `fcdac3c04c4f77562eb20ec434c92cffde3466b4`.
- **Bloco 269:** linhas 25117–25202; interpretação do GASA com proteína ascítica, exames adicionais, avaliação de peritonite tuberculosa e Figura 53-3. Caminho preservado: `imagens/parte_02/figure-122-53-3-p0372.png`. Commit: `3d08c10a49c37a968d1002b9529e46ffb10b9d1b`.
- **Bloco 270:** linhas 25205–25251; tratamento da ascite cirrótica, refratária, maligna e tuberculosa. Commit: `9ec851b54ee7e1415adfa0c71ca266c0e190f5ea`.
- **Bloco 271:** linhas 25254–25307; complicações da ascite, peritonite bacteriana espontânea, hidrotórax hepático, hérnias e síndrome hepatorrenal. Commit: `4771f19105d3d1489a2ae93155ea3537c5b17017`.

**Próximo ponto de auditoria:** após a linha 25307, a extração salta para referências gráficas do capítulo 54, um fragmento final sobre síndrome da dor vesical/cistite intersticial e depois o início de um capítulo renal. Os títulos e o texto intermediário não estão presentes nesse trecho extraído e precisam permanecer sinalizados, não reconstruídos por suposição.


## Barra de progresso — atualização em 2026-10-27 (bloco 274)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[████████████░░░░░░░░] 61,2%` — linha 25.554 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 9,0%` — linha equivalente 35.346 de 392.726.
- Esses percentuais indicam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 272–274
- **Bloco 272:** linhas 25311–25336; registra a lacuna de extração da seção IC/BPS, preserva referências às Tabelas 54-1/54-2 e às Figuras 54/54-1, e traduz somente o fragmento final disponível. Não foram inventadas as legendas ou células ausentes. Commit: `808e66317560fc21c4e7973733cc06c318be0d9f`.
- **Bloco 273:** linhas 25339–25455; introdução às síndromes renais, azotemia, medição da TFG e fórmulas de depuração de creatinina. O cabeçalho completo do capítulo não aparece na extração e foi marcado como pendente. Commit: `26673864b44a8da32b8691cd18a6c0fa4ac3eab0`.
- **Bloco 274:** linhas 25449–25554; Tabela 55-1 traduzida e limitações das fórmulas MDRD/CKD-EPI. A fórmula histórica e o ajuste racial foram mantidos como aparecem na edição, com nota de que a transcrição não substitui diretrizes clínicas atuais. Caminho da tabela preservado: `imagens/parte_02/table-099-55-1-p0381.png`. Commit: `0353f415d7ae70bed533f08c0e802cb13747c1db`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 25555 em diante — continuação das ressalvas à estimativa da TFG e seção “Azotemia”.


## Barra de progresso — atualização em 2026-10-27 (bloco 275)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[████████████░░░░░░░░] 61,6%` — linha 25.720 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 9,0%` — linha equivalente 35.512 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 272–275
- **Bloco 272:** linhas 25311–25336; lacuna de extração da seção IC/BPS, referências às Tabelas 54-1/54-2 e Figuras 54/54-1 e tradução do fragmento final disponível. Commit: `808e66317560fc21c4e7973733cc06c318be0d9f`.
- **Bloco 273:** linhas 25339–25455; introdução às síndromes renais, azotemia, TFG e fórmulas de depuração da creatinina; cabeçalho completo do capítulo ausente na extração. Commit: `26673864b44a8da32b8691cd18a6c0fa4ac3eab0`.
- **Bloco 274:** linhas 25449–25554; Tabela 55-1 traduzida e limitações da estimativa da TFG, incluindo a fórmula histórica conforme apresentada na edição. Caminho preservado: `imagens/parte_02/table-099-55-1-p0381.png`. Commit: `0353f415d7ae70bed533f08c0e802cb13747c1db`.
- **Bloco 275:** linhas 25555–25720; limitações adicionais da TFG estimada, cistatina C, Figura 55-1 e abordagem à azotemia, incluindo início da insuficiência pré-renal. Caminho preservado: `imagens/parte_02/figure-126-55-1-p0382.png`. Commit: `91de4d012673852a43f997f2c0f8197ebbc0beb4`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 25721 em diante — continuação da fisiopatologia e avaliação da insuficiência pré-renal.


## Barra de progresso — atualização em 2026-10-27 (bloco 279)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[█████████████░░░░░░░] 62,9%` — linha 26.238 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 9,2%` — linha equivalente 36.030 de 392.726.
- Esses percentuais representam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial, auditoria de fidelidade e transferência binária das imagens seguem pendentes.

### Checkpoints — blocos 276–279
- **Bloco 276:** linhas 25721–25818; efeitos hemodinâmicos de AINEs/IECA/BRA, distinção entre azotemia pré-renal e NTA, Tabela 55-2 e azotemia pós-renal. Caminho preservado: `imagens/parte_02/table-100-55-2-p0383.png`. Commit: `bcaf1665778c24e1b502b8886c6c777ef7f9fe88`.
- **Bloco 277:** linhas 25821–25930; doença renal intrínseca, NTA, causas vasculares, doença glomerular, oligúria/anúria e Figura 55-2. Caminho preservado: `imagens/parte_02/figure-127-55-2-p0384.png`. Commit: `8b14c3aa82e420ac8c08a9cd9a03aef210c0565b`.
- **Bloco 278:** linhas 25931–26090; proteinúria, medição de albumina e proteína urinária, mecanismos glomerulares/tubulares e síndrome nefrótica, Figura 55-3 preservada em `imagens/parte_02/figure-130-55-3-p0385.png`. Commit: `a3a2c1a770e7a8e6878a0fc4e0c5f3b73b843923`.
- **Bloco 279:** linhas 26092–26238; hematúria, piúria, cilindros, poliúria e Figura 55-4. Referências gráficas preservadas: `figure-128-55-p0385.png`, `figure-129-55-p0385.png` (legendas não recuperadas) e `figure-131-55-4-p0386.png`. Commit: `cbb2c76d61415e962bac8139ca55cd05b14127e8`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 26241 em diante — seção “Sódio e água”.

## Barra de progresso — atualização em 2026-10-30 (bloco 280)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[█████████████░░░░░░░] 63,2%` — linha 26.365 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 9,2%` — linha equivalente 36.157 de 392.726.
- Os percentuais indicam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial e auditoria final de fidelidade permanecem pendentes. Produção permanece intocada.

### Checkpoint — bloco 280

- **Bloco 280:** linhas 26241–26365; início da seção “Sódio e água”: composição dos líquidos corporais, osmolaridade, tonicidade, balanço hídrico, regulação da AVP e mecanismo renal de concentração urinária. Figura 56-1 preservada em `imagens/parte_02/figure-132-56-1-p0387.png`; referências à Figura 56-2 e à Figura 56-3 mantidas no texto sem inventar caminho de imagem ausente neste intervalo. Commit: `4061c09d3182d92d37a6cf9ace1ac50045411ff6`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 26367 — “Maintenance of Arterial Circulatory Integrity”.

## Barra de progresso — atualização em 2026-10-30 (bloco 281)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[█████████████░░░░░░░] 63,5%` — linha 26.475 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 9,2%` — linha equivalente 36.267 de 392.726.
- Os percentuais indicam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial e auditoria final de fidelidade permanecem pendentes. Produção permanece intocada.

### Checkpoint — bloco 281

- **Bloco 281:** linhas 26367–26490; manutenção da integridade circulatória arterial, distribuição e filtração do sódio, transporte tubular e reabsorção de NaCl. Figuras 56-2 e 56-3 preservadas em `imagens/parte_02/figure-133-56-2-p0388.png` e `imagens/parte_02/figure-134-56-3-p0388.png`; legendas traduzidas e ordem das figuras alinhada à fonte. Fragmentos de OCR internos ao diagrama não foram transformados em tabela inventada. Commit de correção: `cce7d60d6c3072c7bf76d714aadf8f1556560a72`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 26477 — reabsorção tubular de sódio no néfron proximal e na alça de Henle.

## Barra de progresso — atualização em 2026-10-30 (bloco 282)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[█████████████░░░░░░░] 63,7%` — linha 26.568 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 9,3%` — linha equivalente 36.360 de 392.726.
- Os percentuais indicam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial e auditoria final de fidelidade permanecem pendentes. Produção permanece intocada.

### Checkpoint — bloco 282

- **Bloco 282:** linhas 26492–26568; regulação hormonal da reabsorção tubular de sódio e cloreto, papel da inervação simpática renal e da aldosterona, transporte de sódio/água/potássio e respostas neuro-humorais de defesa da perfusão arterial. Figura 56-4 preservada em `imagens/parte_02/figure-135-56-4-p0389.png`, com legenda traduzida. Commit: `dc1cd546336e5e015e7d29f24f65ec74af23cced`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 26571 — início da seção “Hipovolemia”.

## Barra de progresso — atualização em 2026-10-30 (bloco 283)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[█████████████░░░░░░░] 63,9%` — linha 26.639 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 9,3%` — linha equivalente 36.431 de 392.726.
- Os percentuais indicam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial e auditoria final de fidelidade permanecem pendentes. Produção permanece intocada.

### Checkpoint — bloco 283

- **Bloco 283:** linhas 26571–26639; definição e etiologia da hipovolemia, causas renais e extrarrenais, perdas gastrointestinais e insensíveis, terceiro espaço e hemorragia. Commit: `55873d26cd46849eacd109003180064a471f2a33`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 26641 — continuação da seção “Hipovolemia”.

## Barra de progresso — atualização em 2026-10-30 (bloco 284)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[█████████████░░░░░░░] 64,0%` — linha 26.706 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 9,3%` — linha equivalente 36.498 de 392.726.
- Os percentuais indicam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial e auditoria final de fidelidade permanecem pendentes. Produção permanece intocada.

### Checkpoint — bloco 284

- **Bloco 284:** linhas 26641–26706; avaliação diagnóstica da hipovolemia, sinais clínicos e laboratoriais, interpretação dos eletrólitos urinários e tratamento da hipovolemia. Commit: `7ac83f6de115e2b723a1f203a50e1b5664ab0761`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 26709 — início da seção “Distúrbios do sódio”.

## Barra de progresso — atualização em 2026-10-30 (bloco 285)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[█████████████░░░░░░░] 64,4%` — linha 26.849 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 9,4%` — linha equivalente 36.641 de 392.726.
- Os percentuais indicam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial e auditoria final de fidelidade permanecem pendentes. Produção permanece intocada.

### Checkpoint — bloco 285

- **Bloco 285:** linhas 26709–26849; introdução aos distúrbios do sódio, classificação da hiponatremia e causas de hiponatremia hipovolêmica, com Figura 56-5 preservada em `imagens/parte_02/figure-136-56-5-p0391.png` e legenda traduzida. Fragmentos de OCR do diagrama não foram convertidos em tabela inventada. Commit: `8f0bf0ac9bda8d0e22cafec94dfdcfaf352b2f7a`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 26851 — início da seção “Hiponatremia hipervolêmica”.

## Barra de progresso — atualização em 2026-10-30 (bloco 292)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[█████████████░░░░░░░] 65,0%` — linha 27.202 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 9,5%` — linha equivalente 36.994 de 392.726.
- Os percentuais indicam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial e auditoria final de fidelidade permanecem pendentes. Produção permanece intocada.

### Checkpoints — blocos 286 a 292

- **Bloco 286:** linhas 26851–26917; hiponatremia hipervolêmica e euvolêmica, padrões de secreção de AVP e SIAD. Commit: `95b9fd75a057f71bf9fb8f4f75582caa1914b059`.
- **Bloco 287:** linhas 26918–26973; baixa ingestão de solutos e potomania da cerveja; referência à Tabela 56-1 preservada. Commit: `d1c8a670e3c8785c90360ef18c34ca4f5953026e`.
- **Tabela 56-1:** versão textual traduzida em arquivo separado, com imagem original preservada. Commit: `c37ed63fa2c4a1390e57d0520c6df4a30127e1fc`.
- **Bloco 289:** linhas 26976–27048; manifestações clínicas da hiponatremia e causas agudas, com Tabela 56-2 preservada. Commit: `7c6d5412209deba2965e1821bb4d3ed10d9a61ad`.
- **Bloco 290:** linhas 27050–27079; risco de correção rápida e síndrome de desmielinização osmótica. Commit: `2dda0a574ca1f354db08fe431988b97ab5098156`.
- **Bloco 291:** linhas 27082–27145; abordagem diagnóstica e exames séricos/urinários. Correção terminológica aplicada.
- **Bloco 292:** linhas 27148–27202; princípios de tratamento, correção da causa e restrição hídrica. Commit: `533856868768e8b271d00a0dbb83a7a3c9c6efba`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 27204 — tratamento farmacológico da hiponatremia.

## Barra de progresso — atualização em 2026-10-30 (bloco 294)

**Seção ativa: 2 de 20 — `Parte_02.md`.**

- Seções visitadas: `[██░░░░░░░░░░░░░░░░░░] 2/20 = 10%` — seções iniciadas, não concluídas.
- Posição na seção ativa: `[█████████████░░░░░░░] 65,5%` — linha 27.317 de 41.716.
- Posição sequencial estimada no pacote completo: `[██░░░░░░░░░░░░░░░░░░] 9,5%` — linha equivalente 37.109 de 392.726.
- Os percentuais indicam posição na fonte, não taxa de tradução aprovada. Revisão médica/editorial e auditoria final de fidelidade permanecem pendentes. Produção permanece intocada.

### Checkpoints — blocos 286 a 294

- **Bloco 286:** linhas 26851–26917; hiponatremia hipervolêmica e euvolêmica, padrões de secreção de AVP e SIAD. Commit: `95b9fd75a057f71bf9fb8f4f75582caa1914b059`.
- **Bloco 287:** linhas 26918–26973; baixa ingestão de solutos e potomania da cerveja; Tabela 56-1 referenciada. Commit: `d1c8a670e3c8785c90360ef18c34ca4f5953026e`.
- **Tabela 56-1:** versão textual traduzida em arquivo separado; imagem original preservada. Commit: `c37ed63fa2c4a1390e57d0520c6df4a30127e1fc`.
- **Bloco 289:** linhas 26976–27048; manifestações clínicas da hiponatremia e causas agudas, com Tabela 56-2 preservada. Commit: `7c6d5412209deba2965e1821bb4d3ed10d9a61ad`.
- **Bloco 290:** linhas 27050–27079; risco de correção rápida e síndrome de desmielinização osmótica. Commit: `2dda0a574ca1f354db08fe431988b97ab5098156`.
- **Bloco 291:** linhas 27082–27145; abordagem diagnóstica e exames séricos/urinários. Correção terminológica aplicada.
- **Bloco 292:** linhas 27148–27202; princípios de tratamento, correção da causa e restrição hídrica. Commit: `533856868768e8b271d00a0dbb83a7a3c9c6efba`.
- **Bloco 293:** linhas 27204–27248; furosemida, demeclociclina e ureia oral. Commit: `facb1aa9410bf37b7f05a88f395e354582575e19`.
- **Bloco 294:** linhas 27250–27317; vaptanos, tratamento da hiponatremia aguda e limites de correção na forma crônica; Tabela 56-3 preservada como imagem. Commit: `50f4ad56fa6da6ed1cbcf323197d77cb61e2fba8`.

**Próximo ponto exato:** `harrison_S/Parte_02.md`, linha 27319 — início da seção “Hipernatremia”.

