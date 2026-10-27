# Auditoria de fidelidade — blocos Harrison 094–118

Data: 2026-10-27  
Repositório: `luandev93/aprova`  
Branch: `content/medicina-harrison-brightspace`  
Fonte obrigatória: `harrison_S/Parte_02.md` e os caminhos relativos de `harrison_S/imagens/parte_02/`.

## Veredito

**Os blocos 094–118 não podem ser aprovados como tradução fiel pronta para postagem.** A sequência temática e os capítulos citados parecem acompanhar, em termos gerais, os assuntos do Markdown original, mas os arquivos atuais não têm referências de origem por linha, foram escritos referenciando páginas do PDF e não preservam as referências Markdown das imagens originais. Portanto, não é correto atestar uma tradução literal, completa e fiel do pacote enviado. A precisão frase a frase dos textos existentes continua **não verificada**.

## Evidências verificadas

1. Os 25 arquivos de saída — blocos 094 a 118 — foram inspecionados no GitHub. **Todos têm zero links de imagem Markdown** no formato `![legenda](imagens/...)`.
2. A fonte `Parte_02.md`, do início do trecho do capítulo 14 até a região do final do capítulo 21 correspondente ao bloco 118 (linhas 461–5742), contém **58 referências de imagem** entre figuras e tabelas. Nenhuma dessas referências está incorporada nos 25 arquivos de saída atuais.
3. Vários cabeçalhos atuais dizem explicitamente que figuras foram “descritas em texto” ou que tabelas foram “reconstruídas em Markdown”. Isso não preserva os ativos gráficos referenciados no documento original, como foi solicitado.
4. Os cabeçalhos dos blocos citam páginas do PDF, não intervalos de linhas de `Parte_02.md`; por isso, o histórico disponível não demonstra que cada bloco tenha sido traduzido e conferido diretamente contra o Markdown.
5. A estrutura geral parece acompanhar a sequência de assuntos (capítulos 14–21), mas essa semelhança de tópicos **não** equivale à validação da tradução nem comprova que cada bloco contém todo o texto, na ordem e com as legendas corretas.

## Resultado por bloco

Todos os blocos abaixo foram marcados com **QUARENTENA DE FIDELIDADE — NÃO PUBLICAR**. O conteúdo foi preservado; não foi apagado. Essa marcação previne que um rascunho não verificado seja tratado como versão pronta.

| Bloco | Assunto indicado no arquivo atual | Situação |
|---:|---|---|
| 094 | Modulação da dor, cap. 14 | Quarentena; sem imagens Markdown |
| 095 | Inibidores seletivos de COX-2, cap. 14 | Quarentena; fonte por linha não registrada |
| 096 | Dor crônica, cap. 14 | Quarentena; tabelas/imagens de origem não preservadas |
| 097 | Diretrizes de terapia opioide crônica, cap. 14 | Quarentena; tabelas/imagens de origem não preservadas |
| 098 | Desconforto torácico, cap. 15 | Quarentena; sem Figura 15-1/Tabela 15-1 no Markdown de saída |
| 099 | Outras causas cardiopulmonares, cap. 15 | Quarentena; sem Figura 15-2/Tabela 15-2 no Markdown de saída |
| 100 | Exame físico, cap. 15 | Quarentena; figuras citadas apenas em texto |
| 101 | Exames diagnósticos / eletrocardiografia de esforço, cap. 15 | Quarentena; origem textual não conferida linha a linha |
| 102 | Dor abdominal, cap. 16 | Quarentena; tabelas/imagens de origem não preservadas |
| 103 | Distúrbios vasculares, cap. 16 | Quarentena; origem textual não conferida linha a linha |
| 104 | Causas neurogênicas, cap. 16 | Quarentena; tabelas/imagens de origem não preservadas |
| 105 | Cefaleia, cap. 17 | Quarentena; tabelas de origem não preservadas |
| 106 | Manejo hospitalar da cefaleia, cap. 17 | Quarentena; Tabela 17-4/Figura 17-1 ausentes da marcação de origem |
| 107 | Dor lombar, cap. 18 | Quarentena; Tabela 18-1/Figura 18-1 não preservadas |
| 108 | Dor radicular, cap. 18 | Quarentena; tabelas/figuras de origem não preservadas |
| 109 | Avaliação clínica e tratamento da dor lombar, cap. 18 | Quarentena; tabelas/figuras de origem não preservadas |
| 110 | Tratamento da dor lombar, cap. 18 | Quarentena; Tabela 18-4 não vinculada pelo caminho original |
| 111 | Dor cervical, cap. 19 | Quarentena; Tabelas 19-1/19-2 ausentes dos links de imagem |
| 112 | Causas neoplásicas / dor cervical, cap. 19 | Quarentena; Figuras 19-1/19-2 ausentes dos links de imagem |
| 113 | Dor originada na região do ombro, cap. 19 | Quarentena; texto não conferido linha a linha |
| 114 | Febre, cap. 20 | Quarentena; Figura 20-1/Tabela 20-1 não preservadas |
| 115 | Febre e exantema, cap. 21 | Quarentena; Tabela 21-1 e figuras originais não preservadas |
| 116 | Tabela 21-1, continuação | Quarentena; imagens de tabela/figura não preservadas |
| 117 | Tabela 21-1, continuação | Quarentena; imagens de tabela/figura não preservadas |
| 118 | Tabela 21-1 e continuação clínica, cap. 21 | Quarentena; imagens originais não preservadas |

A ausência de link em bloco não significa que cada página necessariamente contenha figura; significa que os arquivos de saída não preservam nenhuma das referências `![...]` da fonte no intervalo auditado, inclusive as que efetivamente existem ali.

## Referências de imagem encontradas na fonte e que precisam ser reincorporadas nos blocos corretos

### Capítulo 14
- `imagens/parte_02/table-001-14-1-p0140.png`
- `imagens/parte_02/table-002-14-2-p0143.png`
- `imagens/parte_02/table-003-14-3-p0144.png`
- `imagens/parte_02/table-004-14-4-p0144.png`

### Capítulo 15
- `imagens/parte_02/figure-006-15-1-p0145.png`
- `imagens/parte_02/table-005-15-1-p0146.png`
- `imagens/parte_02/figure-007-15-2-p0148.png`
- `imagens/parte_02/table-006-15-2-p0148.png`
- `imagens/parte_02/figure-008-15-3-p0150.png`
- `imagens/parte_02/figure-009-15-4-p0151.png`
- `imagens/parte_02/figure-010-15-4-p0151.png`

### Capítulos 16–18
- `imagens/parte_02/table-007-16-1-p0152.png`
- `imagens/parte_02/table-008-16-2-p0153.png`
- `imagens/parte_02/table-009-16-3-p0155.png`
- `imagens/parte_02/table-010-17-1-p0156.png`
- `imagens/parte_02/table-011-17-2-p0157.png`
- `imagens/parte_02/table-012-17-3-p0158.png`
- `imagens/parte_02/table-013-17-4-p0159.png`
- `imagens/parte_02/figure-011-17-1-p0159.png`
- `imagens/parte_02/table-014-18-1-p0161.png`
- `imagens/parte_02/figure-012-18-1-p0162.png`
- `imagens/parte_02/table-015-18-3-p0163.png`
- `imagens/parte_02/table-016-18-2-p0164.png`
- `imagens/parte_02/figure-013-18-2-p0165.png`
- `imagens/parte_02/figure-014-18-3-p0165.png`
- `imagens/parte_02/figure-015-18-4-p0165.png`
- `imagens/parte_02/table-017-18-3-p0166.png`
- `imagens/parte_02/table-018-18-3-p0167.png`
- `imagens/parte_02/table-019-18-4-p0169.png`

### Capítulos 19–21
- `imagens/parte_02/table-020-19-1-p0172.png`
- `imagens/parte_02/table-021-19-2-p0173.png`
- `imagens/parte_02/figure-016-19-1-p0174.png`
- `imagens/parte_02/figure-017-19-2-p0174.png`
- `imagens/parte_02/figure-018-20-1-p0178.png`
- `imagens/parte_02/table-022-20-1-p0178.png`
- `imagens/parte_02/table-023-21-1-p0180.png`
- `imagens/parte_02/figure-019-a1-p0181.png`
- `imagens/parte_02/table-024-21-1-p0181.png`
- `imagens/parte_02/table-025-21-1-p0182.png`
- `imagens/parte_02/figure-020-a1-p0182.png`
- `imagens/parte_02/table-026-21-1-p0183.png`
- `imagens/parte_02/figure-021-a1-p0183.png`
- `imagens/parte_02/table-027-21-1-p0184.png`
- `imagens/parte_02/table-028-21-1-p0185.png`
- `imagens/parte_02/figure-022-a1-p0185.png`
- `imagens/parte_02/table-029-21-1-p0186.png`
- `imagens/parte_02/figure-023-a1-p0186.png`
- `imagens/parte_02/figure-024-a1-p0187.png`
- `imagens/parte_02/table-030-21-1-p0187.png`
- `imagens/parte_02/table-031-21-1-p0188.png`
- `imagens/parte_02/figure-025-a1-p0188.png`
- `imagens/parte_02/figure-026-a1-p0188.png`
- `imagens/parte_02/figure-027-21-1-p0189.png`
- `imagens/parte_02/figure-028-21-2-p0189.png`
- `imagens/parte_02/figure-029-21-3-p0190.png`
- `imagens/parte_02/figure-030-21-4-p0190.png`
- `imagens/parte_02/figure-031-21-5-p0190.png`
- `imagens/parte_02/figure-032-14-2-p0190.png`

> Nota: a lista acima transcreve as referências encontradas no Markdown de origem; a alocação exata de cada referência a um lote deve ser confirmada usando a legenda e a posição real no arquivo, não apenas a paginação do PDF.

## Ação necessária

Refazer a validação de cada bloco diretamente contra o trecho correspondente de `Parte_02.md`: texto, ordem dos parágrafos, tabelas/listas, legendas e caminhos de imagens. As traduções atuais podem servir como rascunho de apoio, mas não como fonte de verdade nem versão autorizada de postagem. A transferência binária das imagens para o armazenamento de destino é uma etapa separada e continua pendente.
