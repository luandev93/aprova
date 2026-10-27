# Medicina Harrison — plano de execução e retomada

Atualizado em: 2026-10-27 (UTC-03)
Branch: `content/medicina-harrison-brightspace`
Estado: tradução incremental em staging; não publicado.

## Objetivo

Preparar o conteúdo-fonte Harrison 22E enviado pelo usuário para o AVA APROVA, com tradução fiel para português brasileiro, preservação da hierarquia editorial e associação de cada figura/tabela à sua legenda e posição no texto. O trabalho deve avançar em lotes pequenos e versionados, para que outro chat retome sem adivinhar o estado.

## Regras de execução

- Alterar apenas `content/medicina-harrison-brightspace`.
- Não alterar produção, não executar deploy ou migrações e não publicar aulas.
- Preservar uma cópia de referência do material fonte no ambiente de trabalho.
- Não remover figuras, tabelas, notas, referências cruzadas, numeração, nomes de genes, doses ou unidades. Traduzir texto e legendas sem reinterpretar o conteúdo.
- Manter a imagem e sua legenda juntas no Markdown. Preservar os PNGs originais.
- Arquivos em `content/medicina-harrison/staging/` são rascunhos parciais; não são versões finais de aulas.
- Atualizar este arquivo a cada checkpoint: commit SHA, arquivo e intervalo concluídos, verificações, problemas conhecidos e próximo trecho.

## Inventário confirmado do pacote

- Arquivo reconstruído: `harrison'S-20261027T011814Z-1-001.zip`.
- 3.579 entradas no ZIP.
- 20 Markdown fonte: `Parte_01.md` a `Parte_20.md`.
- Total contabilizado nas 20 partes: 2.970.412 palavras.
- 3.516 PNG, total de 1.840.313.260 bytes.
- 43 JSON de manifesto/índice/cache.
- Extração local concluída. Todos os 3.516 PNG passaram pelo teste de integridade da biblioteca de imagens, sem erros.
- Referências dos PNG no Markdown usam `imagens/parte_XX/`. Para rascunhos em `staging/`, os caminhos relativos foram prefixados com `../imagens/`.
- **As imagens ainda não foram enviadas à branch.** Os links só ficarão funcionais quando os arquivos binários estiverem em `content/medicina-harrison/imagens/parte_XX/`.

## Plano incremental

1. **Baseline e estrutura:** ler o HEAD atual da branch, preservar os arquivos existentes e desenvolver em `content/medicina-harrison/staging/`; manter os índices e as duas aulas autorais existentes.
2. **Traduzir uma parte por vez:** trabalhar em blocos identificados por arquivo e intervalo de linhas/seções. Preservar cabeçalhos, listas, tabelas, ordem do texto, referências cruzadas, rótulos e legendas.
3. **Checkpoint GitHub por bloco:** versionar o rascunho traduzido e atualizar este status num mesmo commit. Ao completar uma parte inteira, consolidar em `content/medicina-harrison/partes/Parte_XX.md` e validar links.
4. **Assets por lotes:** usar o script `scripts/harrison-upload-assets.sh` para copiar até 50 PNGs ordenados por lote para `content/medicina-harrison/imagens/parte_XX/`, controlar os PNG com Git LFS e enviar. O script verifica o branch, a contagem do manifesto, compara cópias e acrescenta um registro ao histórico de lotes deste arquivo.
5. **Validação:** assegurar que todos os links de imagens resolvam, que cada figura/tabela mantenha legenda e ordem, e que os manifests correspondam ao conjunto enviado.
6. **Revisão e liberação:** revisão médica/editorial e de direitos autorais; publicação somente depois de autorização administrativa explícita. Nenhum deploy automático.

## Checkpoints

### 1 — plano registrado
- Commit: `491b010b145e1c201fa638dba3d6e7cd5069d9a9`
- Documento: `docs/medicina-harrison-execution-status.md`

### 2 — Parte 03, bloco 01
- Commit: `934c15254fc122ad6a547a86d9f67974f1faec80`
- Arquivo: `content/medicina-harrison/staging/Parte_03-bloco-01.pt-BR.md`
- Cobertura fonte: linhas 1–260, início do Capítulo 71 até o trecho sobre transporte de fármacos.
- Inclui: farmacologia clínica, biologia de sistemas, risco/benefício, efeitos adversos, índice terapêutico, absorção, biodisponibilidade, primeira passagem e legendas das Figuras 71-1, 71-2 e 71-3.
- Status: rascunho parcial; não é a Parte 03 completa nem publicável.

### 3 — Parte 03, bloco 02
- Commit: `81598f6b26ea416ec7bc3f8fb6c5928c282edc2f`
- Arquivo: `content/medicina-harrison/staging/Parte_03-bloco-02.pt-BR.md`
- Cobertura fonte: aproximadamente linhas 266–418.
- Inclui: metabolismo dos fármacos, Tabela 71-1 traduzida, implicações de biodisponibilidade reduzida, meia-vida plasmática, estado de equilíbrio e legenda da Figura 71-4.
- Status: rascunho parcial; manter em staging até consolidar e revisar toda a parte.

### 4 — Parte 03, bloco 03
- Commit: `f1b1106e599107737c2be875e22572bc717a67c1`
- Arquivo: `content/medicina-harrison/staging/Parte_03-bloco-03.pt-BR.md`
- Cobertura fonte: aproximadamente linhas 421–561.
- Inclui: distribuição, doses de ataque, velocidade de administração IV, ligação a proteínas, eliminação/depuração, pró-fármacos, farmacocinética de alto risco e princípios da farmacodinâmica.
- Commit: `f1b1106e599107737c2be875e22572bc717a67c1`
- Status: rascunho parcial; não é a Parte 03 completa nem publicável.
- Próximo trecho fonte: **Principles of Dose Selection / Princípios de seleção da dose**, aproximadamente linha 564.

### Upload gradual de imagens
- Script: `scripts/harrison-upload-assets.sh` (commit `f1b1106e599107737c2be875e22572bc717a67c1`).
- Uso a partir da raiz do clone, na branch correta: `bash scripts/harrison-upload-assets.sh /caminho/para/harrison_S 03 1`.
- Cada execução envia até 50 PNGs da parte solicitada, após verificar o manifesto e as cópias locais, e faz push do commit via Git LFS.
- **Nenhum PNG foi enviado ainda.** O script foi preparado para ser executado num computador/Termux autenticado no GitHub.

## Bloqueios técnicos conhecidos

- A conexão GitHub disponível permite criar blobs de texto, árvores e commits, mas não oferece upload em lote do filesystem local para os 1,84 GB de PNGs.
- `git ls-remote https://github.com/luandev93/aprova.git` dentro do ambiente falhou com erro DNS (`Could not resolve host: github.com`). Portanto, não afirmar que o envio binário foi concluído.
- O envio binário precisa ser executado por Git LFS em ambiente com acesso à rede e autenticação do GitHub, usando o script acima, ou por um canal de upload binário equivalente.

## Instruções de retomada para outro chat

1. Leia este arquivo primeiro e consulte o HEAD atual da branch; nunca assuma que o SHA anterior ainda é o mais recente.
2. Leia os blocos 01–03 antes de continuar. Não repetir o conteúdo já traduzido.
3. Continue a Parte 03 a partir de **Principles of Dose Selection** (aproximadamente linha 564 da fonte).
4. Ao salvar o próximo bloco, inclua o rascunho e a atualização deste status no mesmo commit; registre o intervalo fonte exato e o SHA no checkpoint de sincronização seguinte.
5. Só depois de completar e revisar a Parte 03 inteira, consolidar em `content/medicina-harrison/partes/Parte_03.md` e iniciar a parte seguinte.
6. Para assets, executar o script em lote a partir de um clone autenticado. Nunca marcar PNGs como enviados sem verificá-los na árvore do GitHub.

## Histórico de lotes de imagens (Git LFS)

_Nenhum lote enviado até o momento._


### 5 — Parte 03, bloco 04
- Commit original: `5b7e2099db38ef7dffa6ff9756811955ba0b5a33`; correção de ordem: `5b3c536139ba41cf124ccd8718a1eacf7c2f240e`
- Arquivo: `content/medicina-harrison/staging/Parte_03-bloco-04.pt-BR.md`
- Cobertura fonte efetiva: linhas 564–728 e 735–751. Correção de ordem registrada no commit `5b3c536139ba41cf124ccd8718a1eacf7c2f240e`: o parágrafo de posologia pediátrica foi removido deste bloco e reposicionado no bloco 06.
- Inclui: princípios de seleção de dose, monitorização terapêutica, falha de eficácia, legenda da Figura 71-5 e interações medicamentosas.
- Status: rascunho parcial; commit SHA será adicionado no próximo checkpoint de sincronização.
- Próximo trecho fonte: **Adverse Drug Reactions / Reações adversas a medicamentos**, aproximadamente linha 754.


### 6 — Parte 03, bloco 05
- Commit: `fbc68491291c1e5832ce6f7ce2b3e0eeaa4d56c4`
- Arquivo: `content/medicina-harrison/staging/Parte_03-bloco-05.pt-BR.md`
- Cobertura fonte: aproximadamente linhas 754–827 (inclui o parágrafo de ajuste de dose na insuficiência renal).
- Inclui: classificação das RAMs, limites dos ensaios pré-comercialização, notificação de suspeitas de RAM e doença renal.
- Status: rascunho parcial; SHA será registrado em checkpoint de sincronização após a gravação.
- Próximo trecho: `Liver Disease / Doença hepática`, aproximadamente linha 830.


### 7 — Parte 03, bloco 06
- Commit: `5b3c536139ba41cf124ccd8718a1eacf7c2f240e`
- Arquivo: `content/medicina-harrison/staging/Parte_03-bloco-06.pt-BR.md`
- Cobertura fonte: trechos extraídos aproximadamente das linhas 729–732 e 830–999. O segmento 729–732 foi reposicionado sob “Uso de medicamentos em crianças”, onde dá continuidade ao parágrafo que foi interrompido na extração.
- Inclui: doença hepática, insuficiência cardíaca/choque, uso de medicamentos em idosos e crianças, dimensão das RAMs, toxicidade por paracetamol, reações imunológicas e Tabelas de interações farmacocinéticas/farmacodinâmicas, incluindo a imagem original da Tabela 71-2.
- Status: rascunho parcial; SHA será sincronizado no próximo checkpoint.
- Próximo trecho: sequência do Capítulo 71 a partir de aproximadamente linha 1001 da fonte.


### 8 — Parte 03, bloco 07
- Arquivo: `content/medicina-harrison/staging/Parte_03-bloco-07.pt-BR.md`
- Cobertura fonte: aproximadamente linhas 1001–1179.
- Inclui: diagnóstico/tratamento de RAMs, desenvolvimento de medicamentos, resumo de farmacologia clínica, legendas das duas partes da Tabela e72-1 e da Figura 72-1, e resumo de farmacogenômica.
- Status: rascunho parcial; o SHA será registrado após o commit.
- Depois deste bloco: conferir cobertura de todo o arquivo fonte, consolidar `Parte_03.md` em um único arquivo e revisar links/legendas antes de começar a Parte 04.
