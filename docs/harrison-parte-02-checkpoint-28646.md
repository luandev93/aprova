# Harrison — checkpoint Parte 02 (tradução PT-BR, staging)

**Data:** 2026-11-05  
**Repositório:** `luandev93/aprova`  
**Branch:** `content/medicina-harrison-brightspace`  
**Destino:** `content/medicina-harrison/translation-staging/pt-br/`  
**Fonte do handoff:** `Parte_02(1).md` (41.716 linhas).  
**Fonte consultada nas sessões recentes:** Google Drive `Parte_02.md` (41.716 linhas; ID `1H--X-nrOHkrAoRdxqyrwQ8byjqrbsfv-`). O conteúdo confere na transição dos Caps. 58–60, mas **a equivalência byte a byte com `Parte_02(1).md` ainda não foi demonstrada**.

## Progresso confirmado

- **Último bloco gravado:** `parte-02-bloco-355.md`.
- **Última posição física percorrida:** linha **32207** de **41716** (**77,21%** da extensão do texto-fonte).
- **Posição inicial deste lote:** após a linha 31.299.
- **Novo intervalo percorrido:** linhas **31.302–32.207**; foram removidas duplicações óbvias da extração e preservadas/assinaladas lacunas. Há quebras e blocos de imagem intercalados.
- **Estado editorial:** tradução preliminar em andamento, não homologada nem pronta para publicação. O avanço por linha não representa cobertura integral reconciliada.
- **Produção:** nenhum deploy, merge ou alteração realizados.

### Histórico consolidado da retomada anterior

| Blocos | Assunto | Commits |
|---|---|---|
| 339 | ATR, Tabela 58-5 | `4e72cedf377d6e5c28d1542835331e77d9865a17` |
| 340–346 | Conclusão preliminar do Cap. 58, incluindo Tabelas 58-6 e 58-7 | `dfc88515`, `829b467c`, `f21f423d`, `5258c1d8`, `e099bab3`, `a5a8d21b`, `07b0e569` |

### Lote atual — conteúdo gravado no GitHub

| Bloco | Fonte aproximada | Conteúdo | Commit |
|---|---|---|---|
| 347 | 31.302–31.471 | Início do Cap. 59; Figuras 59-1 a 59-3, Tabelas 59-1 a 59-3 | `fdb18d5f5eec6612627069e4a1350e4521da30b4` |
| 348 | 31.444–31.589 | Tabela 59-4, duas partes, e continuação do texto | `ec54bcf3a159dd5f140d6d04d3c44643c5092092` |
| 349 | 31.592–31.767 | Abordagem dermatológica, Figuras 59-4 a 59-10 | `8a92a56c3c1592f75e2149079b2ad6ae3b134aeb` |
| 350 | 31.772–31.827 | Técnicas diagnósticas; Figuras 59-11 e 59-12 (legenda 59-11 a conferir) | `c2afc02d5ac7165ba03eb2f3a636e0a57b44b685` |
| 351 | 31.825–31.871 | Início do Cap. 60; dermatite atópica; Tabela 60-1 | `b17a9ad17ae8610428a8deeaa844d1d984ee281d` |
| 352 | 31.874–31.963 | Tratamento da dermatite atópica; Figura 60-1 | `5166e956bca5dc966c69f1291cc3e2f9244e7464` |
| 353 | 31.966–32.033 | Líquen simples crônico, dermatite de contato e tratamento | `08100d8c8cc8309b85953dc2e3ec215910f61ad9` |
| 354 | 32.036–32.102 | Eczema das mãos, eczema numular e asteatótico; Figura 60-2 | `d01a4d0b4c5d862b71d506fde9f44af3cbedf10b` |
| 355 | 32.105–32.207 | Dermatite de estase, ulcerações e dermatite seborreica; Figuras 60-3 e 60-4 | `3ff174bf67a485228a4e44106d152f85125721ec` |

## Pendências de qualidade — ainda abertas

- **P1 — Potássio:** linhas 28.099–28.122 do original, reposição IV de potássio incompleta; revisão necessária.
- **P2 — Cálcio:** introdução truncada no bloco 323 (“impact of chronic”).
- **P3 — Equação:** Henderson–Hasselbalch fragmentada no bloco 330.
- **P4 — Referências visuais do Cap. 58:** conferir Tabelas 58-1 a 58-7 e Figura 58-1, legendas e imagens.
- **P5 — Intervalo de confiança:** Figura 58-1 descreve 90%, parágrafo associado 95%; não corrigir por suposição.
- **P6 — Genética da ATR:** conferir nomes de genes/proteínas na Tabela 58-5.
- **P7 — Revisão geral:** conciliação integral, terminologia, unidades, fórmulas, referências, ordem editorial e fragmentos ausentes.
- **P8 — Checkpoint:** atualizado até o bloco 355 neste lote; continuar atualização após cada lote gravado.
- **P9 — Histórico:** inconsistências de intervalos/duplicações nos blocos 298–322; preservar trabalho válido.
- **P10 — Identidade do original:** conferir correspondência de `Parte_02(1).md` versus `Parte_02.md` consultado no Drive.
- **P11 — Cap. 58:** conferir unidade de [H⁺] e nota histórica sobre reinalação em saco de papel no bloco 346, sem atualização silenciosa.
- **P12 — Tabela 59-1:** verbetes omitidos pela extração entre “mácula” e “tumor”; bloco 347 guarda imagem e indica lacuna.
- **P13 — Tabela 59-4:** conferência visual da associação de diagnósticos, distribuições e morfologia; texto reordenado no bloco 348.
- **P14 — Exame dermatológico:** abertura e continuação de frase ausentes no texto-fonte perto das linhas 31.592–31.638; bloco 349 não reconstrói por suposição.
- **P15 — Fig. 59-11:** legenda não foi recuperada; ordem com Fig. 59-12 e início do Cap. 60 precisa de inspeção visual.
- **P16 — Abertura do Cap. 60:** texto antes do fragmento “filaggrin ... is responsible” ausente; bloco 351 preserva a pendência.
- **P17 — Imagens do lote:** caminhos relativos foram preservados nos blocos 347–355; os PNGs **não foram encontrados nas três localizações testadas no GitHub** para a imagem `table-116-59-1-p0420.png`: `imagens/parte_02/`, `content/medicina-harrison/imagens/parte_02/` e `content/medicina-harrison/translation-staging/pt-br/imagens/parte_02/`. Localizar armazenamento real e assegurar renderização; não anunciar imagens copiadas ou validadas.
- **P18 — Informações clínicas históricas:** aprovações FDA, porcentagens epidemiológicas e esquemas terapêuticos do Cap. 60 não devem ser tratados automaticamente como atualização de diretrizes brasileiras.

## Próxima retomada operacional

1. Confirmar os nove arquivos 347–355, respectivos SHAs e este checkpoint no GitHub.
2. Iniciar **bloco 356**, a partir da linha **32.210** do `Parte_02.md`, subseção **PAPULOSQUAMOUS DISORDERS / PSORIASIS**; a Tabela 60-2 aparece aproximadamente na linha 32.227 (`imagens/parte_02/table-122-60-2-p0429.png`).
3. Conferir se a Tabela 60-2 tem texto recuperável ou depende de imagem. Não completar sem evidência.
4. Continuar em blocos consecutivos preservando parágrafos, unidades, figuras/tabelas e referências. Gravar cada bloco na branch e registrar commits.
5. Revisar posteriormente lacunas P1–P18 em procedimento editorial próprio, sem bloquear a tradução contínua.
6. **Não publicar em produção sem autorização explícita.**

## Critério de conclusão

Contabilizar as 41.716 linhas, reconciliar lacunas e duplicações, validar todas as imagens/tabelas/equações, preservar sequência de capítulos e completar revisão médica/editorial. Somente após essa verificação a Parte 02 poderá ser classificada como totalmente traduzida.
