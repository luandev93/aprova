# Correção de exibição das três figuras confirmadas

Atualização posterior: [implantação técnica autorizada em produção, módulo inativo](DEPLOY_TECNICO_2026-11-12.md). O histórico abaixo conserva o estado anterior; aprovação médico-editorial e direitos não foram presumidos.

Pedido: corrigir os achados da revisão do PR #10. Implementação na mesma branch
`prep/harrison-22e-producao-2026-11-12`, preservando o checkout original.

Os PNGs vizinhos também têm conteúdo composto; substituí-los pelo nome do
arquivo não seria uma correção segura. O leitor agora apresenta uma janela SVG
sobre os pixels originais das figuras 65-2, 65-26 e 198-3. As janelas retiram a
figura/legenda anterior e as margens da página, sem gerar imagens clínicas,
reescrever legendas ou alterar os ZIPs. O arquivo privado continua protegido
pela mesma API. URLs diretas continuam entregando o original autorizado.

Cada ajuste é preso ao SHA-256 do PNG original. Se a fonte divergir ou a
verificação falhar, o leitor mostra indisponibilidade; não aplica coordenadas
antigas nem volta a mostrar a composição incorreta. As outras 1.923 imagens
mantêm a apresentação anterior. Trocar de arquivo remonta o componente e impede
reaproveitar a imagem anterior durante uma nova consulta.

| Parte / arquivo | SHA-256 | Origem (x,y), janela (largura×altura) |
|---|---|---|
| 02 / fig_65-2_p481.png | acfa45960648fbe9ff4a588a51be40a3448bf8f53ca4a49cef2c5c73092c8bcc | (45,599), 599×402 |
| 02 / fig_65-26_p485.png | 94e8cdb36a9153987c53696966afdb8c5428d1efe31fb3b143623b089eaa1805 | (45,596), 599×394 |
| 05 / fig_198-3_p1549.png | 36a5ad8b18a91d8e3335b469895141a1fd720449059f6b1a5451ae390efdb178 | (766,2), 411×568 |

A seleção foi conferida visualmente nos PNGs originais e no contexto Markdown
privado. Os casos 65-2 e 65-26 têm a legenda impressa identificadora no arquivo
seguinte; o caso 198-3 tem identificação no texto da mesma região. Isso sustenta
a seleção técnica da área, sem comprovar a integridade contra a obra paginada.
Não há PDF original nos quatro ZIPs. Nenhum pixel ausente foi reconstruído.

## Verificação e limites

O teste do renderizador executa a ramificação SVG real com mídia sintética,
confere os três viewBox, os limites, o nome acessível, a figura comum e o hash
correto/incorreto. Conteúdo licenciado fica apenas no ambiente privado.
A compilação isolada `2d6dd767-2819-4fa5-a16c-8ed9da551865` passou;
web `aprova-h22-homolog-web-00005-mpx`, fonte de produto `c1954f44`, digest
`363c381d84532e62a13e4290b06684829a8a065cc0fb2f384173898ee810d973`.
A API continua `aprova-h22-homolog-api-00004-gjq`. Os commits seguintes adicionam
somente testes, workflow e documentação.

**13/13 cenários autenticados PASS** em Firefox, 1280px e 390px: inclui os
11 cenários anteriores, as três áreas reais privadas com hash validado e fonte
divergente recusada sem fallback. Zero chamadas comerciais. TypeScript passou;
ESLint tem zero erros e um aviso anterior de img privado. Regressões React,
ledger dos ZIPs, hashes/dimensões dos três PNGs e auditoria de UI estrita passaram.
As revisões, digests e percentuais de produção foram comparados antes/depois:
API `aprova-api-00142-buv` e web `aprova-web-00136-feg`, ambas inalteradas.
Os sete arquivos locais preservados continuam idênticos ao backup.

Evidências sanitizadas em [evidencias-correcao-2026-11-12](evidencias-correcao-2026-11-12/).
[Checks do PR #10](https://github.com/luandev93/aprova/pull/10/checks).
Para repetir a conferência privada, executar o teste de markup com
`H22_ORIGINAL_ZIP_DIR` apontando para os quatro ZIPs fora do repositório;
nenhuma mídia é exportada. O teste de navegador usa somente Firebase de teste
e contas sintéticas. Não versionar o arquivo de credenciais.

Esta mudança corrige a mistura visual na apresentação das três figuras, mas não
repara os binários de origem. Continuam pendentes: confronto com a fonte paginada
para confirmar integridade dos painéis; decisão editorial sobre legendas e os
133 casos; validação médico-editorial dos 505 capítulos; direitos de reprodução.
O PR permanece draft e produção permanece preservada.
