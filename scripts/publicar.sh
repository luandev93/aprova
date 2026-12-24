#!/usr/bin/env bash
# Publica no Cloud Run só o que mudou desde a versão no ar.
# Documentação e exemplos: docs/PUBLICAR.md. Sem segredos aqui: os serviços já
# têm seus secrets ligados, e o DATABASE_URL é lido do Secret Manager em tempo
# de execução e nunca impresso.
set -Eeuo pipefail

PROJECT=${PROJECT:-aprova-33}
REGION=${REGION:-us-central1}
ZONE=${ZONE:-us-central1-a}
DB_VM=${DB_VM:-aprova-db}
API_SVC=${API_SVC:-aprova-api}
WEB_SVC=${WEB_SVC:-aprova-web}
JOB=${JOB:-acs-content-sync}
AR=${AR:-$REGION-docker.pkg.dev/$PROJECT/aprova}
BUCKET=${BUCKET:-gs://aprova-33-db-backups-681658596417}
API_BASE_URL=${APROVA_API_BASE_URL:-https://aprova-api-681658596417.us-central1.run.app}
TUNNEL_PORT=${TUNNEL_PORT:-15432}
# Franquia gratuita do Cloud Build para E2_STANDARD_2 (conservador: os dois limites).
LIMITE_MIN_DIA=${LIMITE_MIN_DIA:-120}
LIMITE_MIN_MES=${LIMITE_MIN_MES:-2500}
# Estimativa de minutos de build por imagem (para cima, de propósito).
MIN_API=6; MIN_WEB=12; MIN_IMPORTADOR=5

RAMO=fix/harrison-frontend-polish-2026-11-14
PLANO=0; PROMOVER=0; TITULOS=0; PRIMEIRO_SYNC=0; PRIMEIRA_CARGA=0; LIBERAR_CORS=0; SO_CORS=0
TROCAS_OK=0
ARQ_OK=0
MIG_APLICADA=""
CONTEUDO=""; COMMIT_API=""; COMMIT_WEB=""

uso() {
  cat <<'EOF'
Uso: scripts/publicar.sh [opções]
  --dry-run                 só mostra o plano (leituras, nada é criado ou alterado)
  --promover                ao final, passa 100% do tráfego para as revisões novas
  --conteudo s1,s2          roda content-import -sync só nesses cursos (slug do manifesto)
  --primeiro-sync-ensaiado  permite -sync em curso que nunca teve -sync (só após ensaio)
  --primeira-carga          com --conteudo: importa SEM -sync um curso que ainda não existe no banco
                            (só após ensaio numa cópia do backup); depois confere com -sync -dry-run
  --titulos                 atualiza título (e descrição, nos que mudam de título) a partir dos manifestos
  --so-cors                 faz só o passo de --liberar-cors-previa (sem build, prévia nem banco)
  --liberar-cors-previa     autoriza a API no ar a responder às prévias do web
                            (cria uma revisão da API só com essa configuração e a põe a 100%)
  --aceito-troca-gabarito N  com --conteudo: aceita no ensaio EXATAMENTE N trocas de gabarito (revisão deliberada);
  --aceito-arquivadas N      com --conteudo: aceita EXATAMENTE N questões arquivadas no ensaio (retiradas ou
                            re-chaveadas); qualquer outro número, ou troca de gabarito fora do aceito, para tudo
  --migracao-aplicada N     migração nova já aplicada no banco (N = versão mais alta); o script confere
                            schema_migrations antes de seguir e continua sem rodar migração
  --commit-api SHA          commit da API no ar, se o script não conseguir descobrir
  --commit-web SHA          idem para o web
  --ramo NOME               ramo base (padrão: fix/harrison-frontend-polish-2026-11-14)
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run) PLANO=1 ;;
    --promover) PROMOVER=1 ;;
    --titulos) TITULOS=1 ;;
    --primeiro-sync-ensaiado) PRIMEIRO_SYNC=1 ;;
    --primeira-carga) PRIMEIRA_CARGA=1 ;;
    --liberar-cors-previa) LIBERAR_CORS=1 ;;
    --so-cors) LIBERAR_CORS=1; SO_CORS=1 ;;
    --conteudo) CONTEUDO=${2:?--conteudo pede slugs}; shift ;;
    --aceito-troca-gabarito) TROCAS_OK=${2:?--aceito-troca-gabarito pede N}; shift ;;
    --aceito-arquivadas) ARQ_OK=${2:?--aceito-arquivadas pede N}; shift ;;
    --migracao-aplicada) MIG_APLICADA=${2:?--migracao-aplicada pede a versão}; shift ;;
    --commit-api) COMMIT_API=${2:?}; shift ;;
    --commit-web) COMMIT_WEB=${2:?}; shift ;;
    --ramo) RAMO=${2:?}; shift ;;
    -h|--help) uso; exit 0 ;;
    *) echo "opção desconhecida: $1" >&2; uso; exit 2 ;;
  esac
  shift
done

case "$TROCAS_OK" in ''|*[!0-9]*) echo "--aceito-troca-gabarito pede um número inteiro" >&2; exit 2 ;; esac
case "$ARQ_OK" in ''|*[!0-9]*) echo "--aceito-arquivadas pede um número inteiro" >&2; exit 2 ;; esac

say()  { printf '%s\n' "$*"; }
pare() { printf 'PAREI: %s\n' "$*" >&2; exit 1; }
gc()   { gcloud --project="$PROJECT" --quiet "$@"; }

TMP=$(mktemp -d)
TUNNEL_PID=""
limpar() {
  if [ -n "$TUNNEL_PID" ]; then kill "$TUNNEL_PID" 2>/dev/null || true; fi
  rm -rf "$TMP"
}
trap limpar EXIT

# ---------------------------------------------------------------- 0. pré-voo
for bin in gcloud git python3 curl; do
  command -v "$bin" >/dev/null || pare "falta o comando $bin"
done
cd "$(git rev-parse --show-toplevel)"
git fetch -q origin "$RAMO" || pare "não consegui buscar origin/$RAMO"
HEAD_SHA=$(git rev-parse HEAD)
[ "$HEAD_SHA" = "$(git rev-parse FETCH_HEAD)" ] ||
  pare "HEAD local não é origin/$RAMO. Rode: git checkout $RAMO && git pull --ff-only"
SHORT=${HEAD_SHA:0:8}
# Imagens e prévias da API e do web são identificadas pela árvore da pasta
# (git rev-parse HEAD:apps/web), não pelo commit: um commit que só mexe em docs
# ou scripts reaproveita a imagem e a prévia que já existem.
TREE_API=$(git rev-parse "$HEAD_SHA:apps/api"); TREE_WEB=$(git rev-parse "$HEAD_SHA:apps/web")
declare -A TAGS=(["$API_SVC"]="pub-${TREE_API:0:8}" ["$WEB_SVC"]="pub-${TREE_WEB:0:8}")

# ------------------------------------------------- 1. o que está no ar agora
# Grava em $TMP/<svc>.env: CUR_REV (revisão com 100%), CUR_IMG, candidatos a
# commit (CAND_TAG, CAND_IMG, CAND_ENV) e, se já existir, a prévia deste HEAD
# (TAG_REV, TAG_URL).
estado() {
  local svc=$1 rev
  gc run services describe "$svc" --region="$REGION" --format=json >"$TMP/$svc.json"
  python3 - "$TMP/$svc.json" "${TAGS[$svc]}" >"$TMP/$svc.env" <<'PY2'
import json, re, sys
s = json.load(open(sys.argv[1])); tag = sys.argv[2]
host = s.get("status", {}).get("url", "").removeprefix("https://")
if host: print(f"SVC_HOST={host}")
tr = s.get("status", {}).get("traffic", [])
full = [t for t in tr if t.get("percent") == 100]
if len(full) != 1:
    print("ERRO='tráfego dividido; deixe 100% numa revisão antes'"); sys.exit()
rev = full[0]["revisionName"]
print(f"CUR_REV={rev}")
hexre = re.compile(r"(?:^|[-:_])([0-9a-f]{7,40})$")
for t in tr:
    if t.get("revisionName") == rev and t.get("tag"):
        m = hexre.search(t["tag"])
        if m: print(f"CAND_TAG={m.group(1)}"); break
for t in tr:
    if t.get("tag") == tag:
        print(f"TAG_REV={t['revisionName']}"); print(f"TAG_URL={t.get('url','')}")
PY2
  rev=$(sed -n 's/^CUR_REV=//p' "$TMP/$svc.env")
  if grep -q '^ERRO=' "$TMP/$svc.env"; then pare "$svc: tráfego dividido; deixe 100% numa revisão antes"; fi
  gc run revisions describe "$rev" --region="$REGION" --format=json >"$TMP/$svc.rev.json"
  python3 - "$TMP/$svc.rev.json" >>"$TMP/$svc.env" <<'PY2'
import json, re, sys
r = json.load(open(sys.argv[1]))
c = r["spec"]["containers"][0]
img = c["image"]; print(f"CUR_IMG={img}")
m = re.search(r":(?:[a-z]+-)?([0-9a-f]{7,40})(?:@|$)", img)
if m: print(f"CAND_IMG={m.group(1)}")
for e in c.get("env", []):
    if e.get("name") == "RELEASE_COMMIT" and re.fullmatch(r"[0-9a-f]{7,40}", e.get("value", "")):
        print(f"CAND_ENV={e['value']}")
PY2
}

resolver_commit() {  # devolve o primeiro candidato que existe e é ancestral do HEAD
  local c full
  for c in "$@"; do
    [ -n "$c" ] || continue
    full=$(git rev-parse -q --verify "$c^{commit}" 2>/dev/null) || continue
    if git merge-base --is-ancestor "$full" "$HEAD_SHA"; then echo "$full"; return 0; fi
  done
  return 0
}

declare -A A_REV A_COMMIT A_PREV A_URL A_IMG A_HOST
for svc in "$API_SVC" "$WEB_SVC"; do
  CUR_REV=""; CUR_IMG=""; CAND_TAG=""; CAND_IMG=""; CAND_ENV=""; TAG_REV=""; TAG_URL=""; SVC_HOST=""
  estado "$svc"
  # shellcheck disable=SC1090
  . "$TMP/$svc.env"
  forcado=$COMMIT_API; [ "$svc" = "$WEB_SVC" ] && forcado=$COMMIT_WEB
  # Ordem de confiança: --commit-*, tag de tráfego, tag da imagem, RELEASE_COMMIT.
  c=$(resolver_commit "$forcado" "$CAND_TAG" "$CAND_IMG" "$CAND_ENV")
  [ -n "$c" ] || pare "$svc: não descobri o commit no ar (revisão $CUR_REV, imagem $CUR_IMG). Passe --commit-${svc#aprova-} SHA"
  A_REV[$svc]=$CUR_REV; A_COMMIT[$svc]=$c
  A_PREV[$svc]=$TAG_REV; A_URL[$svc]=$TAG_URL; A_IMG[$svc]=$CUR_IMG; A_HOST[$svc]=$SVC_HOST
done

# CORS: o web da prévia roda em https://<tag>---<host do web> e chama a API no ar.
# A API só responde a origens em ALLOWED_ORIGINS; sem este curinga a prévia abre,
# faz login, mas não carrega nenhum dado (alunos, módulos, progresso).
[ -n "${A_HOST[$WEB_SVC]}" ] || pare "não li o endereço do serviço $WEB_SVC"
CORS_PREVIA="https://*---${A_HOST[$WEB_SVC]}"
ORIGENS_API=$(python3 -c 'import json,sys; e=json.load(open(sys.argv[1]))["spec"]["containers"][0].get("env",[]); print(next((x.get("value","") for x in e if x.get("name")=="ALLOWED_ORIGINS"),""))' "$TMP/$API_SVC.rev.json")
CORS_OK=0
case ",$ORIGENS_API," in *",$CORS_PREVIA,"*) CORS_OK=1 ;; esac

# ------------------------------------------------------ 2. o que mudou
mudou() { [ -n "$(git diff --name-only "$1" "$HEAD_SHA" -- "$2")" ]; }
NOVAS_MIG=$(git diff --name-only "${A_COMMIT[$API_SVC]}" "$HEAD_SHA" -- apps/api/db/migrations)
MIG_CONFERIR=""
if [ -n "$NOVAS_MIG" ]; then
  MAIOR_MIG=$(printf '%s\n' "$NOVAS_MIG" | sed -n 's#.*/0*\([0-9][0-9]*\)_.*#\1#p' | sort -n | tail -1)
  [ -n "$MIG_APLICADA" ] || pare "há migração nova ou alterada desde a API no ar:
$NOVAS_MIG
Migração tem passo próprio, com backup e GO. Este script não roda migração.
Depois de aplicá-la, rode de novo com --migracao-aplicada $MAIOR_MIG (o script confere o banco)."
  [ "$MIG_APLICADA" = "$MAIOR_MIG" ] || pare "--migracao-aplicada $MIG_APLICADA não é a versão mais alta das migrações novas ($MAIOR_MIG)"
  MIG_CONFERIR=$MAIOR_MIG
fi

FAZER_API=0; FAZER_WEB=0
[ "${A_COMMIT[$API_SVC]}" != "$HEAD_SHA" ] && mudou "${A_COMMIT[$API_SVC]}" apps/api && FAZER_API=1
[ "${A_COMMIT[$WEB_SVC]}" != "$HEAD_SHA" ] && mudou "${A_COMMIT[$WEB_SVC]}" apps/web && FAZER_WEB=1
MANIF_MUDARAM=$(git diff --name-only "${A_COMMIT[$API_SVC]}" "$HEAD_SHA" -- 'content/*-v3.json' | tr '\n' ' ')

SLUGS=()
if [ -n "$CONTEUDO" ]; then
  IFS=, read -r -a SLUGS <<<"$CONTEUDO"
  for s in "${SLUGS[@]}"; do
    [[ "$s" =~ ^[a-z0-9-]+$ ]] || pare "slug inválido: $s"
    [ -f "content/$s-v3.json" ] || pare "não existe content/$s-v3.json"
  done
fi
FAZER_IMPORTADOR=0; [ ${#SLUGS[@]} -gt 0 ] && FAZER_IMPORTADOR=1

imagem_existe() { gc artifacts docker images describe "$1" --format='value(image_summary.digest)' >/dev/null 2>&1; }
IMG_API="$AR/api:pub-$TREE_API"; IMG_WEB="$AR/web:pub-$TREE_WEB"; IMG_IMP="$AR/course-import:pub-$HEAD_SHA"
B_API=0; B_WEB=0; B_IMP=0
[ $FAZER_API = 1 ] && [ -z "${A_PREV[$API_SVC]}" ] && ! imagem_existe "$IMG_API" && B_API=1
[ $FAZER_WEB = 1 ] && [ -z "${A_PREV[$WEB_SVC]}" ] && ! imagem_existe "$IMG_WEB" && B_WEB=1
[ $FAZER_IMPORTADOR = 1 ] && ! imagem_existe "$IMG_IMP" && B_IMP=1
if [ $SO_CORS = 1 ]; then
  { [ $TITULOS = 0 ] && [ ${#SLUGS[@]} -eq 0 ] && [ $PROMOVER = 0 ]; } || pare "--so-cors não combina com --titulos, --conteudo ou --promover"
  FAZER_API=0; FAZER_WEB=0; B_API=0; B_WEB=0; B_IMP=0
fi
MIN_EST=$(( B_API*MIN_API + B_WEB*MIN_WEB + B_IMP*MIN_IMPORTADOR ))

# ------------------------------------------------------ 3. plano
acao() { if [ "$1" = 1 ]; then echo "$2"; else echo "sem mudança"; fi; }
say "== Plano  (HEAD $SHORT em $RAMO)"
say "API  no ar: ${A_REV[$API_SVC]} @ ${A_COMMIT[$API_SVC]:0:8} -> $(acao $FAZER_API "prévia ${TAGS[$API_SVC]}")"
say "Web  no ar: ${A_REV[$WEB_SVC]} @ ${A_COMMIT[$WEB_SVC]:0:8} -> $(acao $FAZER_WEB "prévia ${TAGS[$WEB_SVC]}")"
if [ $CORS_OK = 1 ]; then
  say "CORS: a API no ar já aceita as prévias do web"
elif [ $LIBERAR_CORS = 1 ]; then
  say "CORS: incluir $CORS_PREVIA no ALLOWED_ORIGINS da API (mesma imagem, nova revisão a 100%)"
elif [ $FAZER_WEB = 1 ]; then
  say "CORS: a API no ar NÃO aceita as prévias; a prévia do web abre sem dados. Use --liberar-cors-previa (uma vez)"
fi
say "Build: api=$B_API web=$B_WEB importador=$B_IMP (~$MIN_EST min em E2_STANDARD_2)"
[ -n "$MANIF_MUDARAM" ] && say "Manifestos alterados desde a API no ar: $MANIF_MUDARAM(carga só com --conteudo)"
[ ${#SLUGS[@]} -gt 0 ] && say "Conteúdo ($([ $PRIMEIRA_CARGA = 1 ] && echo "primeira carga/-sync" || echo -sync)): ${SLUGS[*]}"
[ $TITULOS = 1 ] && say "Títulos: atualizar a partir dos manifestos"
say "Promover a 100%: $([ $PROMOVER = 1 ] && echo sim || echo 'não (só prévia)')"

# ------------------------------------------------------ banco (túnel IAP)
abrir_banco() {
  [ -n "$TUNNEL_PID" ] && return
  command -v psql >/dev/null || pare "falta psql (cliente PostgreSQL 16)"
  gc compute start-iap-tunnel "$DB_VM" 5432 --local-host-port="localhost:$TUNNEL_PORT" \
    --zone="$ZONE" >"$TMP/tunel.log" 2>&1 &
  TUNNEL_PID=$!
  python3 - "$TUNNEL_PORT" <<'PY' || pare "túnel IAP não abriu (veja se a porta está livre)"
import socket, sys, time
for _ in range(40):
    try: socket.create_connection(("127.0.0.1", int(sys.argv[1])), 1).close(); sys.exit(0)
    except OSError: time.sleep(1)
sys.exit(1)
PY
  DATABASE_URL=$(gc secrets versions access latest --secret=DATABASE_URL |
    python3 -c 'import re,sys; print(re.sub(r"@[^/@?]+", "@localhost:"+sys.argv[1], sys.stdin.read().strip(), count=1))' "$TUNNEL_PORT")
  export DATABASE_URL
}
sql() { psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -At "$@"; }

# Migração nova só passa se o banco já estiver nela (aplicada à parte, com backup e GO).
conferir_migracao() {
  [ -n "$MIG_CONFERIR" ] || return 0
  abrir_banco
  local v; v=$(sql -c "SELECT version||'|'||dirty FROM schema_migrations") || pare "não consegui ler schema_migrations"
  case "${v#*|}" in f|false) ;; *) pare "schema_migrations está dirty ($v); corrija antes de publicar" ;; esac
  case "${v%%|*}" in ''|*[!0-9]*) pare "versão de schema ilegível: $v" ;; esac
  [ "${v%%|*}" -ge "$MIG_CONFERIR" ] || pare "o banco está na versão ${v%%|*}, abaixo da migração $MIG_CONFERIR. Aplique a migração (com backup e GO) antes de publicar."
  say "Migração: o banco já está na versão ${v%%|*} (exigida: $MIG_CONFERIR)"
}
conferir_migracao

titulos_sql() {  # gera $TMP/titulos.tsv (slug, título novo, descrição nova) e o SQL de leitura
  python3 - content/*-v3.json >"$TMP/titulos.tsv" <<'PY'
import json, sys
for f in sys.argv[1:]:
    c = json.load(open(f, encoding="utf-8"))["course"]
    desc = " ".join((c.get("description") or "").split())
    print(f"{c['slug']}\t{c['title']}\t{desc}")
PY
}
lit() { printf "'%s'" "${1//\'/\'\'}"; }

mostrar_titulos() {  # antes -> depois, só os que mudam
  local slug novo atual n=0
  while IFS=$'\t' read -r slug novo _desc; do
    atual=$(sql -c "SELECT title FROM courses WHERE slug=$(lit "$slug")")
    if [ -z "$atual" ]; then say "  $slug: curso não existe no banco (ignorado)"; continue; fi
    [ "$atual" = "$novo" ] && continue
    say "  $slug: \"$atual\" -> \"$novo\" (a descrição do curso também passa a ser a do manifesto)"; n=$((n+1))
  done <"$TMP/titulos.tsv"
  TITULOS_A_MUDAR=$n
}

NOVOS=()
checar_sync_anterior() {
  local s k existe
  for s in "${SLUGS[@]}"; do
    existe=$(sql -c "SELECT count(*) FROM courses WHERE slug=$(lit "$s")")
    if [ "${existe:-0}" = 0 ]; then
      [ $PRIMEIRA_CARGA = 1 ] || pare "$s não existe no banco. O -sync só atualiza curso existente: ensaie numa cópia do backup e use --primeira-carga"
      say "  $s: curso novo, primeira carga sem -sync (ensaiada, confirmada por flag)"
      NOVOS+=("$s"); continue
    fi
    k=$(sql -c "SELECT count(*) FROM questions q JOIN subjects su ON su.id=q.subject_id JOIN courses c ON c.id=su.course_id WHERE c.slug=$(lit "$s") AND q.external_key IS NOT NULL")
    if [ "${k:-0}" = 0 ]; then
      [ $PRIMEIRO_SYNC = 1 ] || pare "$s nunca teve -sync. Ensaie numa cópia do backup e rode de novo com --primeiro-sync-ensaiado"
      say "  $s: primeiro -sync (ensaiado, confirmado por flag)"
    else
      say "  $s: já sincronizado antes ($k questões com chave)"
    fi
  done
}

if [ $TITULOS = 1 ] || [ ${#SLUGS[@]} -gt 0 ]; then
  say "== Banco (somente leitura nesta etapa)"
  abrir_banco
  [ ${#SLUGS[@]} -gt 0 ] && checar_sync_anterior
  if [ $TITULOS = 1 ]; then titulos_sql; mostrar_titulos; say "  títulos a mudar: $TITULOS_A_MUDAR"; fi
fi

if [ $PLANO = 1 ]; then say "== --dry-run: nada foi criado nem alterado."; exit 0; fi

# ------------------------------------------------------ 4. custo e build
custo_build() {
  local ini_mes ini_dia
  ini_mes=$(date -u +%Y-%m-01T00:00:00Z); ini_dia=$(date -u +%Y-%m-%dT00:00:00Z)
  gc builds list --filter="create_time>=\"$ini_mes\"" --limit=1000 --format=json >"$TMP/builds.json" ||
    pare "não consegui ler o uso do Cloud Build para estimar o custo"
  python3 - "$TMP/builds.json" "$ini_dia" "$MIN_EST" "$LIMITE_MIN_DIA" "$LIMITE_MIN_MES" <<'PY'
import json, math, sys
from datetime import datetime
b = json.load(open(sys.argv[1])); dia = sys.argv[2]; est = int(sys.argv[3])
lim_d, lim_m = int(sys.argv[4]), int(sys.argv[5])
import re
p = lambda s: datetime.fromisoformat(re.sub(r"\.\d+", "", s).replace("Z", "+00:00"))
mes = hoje = 0
for x in b:
    if x.get("options", {}).get("machineType", "") not in ("", "E2_STANDARD_2", "UNSPECIFIED"): continue
    if not x.get("startTime") or not x.get("finishTime"): continue
    m = math.ceil((p(x["finishTime"]) - p(x["startTime"])).total_seconds() / 60)
    mes += m
    if x.get("createTime", "") >= dia: hoje += m
ok = hoje + est <= lim_d and mes + est <= lim_m
print(f"Cloud Build E2_STANDARD_2: hoje {hoje}/{lim_d} min, mês {mes}/{lim_m} min, este build ~{est} min")
print(f"Custo estimado do build: US$ {'0,00 (dentro da franquia)' if ok else 'acima de 0 (fora da franquia)'}")
sys.exit(0 if ok else 3)
PY
}

firebase_cfg() {
  FB_KEY=${APROVA_FIREBASE_API_KEY:-}; FB_APP=${APROVA_FIREBASE_APP_ID:-}
  [ -n "$FB_KEY" ] && [ -n "$FB_APP" ] && return
  # Config pública do app web, lida da API do Firebase com o login do gcloud.
  local tok; tok=$(gcloud auth print-access-token)
  curl -fsS -H "Authorization: Bearer $tok" -H "x-goog-user-project: $PROJECT" \
    "https://firebase.googleapis.com/v1beta1/projects/$PROJECT/webApps" >"$TMP/apps.json" ||
    pare "não li o app web do Firebase; exporte APROVA_FIREBASE_API_KEY e APROVA_FIREBASE_APP_ID"
  FB_APP=$(python3 -c 'import json,sys; a=[x for x in json.load(open(sys.argv[1])).get("apps",[]) if x.get("state","ACTIVE")=="ACTIVE"]; print(a[0]["appId"] if len(a)==1 else "")' "$TMP/apps.json")
  [ -n "$FB_APP" ] || pare "achei zero ou vários apps web no Firebase; exporte APROVA_FIREBASE_APP_ID"
  FB_KEY=$(curl -fsS -H "Authorization: Bearer $tok" -H "x-goog-user-project: $PROJECT" \
    "https://firebase.googleapis.com/v1beta1/projects/$PROJECT/webApps/$FB_APP/config" |
    python3 -c 'import json,sys; print(json.load(sys.stdin).get("apiKey",""))')
  [ -n "$FB_KEY" ] || pare "não li a chave pública do Firebase; exporte APROVA_FIREBASE_API_KEY"
}

if [ $MIN_EST -gt 0 ]; then
  say "== Build"
  custo_build || pare "o build sairia da franquia gratuita; nada foi construído"
  FB_KEY=""; FB_APP=""
  [ $B_WEB = 1 ] && firebase_cfg
  git archive --format=tar.gz -o "$TMP/fonte.tar.gz" "$HEAD_SHA" -- \
    apps/api apps/web 'content/*-v3.json' cloudbuild-publicar.yaml
  STAGING="$BUCKET/publicar/fonte"
  gc builds submit "$TMP/fonte.tar.gz" --config=cloudbuild-publicar.yaml \
    --gcs-source-staging-dir="$STAGING" --suppress-logs \
    --substitutions="_REVISION=$HEAD_SHA,_API_TREE=$TREE_API,_WEB_TREE=$TREE_WEB,_BUILD_API=$B_API,_BUILD_WEB=$B_WEB,_BUILD_IMPORTER=$B_IMP,_AR=$AR,_API_BASE_URL=$API_BASE_URL,_FIREBASE_API_KEY=$FB_KEY,_FIREBASE_APP_ID=$FB_APP" \
    >"$TMP/build.log" 2>&1 || { tail -20 "$TMP/build.log" >&2; pare "build falhou (log completo no Cloud Build)"; }
  gc storage rm "$STAGING/**" >/dev/null 2>&1 || true   # não deixa fonte guardada no bucket
  say "  build ok"
fi

# ------------------------------------------------------ 5a. CORS das prévias
url_tag() {
  gc run services describe "$1" --region="$REGION" --format=json |
    python3 -c 'import json,sys; t=[x for x in json.load(sys.stdin)["status"]["traffic"] if x.get("tag")==sys.argv[1]]; print(t[0]["revisionName"], t[0].get("url","")) if t else print("")' "$2"
}
http() { curl -s -o /dev/null -w '%{http_code}' --max-time 30 "$1" || true; }
espera() {  # $1 url, $2 código esperado (3 tentativas, cobre o cold start)
  local c
  for _ in 1 2 3; do c=$(http "$1"); [ "$c" = "$2" ] && { echo "$c"; return 0; }; sleep 5; done
  echo "$c"; return 1
}

CORS_REV=""
if [ $LIBERAR_CORS = 1 ] && [ $CORS_OK = 0 ]; then
  say "== CORS da API"
  novas="$ORIGENS_API"; [ -n "$novas" ] && novas="$novas,"; novas="$novas$CORS_PREVIA"
  # Mesma imagem que está no ar; muda só ALLOWED_ORIGINS. Delimitador ^|^ por causa das vírgulas.
  # Tag fixa e sem hexadecimal: uma tag como cors-<sha> seria lida como o commit da API no ar.
  gc run services update "$API_SVC" --region="$REGION" --image="${A_IMG[$API_SVC]}" --no-traffic \
    --tag=cors-previa --update-env-vars="^|^ALLOWED_ORIGINS=$novas|RELEASE_COMMIT=${A_COMMIT[$API_SVC]}" \
    >"$TMP/cors.log" 2>&1 || { tail -20 "$TMP/cors.log" >&2; pare "não criei a revisão de CORS da API (tráfego não mudou)"; }
  read -r CORS_REV CORS_URL <<<"$(url_tag "$API_SVC" cors-previa)"
  c=$(espera "$CORS_URL/health" 200) || pare "revisão de CORS $CORS_REV sem /health 200 ($c); tráfego não mudou"
  gc run services update-traffic "$API_SVC" --region="$REGION" --to-revisions="$CORS_REV=100" \
    >"$TMP/cors-traffic.log" 2>&1 || { tail -5 "$TMP/cors-traffic.log" >&2; pare "não pus a revisão de CORS a 100%"; }
  CORS_OK=1
  say "  $API_SVC: $CORS_REV a 100% (antes ${A_REV[$API_SVC]}), aceita $CORS_PREVIA"
fi

# ------------------------------------------------------ 5. prévia sem tráfego
implantar() {  # $1 svc, $2 imagem
  local svc=$1 img=$2
  local tag=${TAGS[$svc]}
  if [ -n "${A_PREV[$svc]}" ]; then say "  $svc: prévia $tag já existe (${A_PREV[$svc]}), reaproveitada"; return; fi
  gc run services update "$svc" --region="$REGION" --image="$img" --no-traffic --tag="$tag" \
    --update-env-vars="RELEASE_COMMIT=$HEAD_SHA" >"$TMP/deploy-$svc.log" 2>&1 ||
    { tail -20 "$TMP/deploy-$svc.log" >&2; pare "deploy de $svc falhou (tráfego não mudou)"; }
  read -r "A_PREV[$svc]" "A_URL[$svc]" <<<"$(url_tag "$svc" "$tag")"
  say "  $svc: ${A_PREV[$svc]} sem tráfego"
}
CHECAGENS=(); FALHOU=0
checar() {  # $1 rótulo, $2 url, $3 esperado
  local c; if c=$(espera "$2" "$3"); then CHECAGENS+=("ok   $1 -> $c"); else CHECAGENS+=("FALHA $1 -> $c (esperado $3)"); FALHOU=1; fi
}
if [ $FAZER_API = 1 ] || [ $FAZER_WEB = 1 ]; then
  say "== Prévia (0% de tráfego)"
  if [ $FAZER_API = 1 ]; then
    implantar "$API_SVC" "$IMG_API"
    checar "API /health" "${A_URL[$API_SVC]}/health" 200
    checar "API /api/me" "${A_URL[$API_SVC]}/api/me" 401
  fi
  if [ $FAZER_WEB = 1 ]; then
    implantar "$WEB_SVC" "$IMG_WEB"
    checar "Web /" "${A_URL[$WEB_SVC]}/" 200
    checar "Web /login" "${A_URL[$WEB_SVC]}/login" 200
    origem=${A_URL[$WEB_SVC]%/}
    cab=$(curl -s -o /dev/null -D - --max-time 30 -H "Origin: $origem" "$API_BASE_URL/health" || true)
    if grep -qi "^access-control-allow-origin: *$origem" <<<"$cab"; then
      CHECAGENS+=("ok   API no ar aceita a prévia do web (CORS)")
    else
      CHECAGENS+=("FALHA API no ar não aceita a prévia do web (CORS): a prévia abre sem dados; rode com --liberar-cors-previa")
      FALHOU=1
    fi
  fi
  printf '  %s\n' "${CHECAGENS[@]}"
  [ $FALHOU = 0 ] || pare "checagem falhou; nada foi promovido e o banco não foi tocado"
fi

# ------------------------------------------------------ 6. banco: backup, títulos, conteúdo
BACKUP=""
fazer_backup() {
  command -v pg_dump >/dev/null || pare "falta pg_dump (PostgreSQL 16)"
  local quando dest arq
  quando=$(date -u +%Y-%m-%d); arq="$TMP/antes.dump"
  dest="$BUCKET/publicar/$quando/$SHORT/antes-$(date -u +%H%M%S).dump"
  pg_dump -Fc --no-owner "$DATABASE_URL" -f "$arq" || pare "pg_dump falhou; nada foi alterado no banco"
  pg_restore -l "$arq" >/dev/null || pare "backup ilegível; nada foi alterado no banco"
  sha256sum "$arq" | awk '{print $1}' >"$arq.sha256"
  if ! gc storage cp "$arq" "$dest" >/dev/null || ! gc storage cp "$arq.sha256" "$dest.sha256" >/dev/null; then
    pare "não consegui enviar o backup ao bucket; nada foi alterado no banco"
  fi
  BACKUP="$dest ($(wc -c <"$arq") bytes, sha256 $(cut -c1-12 "$arq.sha256")…)"
  say "  backup: $BACKUP"
}

aplicar_titulos() {
  local slug novo desc
  {
    echo "BEGIN;"
    # Só cursos cujo título muda: título e descrição vêm juntos do manifesto
    # (ex.: ACS virou "Preparação ACS", de várias bancas). Questões não mudam.
    while IFS=$'\t' read -r slug novo desc; do
      if [ -n "$desc" ]; then
        echo "UPDATE courses SET title=$(lit "$novo"), description=$(lit "$desc"), updated_at=now() WHERE slug=$(lit "$slug") AND title IS DISTINCT FROM $(lit "$novo");"
      else
        echo "UPDATE courses SET title=$(lit "$novo"), updated_at=now() WHERE slug=$(lit "$slug") AND title IS DISTINCT FROM $(lit "$novo");"
      fi
    done <"$TMP/titulos.tsv"
    echo "COMMIT;"
  } >"$TMP/titulos.sql"
  sql -q -f "$TMP/titulos.sql" >/dev/null || pare "UPDATE de títulos falhou (transação desfeita)"
  say "  títulos aplicados; conferindo:"
  mostrar_titulos
  [ "$TITULOS_A_MUDAR" = 0 ] || pare "ainda há título diferente do manifesto"
  say "  todos iguais aos manifestos"
}

# Roda o Job com os argumentos dados e grava a linha de resumo em $TMP/resumo.
rodar_job() {
  local args=$1 padrao=${2:-^Sync (complete|dry-run)} exe
  exe=$(gc run jobs execute "$JOB" --region="$REGION" --args="$args" --wait \
    --format='value(metadata.name)' 2>"$TMP/job.err") ||
    { tail -5 "$TMP/job.err" >&2; pare "execução do Job $JOB falhou"; }
  : >"$TMP/resumo"
  for _ in 1 2 3 4 5 6 7 8; do   # os logs chegam com alguns segundos de atraso
    gc logging read "resource.type=\"cloud_run_job\" AND resource.labels.job_name=\"$JOB\" AND labels.\"run.googleapis.com/execution_name\"=\"$exe\"" \
      --freshness=1h --limit=200 --format='value(textPayload)' | grep -E "$padrao" >"$TMP/resumo" || true
    [ -s "$TMP/resumo" ] && break; sleep 5
  done
  [ -s "$TMP/resumo" ] || pare "não achei o resumo da execução $exe nos logs"
  say "    $exe: $(cut -c1-400 "$TMP/resumo")"
}
num() { grep -oE "[0-9]+ $1" "$TMP/resumo" | head -1 | grep -oE '^[0-9]+' || echo 0; }

sincronizar() {
  local s f
  gc run jobs update "$JOB" --region="$REGION" --image="$IMG_IMP" --command=/content-import --task-timeout=30m \
    >"$TMP/job-update.log" 2>&1 || { tail -5 "$TMP/job-update.log" >&2; pare "não atualizei a imagem do Job $JOB"; }
  for s in "${SLUGS[@]}"; do
    f="/content/$s-v3.json"
    case " ${NOVOS[*]} " in
      *" $s "*)
        say "  $s: primeira carga (sem -sync)"
        rodar_job "-file,$f" '^Import complete'
        say "  $s: conferindo com -sync -dry-run (nada pode mudar)"
        rodar_job "-file,$f,-sync,-dry-run"
        for k in 'created,' 'created;' 'adopted' 'archived' 'reactivated' 'answer key change' 'saved answer' 'topic\(s\) created'; do
          [ "$(num "$k")" = 0 ] || pare "$s: após a primeira carga, o -sync ainda mudaria '$k' ($(num "$k")). Veja os logs."
        done
        SYNC_OK+=("$s"); continue ;;
    esac
    say "  $s: ensaio (-dry-run)"
    rodar_job "-file,$f,-sync,-dry-run"
    if [ "$(num archived)" != "$ARQ_OK" ] || [ "$(num 'answer key change')" != "$TROCAS_OK" ]; then
      pare "$s: ensaio mostrou arquivadas=$(num archived) (aceitas: $ARQ_OK) e trocas de gabarito=$(num 'answer key change') (aceitas: $TROCAS_OK). Nada gravado."
    fi
    say "  $s: gravando (-sync)"
    rodar_job "-file,$f,-sync"
    say "  $s: conferindo idempotência (-dry-run de novo)"
    rodar_job "-file,$f,-sync,-dry-run"
    for k in 'created,' 'created;' 'adopted' 'archived' 'reactivated' 'answer key change' 'saved answer' 'topic\(s\) created'; do
      [ "$(num "$k")" = 0 ] || pare "$s: segunda passada ainda mudaria '$k' ($(num "$k")). Veja os logs antes de seguir."
    done
    SYNC_OK+=("$s")
  done
}

SYNC_OK=()
if [ $TITULOS = 1 ] || [ ${#SLUGS[@]} -gt 0 ]; then
  say "== Banco"
  NEED_WRITE=0
  [ ${#SLUGS[@]} -gt 0 ] && NEED_WRITE=1
  [ $TITULOS = 1 ] && [ "${TITULOS_A_MUDAR:-0}" != 0 ] && NEED_WRITE=1
  if [ $NEED_WRITE = 1 ]; then fazer_backup; fi
  [ $TITULOS = 1 ] && [ "${TITULOS_A_MUDAR:-0}" != 0 ] && aplicar_titulos
  [ ${#SLUGS[@]} -gt 0 ] && sincronizar
fi

# ------------------------------------------------------ 7. promoção
PROMOVIDO=()
promover() {  # por nome de revisão, nunca --to-latest
  local svc=$1
  gc run services update-traffic "$svc" --region="$REGION" --to-revisions="${A_PREV[$svc]}=100" \
    >"$TMP/traffic-$svc.log" 2>&1 || { tail -5 "$TMP/traffic-$svc.log" >&2; pare "promoção de $svc falhou"; }
  PROMOVIDO+=("$svc")
}
if [ $PROMOVER = 1 ]; then
  [ $FAZER_API = 1 ] && promover "$API_SVC"   # API primeiro: o web novo pode depender dela
  [ $FAZER_WEB = 1 ] && promover "$WEB_SVC"
fi

# ------------------------------------------------------ 8. resumo
say "== Resumo"
for svc in "$API_SVC" "$WEB_SVC"; do
  novo=""
  if { [ "$svc" = "$API_SVC" ] && [ $FAZER_API = 1 ]; } || { [ "$svc" = "$WEB_SVC" ] && [ $FAZER_WEB = 1 ]; }; then novo=${A_PREV[$svc]:-}; fi
  if [ -z "$novo" ]; then say "$svc: sem mudança (${A_REV[$svc]})"; continue; fi
  estado_t="prévia 0%: ${A_URL[$svc]}"
  [[ " ${PROMOVIDO[*]} " == *" $svc "* ]] && estado_t="100%"
  say "$svc: antiga ${A_REV[$svc]} | nova $novo ($estado_t)"
done
[ ${#CHECAGENS[@]} -gt 0 ] && say "Checagens: $( [ $FALHOU = 0 ] && echo todas ok || echo FALHA )"
[ -n "$BACKUP" ] && say "Backup: $BACKUP"
[ ${#SYNC_OK[@]} -gt 0 ] && say "Conteúdo sincronizado: ${SYNC_OK[*]}"
say "Custo: build US$ 0 (franquia); +~US$ 0,02/mês por imagem nova guardada no Artifact Registry"
PROMOVIVEIS=()
[ $FAZER_API = 1 ] && PROMOVIVEIS+=("$API_SVC")
[ $FAZER_WEB = 1 ] && PROMOVIVEIS+=("$WEB_SVC")
[ ${#PROMOVIVEIS[@]} -gt 0 ] && say "Rollback (código):"
for svc in "${PROMOVIVEIS[@]}"; do
    say "  gcloud run services update-traffic $svc --region=$REGION --project=$PROJECT --to-revisions=${A_REV[$svc]}=100"
done
[ -n "$CORS_REV" ] && say "  CORS: gcloud run services update-traffic $API_SVC --region=$REGION --project=$PROJECT --to-revisions=${A_REV[$API_SVC]}=100"
[ -n "$BACKUP" ] && say "Rollback (banco): restaurar o dump acima com pg_restore, só se necessário e com GO"
if [ $PROMOVER = 0 ] && [ ${#PROMOVIDO[@]} -eq 0 ] && { [ $FAZER_API = 1 ] || [ $FAZER_WEB = 1 ]; }; then
  say "Para promover estas prévias: scripts/publicar.sh --promover"
fi
