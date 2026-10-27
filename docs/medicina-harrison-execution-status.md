# Medicina Harrison — plano de execução e retomada

Atualizado em: 2026-10-27 (UTC-03)
Branch de trabalho: `content/medicina-harrison-brightspace`
HEAD de referência antes deste registro: `fa972bfe46cd05817a41577ead45c79d55b04f8d`

## Objetivo

Preparar o conteúdo-fonte Harrison 22E enviado pelo usuário para uso no AVA APROVA, com tradução fiel para português brasileiro, preservação da estrutura editorial e associação de cada figura/tabela à sua legenda e posição no texto. Trabalhar em lotes pequenos, mantendo checkpoints para que outro chat consiga retomar sem adivinhar o estado.

## Regras de segurança editorial e publicação

- Trabalhar somente na branch acima.
- Não alterar produção, não executar deploy, não executar migrações e não publicar aulas.
- Preservar uma cópia de referência do pacote fonte no ambiente de trabalho.
- Não descartar referências a figuras/tabelas. Manter IDs, numeração, legendas, notas e citações da fonte; traduzir o texto e as legendas sem alterar o significado.
- Usar caminhos relativos coerentes entre Markdown e `imagens/parte_XX/`.
- Nunca marcar uma aula como pronta/publicável sem revisão de tradução, de conteúdo médico, de figuras/legendas e de direitos autorais.
- Atualizar este arquivo em cada checkpoint de trabalho, registrando arquivos modificados, verificações e próximo passo.

## Inventário confirmado do pacote recebido

- Arquivo compactado reconstruído: `harrison'S-20261027T011814Z-1-001.zip`.
- Entradas no ZIP: 3.579.
- Markdown fonte: 20 arquivos `Parte_01.md` a `Parte_20.md`.
- Total contabilizado nos 20 Markdown: 2.970.412 palavras.
- Imagens: 3.516 PNG, 1.840.313.260 bytes extraídos.
- JSON: 43 entradas no arquivo (inclui manifests e arquivos auxiliares de cache).
- Validação local: 3.516 PNG passaram pelo teste de integridade de imagem; 0 erros reportados.
- Referências Markdown identificam a imagem e, em geral, são seguidas pela legenda textual correspondente. A legenda deve permanecer imediatamente junto da figura/tabela.

## Plano de execução incremental

1. **Baseline / estrutura:** preservar os arquivos fonte e confirmar a árvore atual desta branch. Criar uma pasta de conteúdo versionado em `content/medicina-harrison/` sem tocar nos índices e nas duas aulas autorais existentes.
2. **Tradução por parte, em sublotes:** traduzir cada `Parte_XX.md` em blocos de tamanho limitado; manter cabeçalhos, ordem, tabelas, listas, notas e marcações de figura. Fazer checkpoint do estado por arquivo e intervalo de seções.
3. **Commit por lote de texto:** adicionar/atualizar apenas o arquivo traduzido e este status. Usar commits pequenos com mensagens específicas; verificar HEAD após cada atualização.
4. **Assets em lotes:** preservar PNGs originais e manifests; associá-los a `content/medicina-harrison/imagens/parte_XX/`. Não inserir todas as imagens num único upload. Validar existência, tamanho, assinatura e link de cada figura por lote.
5. **Validação de AVA:** checar todos os links Markdown, número e ordem das figuras, legendas, tabelas e metadados. Resolver links quebrados antes de marcar o lote como validado.
6. **Revisão e publicação:** revisão médica/editorial/copyright e autorização explícita do administrador são gates separados. Nenhuma publicação ou deploy automático.

## Estado ao registrar este checkpoint

- [x] Sete volumes `.7z.001`–`.7z.007` reconstruídos em ZIP.
- [x] Todos os 20 Markdown e os 3.516 PNGs extraídos para o diretório de trabalho local.
- [x] Os 3.516 PNGs passaram na verificação local de integridade.
- [ ] Nenhuma das 20 partes foi traduzida integralmente ainda.
- [ ] Nenhuma imagem do pacote foi adicionada à branch ainda.
- [ ] Nenhum novo conteúdo-fonte foi publicado; produção não foi tocada.
- [ ] Falta definir/executar a estratégia efetiva para os binários: a conexão GitHub disponível aceita arquivos de texto e blobs base64 via API, mas não tem um canal de upload em lote a partir do filesystem local; o `git push` direto não está disponível neste ambiente (DNS de `github.com` não resolve). Não simular sucesso nem marcar assets como enviados até verificar os arquivos na branch.

## Retomada recomendada

1. Ler este status antes de modificar qualquer arquivo.
2. Consultar o HEAD atual da branch — não presumir que continua igual ao SHA acima.
3. Iniciar pela menor parte de texto (Parte 03, depois Parte 19, etc.) para validar o fluxo de tradução e o modelo de Markdown/figuras.
4. Para cada checkpoint, registrar aqui: commit SHA, arquivo, seções/intervalo traduzido, palavras aproximadas, imagens/legendas verificadas, erros restantes e próximo trecho.
5. Se o canal de upload binário continuar indisponível, reportar o bloqueio objetivo e fornecer um procedimento de push local ao usuário em vez de alegar que as imagens foram enviadas.
