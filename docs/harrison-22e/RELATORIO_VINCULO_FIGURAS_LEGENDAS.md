> **Nova auditoria de 07/11/2026 — substitui os totais de associação abaixo, preservados como histórico:** 1.926 figuras verificadas; 1.740 associações textuais adjacentes e únicas, 33 associações adjacentes com identificador repetido e 20 associações textuais distantes e únicas. **1.793 candidatas textuais**, **133 imagens para revisão editorial**: 115 sem cabeçalho de legenda reconhecido e 18 com trecho adjacente sem limite completo. Foi acrescentado suporte às 11 figuras que usam um ponto logo após o identificador, como `FIGURA 179-1.`. Os resultados são reproduzíveis com `scripts/harrison22e_figure_editorial_queue.py`; o CSV de revisão inclui parte, figura, caminho e linha, **sem texto protegido**. Contagens anteriores de 108, 132 e 144 foram produzidas com critérios progressivamente diferentes e **não** devem ser usadas como a fila atual. Nenhum vínculo comprova correção semântica ou editorial. Produção não foi acessada.

# Harrison 22E — relatório de vínculo de figuras e legendas

Data: 07/11/2026. Análise dos **quatro arquivos ZIP originais fornecidos pelo usuário**, sem alterar nenhum arquivo.

## Resultado da análise automatizada

| Situação | Figuras |
|---|---:|
| Legenda adjacente e também única no texto | 1.729 |
| Legenda adjacente com identificação local suficiente, embora não única no capítulo/parte | 45 |
| Legenda única, mas em trecho distante da imagem | 20 |
| Exige revisão editorial (ausente, duplicada, longa ou fora do padrão de correspondência) | 132 |
| **Total de imagens analisadas** | **1.926** |

**Resultado conservador:** até **1.794/1.926** relações imagem–legenda podem ser estabelecidas por regras verificáveis na fonte. Isso **não comprova correção visual/semântica** nem garante que todas apareçam perfeitamente após paginação; a homologação de interface permanece obrigatória.

A auditoria anterior contabilizou **108 imagens sem legenda no padrão estrito** `**FIGURA N**`. Esse valor não mede a mesma coisa que os **132 casos residuais** acima: o segundo também considera rótulos repetidos, parágrafos longos/incompletos e os limites das associações seguras.

## Regras no código

1. Associar diretamente quando o texto imediatamente posterior à imagem apresenta o mesmo identificador de figura seguido de `**` ou título dentro do negrito, com parágrafo delimitado.
2. Se a legenda estiver distante, o backend procura no mesmo material um cabeçalho com identificador **exatamente igual**, **único** e com parágrafo completo de tamanho limitado.
3. Se houver mais de um cabeçalho, texto incompleto ou vínculo incerto, **não inventar nem mover a legenda**.
4. O Markdown de origem permanece integral, inclusive quando existe legenda repetida em outra posição do texto.
5. O vínculo funciona apenas em rotas de leitura privadas e autorizadas: revisão administrativa ou curso médico já liberado. Nenhuma figura é colocada em `/public`.
6. A renderização precisa ser testada no navegador real, em desktop e dispositivos móveis, com as quatro fontes montadas read-only em homologação.

## Prioridade da revisão editorial

Maior número de casos residuais por parte: Parte 05 (29), Parte 02 (28), Parte 06 (18), Parte 10 (10), Parte 17 (9), Parte 12 (8), Parte 11 (7), Parte 13 (6). Esses oito grupos concentram a maioria da fila.

Os casos devem ser inspecionados nas imagens e na obra original; não é permitido reconstruir legendas, copiar descrições de fontes externas ou declarar figuras órfãs por mera ausência do padrão Markdown.

## Componentes implementados

- `harrison22e_caption_links.go`: associação conservadora no backend, retornada na chave `figure_captions` da página.
- `harrison22e-reading.tsx`: legenda próxima apresentada junto à figura; utiliza o vínculo da API quando a legenda está distante.
- `harrison22e_caption_links_test.go`: casos de unicidade, duplicatas, numeração semelhante e parágrafos não delimitados.
- `harrison22e_caption_review.py`: triagem reproduzível de padrões estritos e contexto posterior.

**Segurança:** módulo `harrison-22e` permanece inativo, curso não publicado, sem deploy ou migration de produção.
