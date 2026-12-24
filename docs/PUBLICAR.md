# Publicar só o que mudou (`scripts/publicar.sh`)

Um comando que compara o que está no ar com o ramo de produção
(`fix/harrison-frontend-polish-2026-11-14`) e refaz só o necessário: API, web,
títulos de curso e/ou conteúdo de cursos escolhidos. Sobe sem tráfego, confere,
e só promove a 100% quando você pede.

## Quem roda e onde

O operador (assistente no PC do dono) roda, na raiz do repositório, num Linux com
`gcloud` logado no projeto `aprova-33`, `git`, `python3`, `curl` e, para banco,
`psql`/`pg_dump` 16. O dono só aprova. O túnel IAP até a VM `aprova-db` é aberto
e fechado pelo próprio script (porta local 15432; mude com `TUNNEL_PORT=`).

## Uso

```bash
git checkout fix/harrison-frontend-polish-2026-11-14 && git pull --ff-only

# 1. Plano (só leitura: nada é criado, implantado nem gravado)
scripts/publicar.sh --dry-run --titulos --conteudo acs-trindade-pe-2026

# 2. Prévia: build, revisões novas com 0% de tráfego, checagens, banco
scripts/publicar.sh --titulos --conteudo acs-trindade-pe-2026

# 3. Depois de testar as URLs da prévia: promover a 100%
scripts/publicar.sh --promover
```

Na primeira vez, se o script não descobrir sozinho o commit no ar, passe
`--commit-api 5635b471 --commit-web 5635b471` (é o que está no ar em 22/12/2026).

| Opção | Efeito |
|---|---|
| `--dry-run` | mostra o plano e as leituras do banco; não escreve nada |
| `--promover` | passa 100% para as revisões novas, por nome (API primeiro, depois web) |
| `--conteudo s1,s2` | `content-import -sync` só nesses cursos (slug do manifesto `content/<slug>-v3.json`) |
| `--liberar-cors-previa` | inclui o curinga das prévias no `ALLOWED_ORIGINS` da API no ar (ver CORS abaixo) |
| `--so-cors` | faz só esse passo de CORS, sem build, prévia nem banco |
| `--primeiro-sync-ensaiado` | libera `-sync` em curso que nunca teve `-sync` (só depois de ensaiar numa cópia) |
| `--titulos` | `UPDATE` do título dos cursos a partir dos manifestos; nos cursos cujo título muda, a descrição também passa a ser a do manifesto. Não toca em questões |
| `--commit-api SHA`, `--commit-web SHA` | commit no ar, quando a descoberta automática falha |
| `--ramo NOME` | outro ramo base |

## O que ele faz, em ordem

1. **Descobre o que está no ar.** Para `aprova-api` e `aprova-web`, pega a revisão
   com 100% e o commit dela, nesta ordem de confiança: `--commit-*`, sha na tag
   de tráfego (`pub-…`, `acs-…`, `landing-…`), sha na tag da imagem,
   `RELEASE_COMMIT`. O commit precisa existir no histórico do ramo. Tráfego
   dividido para o script.
2. **Compara com o HEAD** (que precisa ser igual a `origin/<ramo>`): mudou
   `apps/api`? `apps/web`? **Migração nova ou alterada em `apps/api/db/migrations`
   para tudo**: migração tem passo próprio, com backup e GO.
3. **Build só do que mudou**, com `cloudbuild-publicar.yaml` em `E2_STANDARD_2`.
   Antes, soma os minutos já usados hoje e no mês nessa máquina e imprime a
   estimativa; se sair da franquia gratuita (120 min/dia e 2.500 min/mês,
   conservador), **para sem construir**. Imagem que já existe no Artifact
   Registry não é refeita. A fonte vai num `git archive` do HEAD para um prefixo
   temporário do bucket regional e é apagada depois do build.
4. **Prévia sem tráfego:** `gcloud run services update --no-traffic --tag
   pub-<árvore8>`, que preserva o template (secrets, VPC, recursos) e só troca a
   imagem e o `RELEASE_COMMIT`. API e web são identificados pela árvore da pasta
   (`git rev-parse HEAD:apps/web`), não pelo commit: um commit só de docs ou
   scripts reaproveita a imagem e a prévia que já existem.
5. **Checagens na URL da tag:** API `/health` 200 e `/api/me` 401; web `/` e
   `/login` 200 (3 tentativas, para cobrir o cold start); e a **API no ar
   responde à origem da prévia do web (CORS)**. Falhou: para, sem tocar no banco
   nem no tráfego.
6. **Banco**, só com `--titulos` ou `--conteudo`:
   - backup lógico `pg_dump -Fc` pelo túnel, conferido com `pg_restore -l`, em
     `gs://aprova-33-db-backups-681658596417/publicar/<data>/<sha8>/` com `.sha256`;
   - `--titulos`: mostra antes → depois só dos que mudam, aplica numa transação e
     confere de novo;
   - `--conteudo`: recusa curso sem nenhuma questão com chave estável (nunca teve
     `-sync`), a menos que venha `--primeiro-sync-ensaiado`. Troca a imagem do Job
     `acs-content-sync` (mantém rede, secrets e conta de serviço dele) e, por curso:
     `-sync -dry-run` → **para se `archived` > 0 ou `answer key change` > 0** →
     `-sync` real → `-sync -dry-run` de novo, que precisa dar zero criadas,
     adotadas, arquivadas, reativadas, gabaritos trocados e respostas remapeadas.
7. **Promoção**, só com `--promover`: `update-traffic --to-revisions=<revisão>=100`.
   Nunca `--to-latest`.
8. **Resumo:** revisões antigas e novas, URLs da prévia, checagens, backup,
   custo e o comando exato de rollback.

## CORS das prévias (incidente de 22/12/2026)

O web da prévia roda em `https://<tag>---aprova-web-ps6u3ou3qq-uc.a.run.app` e chama
a API **que está no ar** (o endereço da API entra no build). A API só responde a
origens listadas em `ALLOWED_ORIGINS`; sem a origem da prévia, o navegador bloqueia
as respostas: a prévia abre e faz login, mas o painel do admin, o acompanhamento e
os módulos aparecem vazios ("Progresso ainda indisponível").

`--liberar-cors-previa` (ou só `--so-cors`) resolve uma vez: acrescenta
`https://*---<host do web>` ao `ALLOWED_ORIGINS` da API, mantendo as origens que
já existem. O curinga só casa com etiquetas de revisão do próprio serviço web,
que só quem administra o projeto cria. Isso cria uma revisão nova da API com a
**mesma imagem** que está no ar, confere `/health` na tag `cors-previa` e a põe
a 100% por nome. O resumo imprime o rollback para a revisão anterior.

Para conferir sem mudar nada (o resultado vazio significa bloqueado):

```bash
curl -s -o /dev/null -D - -H "Origin: https://pub-x---aprova-web-ps6u3ou3qq-uc.a.run.app" \
  https://aprova-api-681658596417.us-central1.run.app/health | grep -i access-control-allow-origin
```

## Custo

- Build: US$ 0 dentro da franquia (o script confere e para se não for).
- Artifact Registry: cada imagem nova ocupa algumas centenas de MB, cerca de
  US$ 0,02/mês cada acima da cota grátis de 0,5 GB.
- Backup: ~17 MB no bucket regional (cota grátis de 5 GB).
- Cloud Run e Job: escala a zero; uma execução do importador dura ~1 min.

## Rollback

- Código: o resumo imprime `gcloud run services update-traffic <serviço>
  --to-revisions=<revisão antiga>=100`.
- Conteúdo: o `-sync` não apaga nada; reverter é rodar `-sync` com o manifesto
  anterior. Incidente de dados: restaurar o dump do resumo, com GO.

## Testes

`bash scripts/test_publicar.sh` roda o script contra um repositório de brinquedo
com `gcloud`, `curl`, `psql` e `pg_dump` falsos (29 checagens: plano sem escrita,
parada por migração, build só do que mudou, prévia sem tráfego, promoção por nome,
recusa de curso sem `-sync`, parada por arquivadas, títulos com backup, CORS
das prévias e reaproveitamento por árvore).

## Conteúdo com troca de gabarito ou questão arquivada (aprovado no PR)

O padrão continua parando se o ensaio arquivar questões ou trocar gabaritos. Quando a mudança foi
revisada e aprovada, o número exato vai na linha de comando — o script **para** se o ensaio mostrar
qualquer outro número:

```bash
scripts/publicar.sh --conteudo sefaz-pe-auditor-fiscal-2026 \
  --aceito-arquivadas 1 --aceito-troca-gabarito 51 --migracao-aplicada 39
```

Sem os dois números, a carga para antes de gravar. A segunda passada continua tendo de dar zero em
tudo. As questões arquivadas devem ser conferidas antes (em produção, `user_question_attempts` por
`questions.external_key`): se houver tentativa, não arquive.

