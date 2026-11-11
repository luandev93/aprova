# Harrison 22E — Gate de integridade e entrega de mídia privada

Data da verificação: 10/11/2026. Ambiente: arquivos originais privados recebidos para homologação. **Não publicar imagens nem conceder permissões de estudantes.**

## Evidência local concluída — 1.926 PNGs

Uma inspeção independente de todas as quatro remessas ZIP confirmou:

| Invariante | Resultado |
|---|---:|
| ZIPs conferidos por SHA-256 contra manifesto aprovado | 4/4 |
| Arquivos PNG lidos e verificados estruturalmente com Pillow | **1.926/1.926** |
| Referências de figura presentes no Markdown original | **1.926** |
| Caminhos aceitos pelo parser e rota privada de mídia do Go | **1.926/1.926** |
| Partes do livro cobertas | 20/20 |
| Erros de integridade de PNG | 0 |
| Figuras maiores que o limite de 8 MiB da API | 0 |
| Maior imagem individual | 678.970 bytes |
| Bytes totais dos PNGs originais | 232.571.866 bytes |

Relatório JSON da sessão: `Harrison22E_QA_1926_PNG_integridade_2026-11-10.json`. **Esse teste é no arquivo-fonte local; não demonstra que o servidor Go já expõe corretamente todas as mídias.** A fila de 133 figuras para avaliação editorial segue independente.

## Novo teste antes da homologação funcional

Arquivos versionados, sem dados protegidos:
- `scripts/harrison22e_staging_media_sha256.py`: confirma que **cada imagem autenticada** recebida por GET tem SHA-256 idêntico ao PNG original. Usa o catálogo original pinado por hash, o endpoint administrativo protegido, valida MIME, `nosniff` e cabeçalhos `private, no-store`.
- `scripts/test_harrison22e_staging_media_sha256.py`: regressão em CI com 1.926 requisições **sintéticas**, 20 partes, endereço isolado fixado e detecção de resposta com um byte extra.

O teste recusa redirecionamentos, domínios de produção e hosts que não coincidam exatamente com `APROVA_H22_STAGING_API_HOST`. O token é lido de variável de ambiente ou entrada oculta no terminal, nunca por argumento CLI.

**Exemplo para o PowerShell, depois que a API de homologação estiver publicada com os ZIPs montados de forma privada:**

```powershell
$origem = "C:\Users\FARMACIA\Documents\LUAN\entrega_4_partes"
$api = "https://PREENCHER-HOST-EXCLUSIVO-DO-APROVA-HOMOLOG"
$env:APROVA_H22_STAGING_API_HOST = ([uri]$api).Host
# Use uma conta Firebase ADMIN criada somente em ambiente de homologação.
# O script pedirá o token temporário por entrada oculta se não estiver na variável.
py scripts/harrison22e_staging_media_sha256.py --root $origem --api-base $api
py scripts/harrison22e_staging_media_sha256.py --root $origem --api-base $api --all-images --out "$env:TEMP\H22E_MEDIA_1926_PASS.json"
```

O primeiro comando verifica 20 imagens (uma por parte); o segundo comprova **1.926 respostas byte a byte**. Esse segundo teste gera aproximadamente 233 MB de tráfego autenticado da API de homologação. Execute uma vez, não em loop; o Cloud Run pode cobrar processamento e saída de rede. Nenhuma requisição de escrita é feita e nenhuma figura é copiada para `apps/web/public`.

**Pré-requisitos essenciais:**
1. DeepSeek Harness concluiu a importação dos 20 Markdown reais no Neon com hashes íntegros; evitar uma importação paralela.
2. API Go de homologação **isolada da produção** é acessível, com Firebase ADMIN sintético. O curso permanece inativo/não publicado e somente a prévia do administrador poderá inspecionar o conteúdo.
3. Os quatro ZIPs estão montados em diretório somente leitura definido por `APROVA_HARRISON22E_ZIP_DIR`, no próprio runtime da API. Armazenar textos no Neon não disponibiliza imagens automaticamente.
4. O prefixo DNS da API contém `staging` ou `homolog`; o host exato é conferido separadamente.

**Aceite:** primeiro obter PASS da integridade local; em seguida PASS das 20 mídias amostradas; por fim PASS dos 1.926 SHA-256 em ambiente de homologação. Não declarar o terceiro gate aprovado antes da execução contra a API real.

**Situação dos bancos:** o Neon `tiny-bonus-39356939` é staging exclusivo. Nenhuma mídia foi enviada ao GitHub; banco de produção não deve ser acessado.
