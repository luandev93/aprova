# Correção de exibição das três figuras confirmadas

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
A verificação de navegador/build será anexada após a execução.

Esta mudança corrige a mistura visual na apresentação das três figuras, mas não
repara os binários de origem. Continuam pendentes: confronto com a fonte paginada
para confirmar integridade dos painéis; decisão editorial sobre legendas e os
133 casos; validação médico-editorial dos 505 capítulos; direitos de reprodução.
O PR permanece draft e produção permanece preservada.
