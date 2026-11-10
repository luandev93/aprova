# Harrison 22E — homologação real do APROVA no Neon (10/11/2026)

## Ambiente criado e conferido

| Item | Identificação |
|---|---|
| Organização Neon | LUAN — plano Free |
| Projeto exclusivo | `aprova-harrison22e-homolog-20261110` |
| ID do projeto | `tiny-bonus-39356939` |
| Branch Neon | `homolog` (`br-crimson-bar-bcqnlnhn`) |
| Banco | `aprova_h22_staging` |
| PostgreSQL | 16.15 |
| Host do **pooler** | `ep-proud-snow-bcssej8s-pooler.c-16.us-east-1.aws.neon.tech` |
| CPU | 0,25 CU, plano Free |
| Limites configurados | 512 MiB de tamanho lógico e 1 GiB de escrita |
| Migrations | 000001–000031 aplicadas; `schema_migrations.version=31`, `dirty=false` |
| Estado de publicação | Módulo **inativo**, curso **não publicado** |

O projeto foi criado **do zero**, sem criar branch de produção ou copiar bancos do LINIAN. O endereço do host e o ID não são senhas. **Nunca adicionar a connection string com senha ao Git, ao chat ou a relatórios.**

## Resultado já gravado neste banco

- 20 registros de partes com títulos **idênticos aos primeiros cabeçalhos originais**.
- 505 registros bibliográficos, números contínuos 1–505, título, página e SHA-256 do Markdown original.
- Conferência registro a registro contra o manifesto original: **505/505 correspondências, zero divergências**.
- As 505 entradas permanecem `UNREVIEWED` e `body_span_verified=false`.
- **Ainda há zero leituras integrais gravadas**. Os quatro ZIPs completos **não foram transferidos** ao Neon: os textos e 1.926 PNGs permanecem nos arquivos privados do usuário.
- Zero usuários, matrículas, tentativas, respostas e progresso. Nenhuma questão ou gabarito foi criado.

## Próximo comando: carregar os 20 textos reais e auditar no mesmo processo

O código está na branch `feat/harrison-22e-ava-staging-2026-11-07`. Use uma máquina ou Cloud Shell com os quatro ZIPs originais numa mesma pasta. O script recusa qualquer banco que não corresponda exatamente ao host e nome acima.

**Linux / WSL2 / Cloud Shell**

```bash
python3 -m pip install --user 'psycopg[binary]'
python3 scripts/harrison22e_neon_homolog.py \
  --root "/CAMINHO/PRIVADO/COM_OS_4_ZIPS" --apply \
  --out "/tmp/harrison22e-homolog-resultado.json"
```

**Windows PowerShell**

```powershell
py -m pip install "psycopg[binary]"
py scripts/harrison22e_neon_homolog.py --root "C:\CAMINHO\DOS_4_ZIPS" --apply --out "$env:TEMP\harrison22e-homolog-resultado.json"
```

Na solicitação do script, **cole a connection string do próprio projeto de homologação**, encontrada no <https://console.neon.tech/> — projeto `aprova-harrison22e-homolog-20261110`, banco `aprova_h22_staging`, role `aprova_h22_owner`, com `sslmode=require`. A entrada é oculta. O script aceita também `DATABASE_URL` já definido no ambiente, mas **não** salva a senha.

**Dry-run totalmente sem banco**, opcional antes do comando acima:

```bash
python3 scripts/harrison22e_neon_homolog.py --root "/CAMINHO/PRIVADO/COM_OS_4_ZIPS"
```

O `--apply` valida os quatro ZIPs e hashes **antes de conectar**, confirma o destino por lista permitida, executa a transação **atômica** e confere novamente os 20 textos byte a byte via SHA-256, os 505 índices, as figuras referenciadas e o estado não publicado. Se um pacote falhar, ocorre rollback integral; se houver diferença editorial em dados existentes, a importação recusa sobrescrever.

## Aceite depois da carga real

O resultado esperado da primeira importação é:
- `inserted_readings=20`, `unchanged_readings=0`;
- `inserted_chapter_metadata=0`, `existing_chapter_metadata=505` (porque o sumário real já está no Neon);
- verificação `status=PASS`, 20 leituras com hash original, 505 capítulos sem limites aprovados e 1.926 imagens disponíveis **nos ZIPs privados**;
- 0 usuários, 0 questões, 0 respostas, 0 progresso, curso inativo e módulo não publicado;
- uma segunda execução deve encontrar 20 leituras inalteradas, sem duplicar nem sobrescrever nada.

Importar texto no banco **não disponibiliza automaticamente imagens** à aplicação. Na futura API de homologação, montar os mesmos quatro ZIPs em pasta read-only e definir `APROVA_HARRISON22E_ZIP_DIR`, sem copiar PNGs para `apps/web/public`.

## Próximos testes E2E

1. Implantar somente ambiente APROVA de homologação com API Go, frontend Next.js, Firebase de teste e esse PostgreSQL; não alterar Cloud Run ou banco de produção.
2. Validar rotas de aluno (devem negar o acesso enquanto o curso não for publicado), rota administrativa, 20 leituras, 505 saltos aproximados, progresso, pesquisa e mídias privadas no desktop/celular.
3. Revisar os limites dos 505 capítulos, as 133 figuras triadas, conteúdo médico e licença/direitos antes de considerar qualquer liberação.
4. Nenhum desligamento, exclusão, limpeza de projeto ou reversão de migrations sem autorização expressa.

## Estado do projeto

Esta etapa **resolveu a infraestrutura PostgreSQL e inseriu o sumário original de 505 capítulos no banco real de homologação**. A carga dos 20 Markdown reais e os testes de navegador continuam como ações separadas — não declarar esses marcos concluídos antes dos respectivos comprovantes. A produção do APROVA permanece intocada.
