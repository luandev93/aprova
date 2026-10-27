# APROVA — Medicina Harrison: plano, checkpoints e retomada

Atualizado: 2026-10-27 (UTC-03)
Branch de trabalho: `content/medicina-harrison-brightspace`
Último checkpoint registrado abaixo. Produção intacta; sem deploy ou publicação.

## Objetivo

Traduzir fielmente para português brasileiro os arquivos de conteúdo enviados pelo usuário, mantendo o significado médico, a hierarquia, tabelas, listas, numeração, referências, imagens originais e suas legendas. Fazer commit incremental e registrar o estado para que outro chat possa continuar sem repetir trabalho.

## Regras invariáveis

- Somente a branch `content/medicina-harrison-brightspace`.
- Não alterar produção, não executar migrações/deploy e não publicar aulas.
- Preservar os PNGs originais; manter cada imagem e sua legenda associadas no Markdown.
- Não declarar que imagens estão enviadas até confirmar sua presença na árvore do GitHub.
- `content/medicina-harrison/staging/` é rascunho de trabalho, não material liberado.
- Nenhum arquivo é publicável até revisão médica/editorial/jurídica e autorização administrativa.

## Inventário do pacote fonte

- Sete volumes .7z reconstruídos em um ZIP e extraídos em ambiente de trabalho.
- 3.579 entradas: 20 Markdown (`Parte_01.md`–`Parte_20.md`), 3.516 PNG e 43 JSON (manifestos/índices/cache).
- Total dos 20 Markdown: 2.970.412 palavras.
- PNGs: 1.840.313.260 bytes; todos os 3.516 passaram na verificação de integridade local, sem erros.
- A Parte 03 contém 10 referências de imagem, com os nomes e caminhos preservados.
- Os PNGs ainda **não** estão na branch; até concluir Git LFS, os links do Markdown apontam para caminhos esperados mas não carregam no GitHub.

## Plano de execução

1. Traduzir cada arquivo em blocos pequenos, sem omitir tabelas/figuras nem transformar a tradução em resumo.
2. A cada avanço, commitar conteúdo e atualizar este status com SHA, intervalo da fonte, checagens, problemas restantes e próximo trecho.
3. Ao terminar uma parte, consolidar seu arquivo original em `content/medicina-harrison/Parte_XX.md` e manter blocos de staging como trilha de revisão.
4. Transferir PNGs em lotes pequenos via Git LFS, verificando contagem, nome e integridade.
5. Validar todas as referências dos Markdown contra os arquivos transferidos.
6. Depois de finalizar todas as partes, realizar revisão médica/editorial/direitos autorais; não publicar sem autorização explícita.

## Checkpoint A — plano e script de transferência

- Plano inicial: commit `491b010b145e1c201fa638dba3d6e7cd5069d9a9`.
- Script Git LFS: `scripts/harrison-upload-assets.sh`, incluído no commit `f1b1106e599107737c2be875e22572bc717a67c1`.
- O script recebe raiz extraída + número da parte + lote, limita cada lote a 50 PNGs, verifica branch e manifesto, compara cópias e faz commit/push para a branch de trabalho.
- Exemplo: `bash scripts/harrison-upload-assets.sh /caminho/para/harrison_S 03 1`.
- Pré-requisitos: clone local do repositório, checkout em `content/medicina-harrison-brightspace`, Git LFS instalado e rede/autenticação GitHub.

## Checkpoint B — Parte 03 traduzida e consolidada

- Arquivo principal: `content/medicina-harrison/Parte_03.md`.
- Commit de consolidação: `b1f2fb59fad636b3765c2175fad13e7a9d4fb030`.
- Confirmação do status/retomada: commit `3a24e2d23d7dcef6d949b55b0d0987d708b85664`.
- Foram reunidos os blocos 01–07 em ordem; comentários temporários de staging foram removidos; caminhos relativos foram ajustados ao arquivo final.
- Cobertura: Capítulo 71 (Princípios de Farmacologia Clínica) e trecho de farmacogenômica do Capítulo 72 presente na fonte Parte_03.md.
- Contagem aproximada no arquivo de trabalho: 9377 palavras.
- 10 referências a PNGs, todas sob `imagens/parte_03/`: figuras 71-1 a 71-5, tabelas 71-1 e 71-2, duas imagens da tabela e72-1 e figura 72-1.
- Aviso: a tradução consolidada é um rascunho para revisão e não foi validada frase a frase por revisor médico; não marcar como publicável.
- Blocos de origem preservados em `content/medicina-harrison/staging/Parte_03-bloco-01.pt-BR.md` até `Parte_03-bloco-07.pt-BR.md`. Consultar esses arquivos ao auditar.

## Checkpoints de tradução anteriores

- Bloco 01: `934c15254fc122ad6a547a86d9f67974f1faec80` — início do Capítulo 71 até transporte de fármacos; figuras 71-1 a 71-3.
- Bloco 02: `81598f6b26ea416ec7bc3f8fb6c5928c282edc2f` — metabolismo, Tabela 71-1, meia-vida, estado de equilíbrio e Figura 71-4.
- Bloco 03: `f1b1106e599107737c2be875e22572bc717a67c1` — distribuição, depuração, pró-fármacos e farmacodinâmica.
- Bloco 04: `5b7e2099db38ef7dffa6ff9756811955ba0b5a33`, com correção editorial no commit `5b3c536139ba41cf124ccd8718a1eacf7c2f240e` — seleção de dose, farmacocinética e interações.
- Bloco 05: `fbc68491291c1e5832ce6f7ce2b3e0eeaa4d56c4` — RAMs, doença renal.
- Bloco 06: `5b3c536139ba41cf124ccd8718a1eacf7c2f240e` — doença hepática/cardiovascular, idosos/crianças, RAMs e tabelas de interações; parágrafo pediátrico reposicionado.
- Bloco 07: `7fb2f201d97d715cfc871193291543d4afaa048f` — diagnóstico e tratamento de RAMs, desenvolvimento de medicamentos e trecho de farmacogenômica.
- Último HEAD antes da consolidação: `7fb2f201d97d715cfc871193291543d4afaa048f`.
- HEAD após consolidar a Parte 03: `b1f2fb59fad636b3765c2175fad13e7a9d4fb030`.

## Estado do envio de imagens

- Nenhum lote Git LFS foi enviado ainda.
- O ambiente de execução atual não consegue resolver `github.com` para um push direto (`Could not resolve host: github.com`) e a conexão GitHub disponível não oferece upload binário em lote do filesystem.
- A transferência deve ser executada em um clone autenticado, com o script versionado acima. Após cada lote, confirmar o push e manter o histórico nesta seção.
- Não considerar a Parte 03 visualmente concluída até os 10 assets desta parte aparecerem na branch.

## Próxima execução

1. Buscar o HEAD atual da branch antes de cada commit.
2. Revisar a Parte 03 consolidada e validar as dez referências com o manifesto local.
3. Executar upload de imagens da Parte 03 em lotes de 50 usando Git LFS em ambiente com rede.
4. Depois de resolver as imagens e revisar captions, começar `Parte_04.md` e gravar o próximo checkpoint aqui.
5. Continuar por arquivo até `Parte_20.md`; manter produção sem alterações.


## Checkpoint C — Parte 04, bloco 01

- Arquivo: `content/medicina-harrison/staging/Parte_04-bloco-01.pt-BR.md`.
- Cobertura da fonte: linhas 1–324 de `Parte_04.md`.
- Conteúdo: introdução ao impacto do diagnóstico de câncer, Tabela 73-1 com transcrição em português e imagem original, incidência/mortalidade, risco associado à idade, Figura 73-1 com legenda, câncer no mundo e manejo inicial do paciente.
- Imagens referenciadas neste bloco: `table-001-73-1-p0540.png` e `figure-001-73-1-p0541.png`, ambas sob `imagens/parte_04/` na estrutura final.
- As estatísticas e grafias numéricas do quadro foram mantidas como no arquivo-fonte, inclusive aparentes inconsistências de transcrição. A imagem original da tabela permanece como referência visual; não corrigir números sem validação editorial.
- Commit: `307e4b2a1751840da219bc987f6a110fa2bd32c2`.
- Próximo trecho da fonte: continuação da seção “Defining the Extent of Disease and the Prognosis”, após a linha 324.


### Parte 04, bloco 02 — pronto para commit
- Arquivo: `content/medicina-harrison/staging/Parte_04-bloco-02.pt-BR.md`.
- Cobertura: aproximadamente linhas 325–760 da fonte.
- Inclui: diagnóstico, estadiamento TNM, Figuras 73-2 e 73-3, Tabelas 73-2 e 73-3 (com transcrição dos dados), Figura 73-4 e planejamento terapêutico/paliativo.
- A célula de mortalidade por câncer de pulmão em homens hispânicos aparece incompleta como “21.-” no quadro-fonte; mantida sem inferência. A imagem original está incluída para conferência.
- Commit: `43ee944644af55981b6467ff23a6b099083f8623`; status synchronization: `324ab25ba2cb139580040ee884b3b1905c770f31`.
- Próximo trecho: continuação de “Making a Treatment Plan”, logo após a linha 760 da fonte.


### Parte 04, bloco 03 — em progresso
- Arquivo: `content/medicina-harrison/staging/Parte_04-bloco-03.pt-BR.md`.
- Cobertura: aproximadamente linhas 761–1009 de `Parte_04.md`.
- Inclui: complicações da doença e do tratamento, Figura 73-5, Tabelas 73-4/73-5 (com escalas transcritas), critérios de resposta ao tratamento, doença residual mínima, Tabela 73-6 de marcadores tumorais, depressão e cautela com terapias não comprovadas.
- Nota visual: o recorte nomeado `table-005-73-4-p0546.png` é uma captura composta que inclui Figura 73-5 e parte da Tabela 73-5; foi mantido conforme fornecido, mesmo havendo assets separados para esses elementos.
- Commit: `e0696e1b5c2b8aeded789478c2fc8fb6e5797558`.
- Próximo trecho: “Long-term Follow-up/Late Complications”, aproximadamente linha 1011.


### Parte 04, bloco 04 — em progresso
- Arquivo: `content/medicina-harrison/staging/Parte_04-bloco-04.pt-BR.md`.
- Cobertura: aproximadamente linhas 1011–1360 da fonte.
- Inclui: acompanhamento tardio, cuidados de suporte, apoio psicossocial, decisões no fim da vida, Figura 74-1, Tabelas 74-1 e 74-2 com transcrição em português, manejo de dispneia, fogachos e vestibulite nasal; início do Capítulo 75 sobre prevenção, tabagismo, atividade física e dieta.
- As imagens originais 74-1 e tabelas 74-1/74-2 são mantidas com legenda e transcrição; os links ainda dependem do upload Git LFS.
- Commit: `10f3cde8e8904344457b3557c51728659cbea22d`; status synchronization: `a00474aa55ffb84c867a85fa84d24a275350da40`.
- Próximo trecho: continuação de “Diet Modification”, aproximadamente linha 1360 da fonte.


### Parte 04, bloco 05 — tradução criada
- Arquivo: `content/medicina-harrison/staging/Parte_04-bloco-05.pt-BR.md`.
- Cobertura fonte: aproximadamente linhas 1361–1654 de `Parte_04.md`.
- Inclui: evidência sobre dieta/fibra/gordura, balanço energético, exposição solar, introdução de quimioprevenção, Tabela 75-1 com imagem original e transcrição traduzida, prevenção de câncer do trato aerodigestivo superior e de pulmão (ATBC/CARET), câncer colorretal, mama e próstata (PCPT/REDUCE).
- Imagem associada: `../imagens/parte_04/table-009-75-1-p0555.png`, com legenda e transcrição em português no mesmo arquivo.
- Status: rascunho para revisão; commit será registrado após a gravação.
- Próximo trecho: continuação da quimioprevenção de próstata e vacinação, aproximadamente linha 1656 da fonte.


### Parte 04, bloco 06 — tradução criada
- Arquivo: `content/medicina-harrison/staging/Parte_04-bloco-06.pt-BR.md`.
- Cobertura: aproximadamente linhas 1656–1899 de `Parte_04.md`.
- Inclui: SELECT, vacinas contra hepatite B/HPV, prevenção cirúrgica, fundamentos do rastreamento, sensibilidade/especificidade, VPP/VPN, fórmula do VPP, vieses, danos do rastreamento e critérios de evidência.
- Imagem original e transcrição traduzida da Tabela 75-2 estão juntas no bloco; caminho `../imagens/parte_04/table-010-75-2-p0557.png`.
- Status: rascunho para revisão; commit será registrado após a gravação.
- Commit do bloco: `990358347f3449f54aa3f8cba4624ec23d3b3b76`.
- Próximo trecho: rastreamento específico de câncer de mama, aproximadamente linha 1900, incluindo Tabela 75-3.
