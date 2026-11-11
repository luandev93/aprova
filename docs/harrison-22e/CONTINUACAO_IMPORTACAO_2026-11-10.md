# Harrison 22E — continuação da execução (10/11/2026)

## Sincronização com o trabalho paralelo

- Branch: `feat/harrison-22e-ava-staging-2026-11-07`
- HEAD local anterior: `b25f206` (working tree limpo, 0 commits à frente)
- `git fetch` mostrou **11 commits novos** do ChatGPT; aplicado **fast-forward** para `eef1959`
- Nenhum `reset`, nenhum `push --force`, nenhuma alteração local descartada
- Trabalho do ChatGPT incorporado sem refazer: tabelas clínicas com `<br>`, listas
  numeradas, testes React do leitor, smoke test da API de staging e token
  administrativo por entrada oculta

O repositório usa **sparse checkout** com bits `skip-worktree` (4.066 entradas).
Ele foi preservado; arquivos fora do cone foram lidos com `git show HEAD:<path>`.

## Verificações concluídas sem banco (todas reexecutadas nesta sessão)

| Verificação | Resultado |
|---|---|
| Quatro ZIPs originais presentes em `entrega_4_partes` | **4/4** |
| SHA-256 dos quatro pacotes vs. ledger | **4/4** conferem |
| SHA-256 dos 20 Markdown vs. ledger (recálculo independente) | **20/20** conferem |
| Capítulos indexados no manifesto | **505** |
| Referências de imagem no corpus | **1926** |
| `harrison22e_neon_homolog.py` dry-run (`DRY_RUN_READ_ONLY`) | **PASS** (4 pacotes, 20 partes, 505 capítulos, 1926 figuras, `published=false`) |
| Suite `scripts/test_harrison22e_*` | **21 passed, 2 skipped, 10 subtests** |
| Migrations versionadas `.up.sql` | **31**, contíguas 000001–000031 |

O padrão real de imagem é `fig_<cap>-<fig>_p<pagina>.png` (1.925 casos) mais uma
variante `_2` documentada no ledger. O padrão `fig-<digits>.png` citado em
instruções anteriores ocorre **zero** vezes e não deve ser usado em buscas.

Os dois testes pulados são bloqueados por ambiente (`requires explicit disposable
CI database`), não por falha.

## Correção de código aplicada

`scripts/test_harrison22e_prepare.py`: a asserção de round-trip lia o Markdown
extraído com `read_text()` sem `encoding`, herdando o locale do Windows (cp1252)
e corrompendo travessões e acentos. Os testes do importador estavam corretos e a
extração já copia bytes crus (`'wb'`); o defeito era só da asserção. Passou a usar
`encoding='utf-8'`, o que a torna portátil e igual ao runner de CI. A asserção não
foi enfraquecida.

## Bloqueio: a importação real NÃO foi executada

O comando principal exige a connection string do Neon de homologação. Nesta
máquina e nesta sessão ela não está disponível por nenhum canal legítimo:

- `DATABASE_URL` / `APROVA_*` ausentes; sem `pgpass.conf`; sem configuração do
  Neon CLI (`~/.neon`, `%APPDATA%\neon`); sem entrada no Credential Manager
  (apenas `git:https://github.com`);
- varredura de **13.716 arquivos** (repositório, `C:\Users\FARMACIA\.codex` e toda
  a árvore `Documents\LUAN`, incluindo os SQLite de histórico do Codex) por
  `npg_[A-Za-z0-9]{16,}` e `napi_[A-Za-z0-9]{16,}`: **zero** ocorrências reais.
  Uma correspondência aparente anterior era `\npg_dump`, falso positivo.

A operadora também não conseguiu materializar a credencial por arquivo privado
nesta sessão: duas tentativas não deixaram arquivo nem processo, e a execução
assistida com entrada oculta não chegou a iniciar. A senha não pode ser colocada
no chat, em arquivos, logs ou commits.

Foram esgotados, nesta ordem, os canais legítimos: arquivo temporário privado
(não criado), execução assistida por wrapper com `getpass` (não iniciada),
comando PowerShell único entregue para cópia e execução (não executado) e anexo
de arquivo pela interface (não utilizado). Após o comando único, o diretório
`%TEMP%\h22-report\` continuou inexistente, ou seja, nenhuma conexão partiu
desta sessão. Não foi inventada credencial nem tentada qualquer forma de
contornar a autenticação.

Consequência: **0 de 20 leituras foram importadas por esta sessão** e o estado
atual do Neon **não foi verificado**. O último estado registrado em
`NEON_HOMOLOG_PREPARADO_2026-11-10.md` permanece: 20 disciplinas, 505 capítulos
`UNREVIEWED`, curso não publicado, módulo inativo, zero usuários e zero leituras.
Nada foi escrito, apagado ou publicado no Neon por esta sessão.

## Ação única pendente

Executar, numa máquina com os quatro ZIPs, um comando:

```powershell
py scripts/harrison22e_neon_homolog.py `
  --root "C:\Users\FARMACIA\Documents\LUAN\entrega_4_partes" --apply `
  --out "$env:TEMP\harrison22e-homolog-resultado.json"
```

A senha é digitada no prompt oculto do `getpass`. O script recusa qualquer host
ou banco diferente de `ep-proud-snow-bcssej8s-pooler.c-16.us-east-1.aws.neon.tech`
/ `aprova_h22_staging`, valida os hashes antes de conectar, usa uma única
transação para os quatro pacotes e verifica tudo de novo antes de confirmar.

Resultado esperado: `inserted_readings=20`, `unchanged_readings=0`,
`existing_chapter_metadata=505`, verificação `status=PASS`. Uma segunda execução
deve devolver `inserted_readings=0` e `unchanged_readings=20`.

## O que permanece não concluído

1. Importação real das 20 leituras e verificação direta no Neon.
2. Segunda execução de idempotência contra o banco real.
3. Ambiente Go + Next.js de homologação e os testes E2E/smoke da API.
4. Revisão editorial, limites dos 505 capítulos e direitos das 133 figuras triadas.

Nada disso foi declarado concluído. Testes sintéticos aprovados não são
importação real.
