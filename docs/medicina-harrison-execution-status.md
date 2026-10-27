# Medicina Harrison — plano de execução e retomada

Atualizado em: 2026-10-27 (UTC-03)
Branch: `content/medicina-harrison-brightspace`
Último checkpoint: tradução parcial da Parte 03, bloco 01.

## Objetivo

Preparar o conteúdo-fonte Harrison 22E enviado pelo usuário para o AVA APROVA, com tradução fiel para português brasileiro, preservação da hierarquia editorial e associação de cada figura/tabela à sua legenda e posição no texto. O trabalho deve avançar em lotes pequenos e versionados, para que outro chat retome sem adivinhar o estado.

## Regras de execução

- Alterar apenas `content/medicina-harrison-brightspace`.
- Não alterar produção, não executar deploy ou migrações e não publicar aulas.
- Preservar uma cópia de referência do material fonte no ambiente de trabalho.
- Não remover figuras, tabelas, notas, referências cruzadas, numeração, nomes de genes, doses ou unidades. Traduzir texto e legendas sem reinterpretar o conteúdo.
- Manter a imagem e sua legenda juntas no Markdown. Não traduzir pixels de imagens originais sem necessidade/autorização; preservar os PNGs fonte.
- Não marcar aulas como publicáveis sem revisão de tradução, médica, visual e de direitos autorais.
- Atualizar este arquivo a cada checkpoint: commit SHA, arquivo e intervalo concluídos, verificações, problemas conhecidos e próximo trecho.
- Arquivos em `content/medicina-harrison/staging/` são rascunhos parciais; não são a versão final da aula.

## Inventário confirmado do pacote

- Arquivo reconstruído: `harrison'S-20261027T011814Z-1-001.zip`.
- 3.579 entradas no ZIP.
- 20 Markdown fonte: `Parte_01.md` a `Parte_20.md`.
- Total contabilizado nas 20 partes: 2.970.412 palavras.
- 3.516 PNG, total de 1.840.313.260 bytes.
- 43 JSON de manifesto/índice/cache.
- Extração local concluída. Todos os 3.516 PNG passaram pelo teste de integridade da biblioteca de imagens, sem erros.
- A referência dos PNG no Markdown e as legendas ficam sob `imagens/parte_XX/`; ao colocar Markdown na pasta `staging/`, os links relativos foram prefixados com `../imagens/`.
- **As imagens ainda não foram enviadas à branch.** As referências na versão de rascunho só ficarão navegáveis depois que os arquivos binários chegarem ao caminho correspondente no repositório.

## Plano incremental

1. **Baseline e estrutura:** ler o HEAD atual da branch, preservar os arquivos atuais e desenvolver em `content/medicina-harrison/staging/`; manter os índices e as duas aulas autorais existentes.
2. **Traduzir uma parte por vez:** trabalhar em blocos identificados por arquivo e intervalo de linhas/seções. Preservar cabeçalhos, listas, tabelas, ordem do texto, referências cruzadas, rótulos e legendas.
3. **Checkpoint GitHub por bloco:** versionar o rascunho traduzido e atualizar este status num mesmo commit. Ao completar uma parte inteira, consolidar em `content/medicina-harrison/partes/Parte_XX.md` e validar links.
4. **Assets por lotes:** colocar os PNGs originais em `content/medicina-harrison/imagens/parte_XX/`; para evitar limite/volume excessivo, utilizar Git LFS e enviar por lotes. Verificar cada lote por nome, tamanho e quantidade.
5. **Validação:** assegurar que todos os links de imagens resolvam, que cada figura/tabela mantenha legenda e ordem, e que os manifests correspondam ao conjunto enviado.
6. **Revisão e liberação:** revisão médica/editorial e de direitos autorais; publicação somente depois de autorização administrativa explícita. Nenhum deploy automático.

## Checkpoints

### Checkpoint 1 — plano registrado
- Commit: `491b010b145e1c201fa638dba3d6e7cd5069d9a9`
- Documento: `docs/medicina-harrison-execution-status.md`

### Checkpoint 2 — tradução parcial da Parte 03
- Arquivo de staging: `content/medicina-harrison/staging/Parte_03-bloco-01.pt-BR.md`
- Cobertura: início do Capítulo 71 até o primeiro bloco sobre transporte de fármacos, fonte linhas 1–260 (final da legenda da Figura 71-3 e continuação do parágrafo de transporte).
- Inclui: conceitos de farmacologia clínica, biologia de sistemas, risco/benefício, efeitos adversos, índice terapêutico, biodisponibilidade, primeira passagem e legendas das Figuras 71-1, 71-2 e 71-3.
- Status: rascunho parcial, precisa conferência de fidelidade e de elementos tabulares/gráficos; não é uma aula completa nem publicável.
- Commit deste checkpoint: preencher após a gravação.
- Próximo trecho fonte: título **Drug Metabolism**, começando aproximadamente na linha 266 da fonte, e a Tabela 71-1 (linha 291).
- Imagens associadas: links relativos preparados; os PNGs correspondentes não estão na branch ainda.

## Bloqueios técnicos conhecidos

- O acesso GitHub via ferramenta conectada grava blobs de texto, árvores e commits, mas não oferece upload em lote do filesystem local para 1,84 GB de PNGs.
- `git ls-remote https://github.com/luandev93/aprova.git` dentro do ambiente falhou com erro DNS (`Could not resolve host: github.com`). Portanto, não afirmar que o envio binário foi concluído.
- A transferência dos PNGs precisa de Git LFS executado num ambiente com acesso de rede ao GitHub, ou de uma via de upload binário equivalente. Até lá, só commits de texto e metadados podem ser verificados na branch.

## Instruções de retomada para outro chat

1. Leia este arquivo primeiro e consulte o HEAD atual da branch; nunca assuma que o SHA anterior ainda é o mais recente.
2. Leia o rascunho `content/medicina-harrison/staging/Parte_03-bloco-01.pt-BR.md` para continuar do último parágrafo traduzido.
3. Continue a Parte 03 a partir de **Drug Metabolism** (aproximadamente linha 266 da fonte). Não repetir o material traduzido.
4. Ao salvar o próximo bloco, atualize o rascunho e este status num único commit; anote os intervalos fonte exatos e o SHA do commit.
5. Só depois de completar e revisar uma parte, consolidar o arquivo final e passar para a parte seguinte.
6. Para assets, primeiro disponibilize um procedimento Git LFS reproduzível; faça commit de script/documentação se necessário, mas não marque imagens como enviadas sem verificá-las na árvore da branch.
