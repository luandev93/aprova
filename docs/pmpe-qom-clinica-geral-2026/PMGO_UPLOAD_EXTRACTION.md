# Extração do caderno fornecido — checkpoint045

17/10/2026. O usuário forneceu o PDF PMGO/AOCP2022, Clínica Geral, edital003/2022. Extração local completa de suas69 páginas, sem alterar o arquivo original.

- SHA256 do PDF: `497bacad962784765e258d5683d17a4c9d01d56c71a56363f149183f5805b0a9`.
- Quatro tipos01–04;200 posições objetivas e1000 alternativas.
- Comparação de enunciado e conjunto de alternativas:50 questões únicas, cada uma encontrada nos quatro tipos;250 alternativas únicas.
- Distribuição única:8 Português,2 Realidade de Goiás,40 Conhecimentos Específicos.
- Discursiva: quatro ocorrências de um mesmo enunciado, uma questão única.
- Texto-base de Português preservado;28 destaques sublinhados capturados nas200 posições, convertidos em negrito na versão de leitura e representados por campos noJSON.

## Método e verificações

Script [pmgo_extract_uploaded_pdf.py](../../scripts/pmgo_extract_uploaded_pdf.py): identificação da numeração por fonte/coordenada e extração por coluna com pdfplumber. Usar apenas neste perfil de caderno; não é extrator genérico. Cada tipo apresentou sequência1–50 completa, alternativasA–E não vazias, texto-base e discursiva. A comparação entre tipos encontrou correspondência4:1 para todas as50 questões. Páginas3 e5 inspecionadas visualmente; isso não é revisão editorial visual de todas as páginas. Conferidos início/fim de amostras e ausência de cabeçalhos/rodapés nos campos de alternativas. ZIP de entrega passou no teste de integridade.

```bash
python3 scripts/pmgo_extract_uploaded_pdf.py caminho/arquivo.pdf --output /tmp/pmgo-extraido
```

Extração emJSON por tipo,JSON sem repetição,Markdown/TXT de leitura, seleçãoJSON das40 específicas, relatório de contagens/hashes e pacoteZIP entregues ao usuário. O arquivo-fonte não foi duplicado no repositório. [Manifesto com correspondências](pmgo-upload-extraction.json) não contém enunciados/opções integrais.

## Limites preservados

O PDF não contém gabarito: campos de resposta ficaramnull na extração, sem misturar o definitivo externo já catalogado. Itens anulados também foram extraídos, preservando o documento; sua anulação continua valendo no catálogo. Não houve validação clínica, importação, publicação ou dispensa de direitos.

Estas50 referências tipo01 já estavam catalogadas: corpus continua270,128 pareamentos históricos, zero verificadas/publicáveis. A procedência do upload não comprova publicação primária da banca. Não promover P5/P9 ou VERIFIED por ter obtido bytes; comparação com primária publicada continua pendente.
