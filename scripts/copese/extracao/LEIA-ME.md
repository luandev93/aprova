Scripts usados em 22/12/2026 para extrair as questões dos PDFs do ramo
`content/copese-acs-raw` (pdftotext; caminhos em /tmp). `extract.py` lê as provas,
`gab.py` lê os gabaritos e `build.py` monta `content/copese-acs/questoes-copese.json`.
Timon-MA 2016 marca o gabarito com bolinha preenchida: lido por pixel (provisório e
definitivo iguais, fora as anuladas). Porto Nacional-TO 2019 foi transcrito à mão.
