# Harrison 22E — importação real verificada e preparação funcional (11/11/2026)

> Substitui `CONTINUACAO_IMPORTACAO_2026-11-10.md`, que registrava a importação
> como bloqueada por credencial. Aquele texto permanece como registro histórico.

## Resultado em uma frase

As **20 leituras integrais reais** e os **505 capítulos** estão no Neon exclusivo de
homologação, conferidos por SHA-256 contra os quatro ZIPs originais, com **segunda
execução idempotente** (0 inserções, 20 inalteradas) e **1926/1926 figuras**
validadas nas fontes. Curso **não publicado**, módulo **inativo**, produção intocada.

## Evidências registradas

| Fase | Arquivo | Horário | Resultado |
|---|---|---|---|
| Importação atômica | `run1.json` | 11/11 00:28:41 | `inserted_readings=20`, `unchanged_readings=0`, `inserted_chapter_metadata=0`, `existing_chapter_metadata=505`, verificação **PASS** |
| Segunda execução (idempotência) | `run2.json` | 11/11 01:41:07 | `inserted_readings=0`, `unchanged_readings=20`, `inserted_chapter_metadata=0`, `existing_chapter_metadata=505`, verificação **PASS** |
| Figuras originais (independente) | `figures_audit.json` | 11/11 01:29 | **PASS** — 1926 referências, 1926 arquivos, 1926 SHA-256 únicos |

Campos comuns da verificação (`verify_staging`), idênticos nas duas execuções:

```
status = PASS
environment = ISOLATED_NEON_STAGING
postgres_schema_version = 31
original_zip_count = 4
parts = 20
source_readings_verified = 20
chapters_indexed_unreviewed = 505
figures_verified_from_zips = 1926
published = false
module_active = false
student_records_modified = 0
medical_or_editorial_approval = false
```

## Idempotência comprovada

A primeira execução inseriu; a segunda encontrou conteúdo **byte a byte igual** e
não reescreveu nada. O importador não sobrescreve: se o texto existente difere do
original ele **recusa** (`conflito editorial ... sem sobrescrita`) em vez de
substituir. Portanto repetir o comando não duplica nem altera dados.

## Integridade SHA-256

| Escopo | Verificação | Resultado |
|---|---|---|
| 4 pacotes ZIP | SHA-256 vs. ledger fixado | **4/4** |
| 20 Markdown originais | recálculo independente vs. ledger | **20/20** |
| 20 leituras no banco | conteúdo do banco vs. hash da fonte (no próprio importador) | **20/20** |
| 1926 figuras | referência resolve no ZIP + assinatura PNG + SHA-256 | **1926/1926** |

Detalhe das figuras (auditoria independente, sem usar o código do repositório):

```
source_zips = 4        markdown_files = 20
image_references = 1926   distinct_image_files = 1926
distinct_image_sha256 = 1926   missing_images = 0
bad_png_signatures = 0    duplicate_image_sha256 = 0
```

Padrão real: `fig_<cap>-<fig>_p<pagina>.png` (1.925) + 1 variante `_2` já
documentada no ledger. O padrão `fig-<digits>.png` ocorre **zero** vezes.

## Superfície funcional já existente (conferida estaticamente neste HEAD)

Não é preciso criar código novo para o leitor funcionar; ele já está no `main`:

- **API** (`apps/api/internal/httpserver/router.go`): `/api/admin/harrison-22e`
  monta o router administrativo e `/student/harrison-22e` o router do aluno.
- **Assets privados**: `harrison22e_media.go` serve `/assets/{part}/{image}` lendo
  dos ZIPs montados em `APROVA_HARRISON22E_ZIP_DIR` (`harrison22e_preview.go:34`).
- **Leitor**: `harrison22e_reader.go`, navegação aproximada de capítulo em
  `harrison22e_chapter_navigation.go`, progresso em `harrison22e_position.go`.
- **Frontend**: páginas `apps/web/src/app/admin/harrison-22e/page.tsx` e
  `apps/web/src/app/harrison-22e/page.tsx`, ambas usando o componente comum
  `harrison22e-reading.tsx`, que já trata `<br>` de tabelas (sem
  `dangerouslySetInnerHTML`) e listas numeradas como `<ol start={...}>`.

## Aprovado vs. pendente

**Aprovado nesta etapa**

- 20/20 leituras reais no Neon, verificadas por hash.
- 505/505 capítulos preservados, todos `UNREVIEWED`, `body_span_verified=false`.
- 1926/1926 figuras íntegras nas fontes originais.
- Idempotência real comprovada por segunda execução.
- Schema em migration 31, íntegro, `dirty=false`.
- Curso não publicado, módulo inativo, 0 usuários, 0 progresso, 0 questões.
- Suite `scripts/test_harrison22e_*`: **24 passed, 2 skipped, 15 subtests**.
- 31 migrations `.up.sql` contíguas (000001–000031).
- **Leitor React executado de verdade**: o TSX real do componente compila e
  renderiza tabelas clínicas (`<br>`), negrito, listas numeradas com `start`
  preservado e escape de `<script>` — resultado
  `Harrison 22E TSX rendering PASS: clinical table breaks, bold text, XSS escaping`,
  com React 19.2.8 e TypeScript 5.9.3 (as versões fixadas em `apps/web/package.json`).

**Pendente (não executado, sem declarar concluído)**

- Auditoria read-only independente do banco escrita fora do repositório
  (`db_audit.py`): a execução não ocorreu nesta etapa. Cobertura equivalente já é
  dada por `verify_staging`, que checa duplicidade, hashes, revisão e tabelas de aluno.
- Deploy do ambiente de homologação (**API Go + Next.js + Firebase de teste**).
- Teste de fumaça autenticado da API e verificação de mídia (`1926` via HTTP):
  exigem a API de homologação publicada; nenhum host de staging existe ainda.
- Revisão editorial dos limites dos 505 capítulos, conteúdo médico e direitos das
  133 figuras triadas.

## Testes E2E — preparação

Pré-requisitos do ambiente de homologação (nada disso é produção):

1. API Go publicada em host que contenha `staging` ou `homolog` no nome, HTTPS.
2. Frontend Next.js apontando para essa API.
3. Firebase **de teste** com uma conta administrativa sintética (sem liberar alunos).
4. Os quatro ZIPs montados em diretório read-only e `APROVA_HARRISON22E_ZIP_DIR`
   definido no runtime da API.
5. `DATABASE_URL` da API = o mesmo banco `aprova_h22_staging` já importado.

Sequência de execução, quando o ambiente existir:

```powershell
# 1) Smoke funcional (GET only; 20 leituras, 505 capítulos, 20 PNGs, 20 saltos)
py scripts\harrison22e_staging_api_smoke.py `
  --api-base "https://<host-staging>" `
  --root "C:\Users\FARMACIA\Documents\LUAN\entrega_4_partes" `
  --out "$env:TEMP\h22-e2e-smoke.json"

# 2) Conferência byte a byte das 1926 mídias privadas
py scripts\harrison22e_staging_media_sha256.py `
  --api-base "https://<host-staging>" --all-images `
  --root "C:\Users\FARMACIA\Documents\LUAN\entrega_4_partes" `
  --out "$env:TEMP\h22-e2e-media.json"

# 3) Renderização do leitor (lista numerada, <br> de tabela, escape de HTML)
cd apps\web; node scripts\test-harrison22e-markup.cjs
```

Ambos os scripts Python pedem o token administrativo por **entrada oculta**
(`APROVA_STAGING_ADMIN_TOKEN` ou `getpass`), recusam host de produção e não seguem
redirecionamento. Critérios de aceite: 20 partes ordenadas, 505 capítulos únicos e
não verificados, 20 primeiras páginas com `Cache-Control: no-store`, 20 PNGs com
`image/png` + `private,no-store` + `X-Content-Type-Options: nosniff`, 20 saltos
`approximate=true`, curso não publicado e módulo inativo.

## Garantias

- Nenhum `deploy` de produção, nenhuma migration executada, nenhum aluno liberado.
- Nenhuma reimportação foi feita depois de comprovada a integridade.
- As 1926 figuras continuam apenas nos quatro ZIPs privados; o banco guarda texto,
  não imagens. Publicá-las exigirá montagem privada na futura API de homologação.
- Nenhuma credencial foi gravada em arquivo, log, commit ou chat.

## Próximo trabalho executável

1. Provisionar API + frontend de homologação (sem tocar em produção) e um admin
   Firebase de teste.
2. Rodar os três testes acima e anexar os relatórios JSON ao checkpoint seguinte.
3. Só então abrir a revisão editorial dos 505 capítulos e das 133 figuras.
