#!/usr/bin/env bash
# shellcheck disable=SC2015  # ok/erro nunca falham: 'A && ok || erro' é intencional
# Testa scripts/publicar.sh sem Google Cloud: gcloud, curl, psql e pg_dump são
# falsos e cada chamada fica registrada. Rode: bash scripts/test_publicar.sh
set -Eeu
ORIG=$(cd "$(dirname "$0")/.." && pwd)
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
FAIL=0
ok()   { printf 'ok   %s\n' "$1"; }
erro() { printf 'FALHA %s\n' "$1"; FAIL=1; }

# ---- repositório de brinquedo com origin
mkdir -p "$W/repo/apps/api/db/migrations" "$W/repo/apps/web" "$W/repo/content" "$W/repo/scripts"
cd "$W/repo"
git init -q -b fix/harrison-frontend-polish-2026-11-14
git config user.email t@t; git config user.name t
cp "$ORIG/scripts/publicar.sh" scripts/; cp "$ORIG/cloudbuild-publicar.yaml" .
echo a >apps/api/main.go; echo a >apps/web/page.tsx; echo 1 >apps/api/db/migrations/000037_x.up.sql
printf '{"schema_version":3,"course":{"slug":"curso-a","title":"Curso A focado no cargo"},"subjects":[]}' >content/curso-a-v3.json
printf '{"schema_version":3,"course":{"slug":"curso-b","title":"Curso B"},"subjects":[]}' >content/curso-b-v3.json
git add -A; git commit -qm base
PROD=$(git rev-parse HEAD)
echo b >apps/web/page.tsx; git commit -qam web
git clone -q --bare . "$W/origin.git"; git remote add origin "$W/origin.git"; git fetch -q origin

# ---- comandos falsos
mkdir -p "$W/bin" "$W/st"
export LOG="$W/st/calls.log" ST="$W/st" PROD
cat >"$W/bin/gcloud" <<'EOF'
#!/usr/bin/env bash
echo "gcloud $*" >>"$LOG"
a="$*"
svc=$(echo "$a" | grep -oE 'aprova-(api|web)' | head -1)
case "$a" in
  *"run services describe"*)
    extra=""
    [ -f "$ST/deployed-$svc" ] && extra=",{\"revisionName\":\"$svc-00999-new\",\"percent\":0,\"tag\":\"$(cat "$ST/deployed-$svc")\",\"url\":\"https://tag---$svc.run.app\"}"
    echo "{\"status\":{\"traffic\":[{\"revisionName\":\"$svc-00100-old\",\"percent\":100,\"tag\":\"acs-${PROD:0:8}\"}$extra]}}" ;;
  *"run revisions describe"*)
    echo "{\"spec\":{\"containers\":[{\"image\":\"us-central1-docker.pkg.dev/aprova-33/aprova/x:acs-${PROD:0:8}\",\"env\":[{\"name\":\"RELEASE_COMMIT\",\"value\":\"25a3b2fa\"}]}]}}" ;;
  *"run services update-traffic"*) ;;
  *"run services update"*) echo "$a" | grep -oE 'pub-[0-9a-f]{8}' | head -1 >"$ST/deployed-$svc" ;;
  *"artifacts docker images describe"*) exit 1 ;;
  *"builds list"*) echo '[]' ;;
  *"builds submit"*) ;;
  *"storage"*) ;;
  *"auth print-access-token"*) echo tok ;;
  *"secrets versions access"*) echo 'postgres://u:p@10.0.0.2:5432/aprova?sslmode=disable' ;;
  *"start-iap-tunnel"*)
    port=$(echo "$a" | grep -oE 'localhost:[0-9]+' | cut -d: -f2)
    exec python3 -c 'import socket,sys,time;s=socket.socket();s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1);s.bind(("127.0.0.1",int(sys.argv[1])));s.listen();time.sleep(120)' "$port" ;;
  *"run jobs update"*) ;;
  *"run jobs execute"*) n=$(( $(cat "$ST/exec" 2>/dev/null || echo 0) + 1 )); echo $n >"$ST/exec"; echo "exe-$n" ;;
  *"logging read"*)
    arch=${ARCHIVED:-0}
    echo "Sync dry-run (rolled back) (run x): 1 subject(s); lessons 0 updated, 0 created; questions 0 created, 5 updated, 0 adopted (no key yet), $arch archived, 0 reactivated, 0 challenge-only kept; 0 with alternatives reordered, 0 saved answer(s) remapped; 0 answer key change(s); 0 topic(s) created" ;;
  *) echo "gcloud falso: chamada inesperada: $a" >&2; exit 9 ;;
esac
EOF
cat >"$W/bin/curl" <<'EOF'
#!/usr/bin/env bash
echo "curl $*" >>"$LOG"
url="${*: -1}"
case "$url" in
  *webApps/*/config) echo '{"apiKey":"AIzaFAKEFAKEFAKEFAKEFAKEFAKE"}' ;;
  *webApps) echo '{"apps":[{"appId":"1:1:web:abc","state":"ACTIVE"}]}' ;;
  */api/me) printf 401 ;;
  *) printf 200 ;;
esac
EOF
cat >"$W/bin/psql" <<'EOF'
#!/usr/bin/env bash
echo "psql $*" >>"$LOG"
case "$*" in
  *" -f "*) touch "$ST/titulos-aplicados" ;;
  *"count(*)"*) echo "${SYNCED:-0}" ;;
  *"SELECT title"*"curso-a"*) if [ -f "$ST/titulos-aplicados" ]; then echo "Curso A focado no cargo"; else echo "Curso A Trindade/PE 2026"; fi ;;
  *"SELECT title"*"curso-b"*) echo "Curso B" ;;
esac
EOF
cat >"$W/bin/pg_dump" <<'EOF'
#!/usr/bin/env bash
echo "pg_dump" >>"$LOG"; while [ $# -gt 0 ]; do [ "$1" = -f ] && echo dump >"$2"; shift; done
EOF
printf '#!/usr/bin/env bash\nexit 0\n' >"$W/bin/pg_restore"
chmod +x "$W/bin/"*
export PATH="$W/bin:$PATH" TUNNEL_PORT=25432
P="$W/repo/scripts/publicar.sh"
reset() { : >"$LOG"; rm -f "$ST"/deployed-* "$ST/exec" "$ST/titulos-aplicados"; }

# 1. plano: só o web mudou, nada é escrito
reset
out=$("$P" --dry-run 2>&1) || true
echo "$out" | grep -q 'Web .*nova revisão pub-' && echo "$out" | grep -q 'API .*sem mudança' && ok "plano detecta só o web" || erro "plano: $out"
grep -qE 'builds submit|services update|update-traffic|jobs (update|execute)' "$LOG" && erro "plano escreveu algo" || ok "plano não escreve nada"

# 2. migração nova: para
reset
git -C "$W/repo" checkout -q -b mig; echo 2 >"$W/repo/apps/api/db/migrations/000038_y.up.sql"
git -C "$W/repo" add -A; git -C "$W/repo" commit -qm mig; git -C "$W/repo" push -q origin mig
out=$("$P" --dry-run --ramo mig 2>&1) && erro "migração não parou" || { echo "$out" | grep -q 'migração nova' && ok "migração nova para o script" || erro "migração: $out"; }
git -C "$W/repo" checkout -q fix/harrison-frontend-polish-2026-11-14

# 3. publicação sem --promover: build, prévia, checagens, sem tráfego
reset
out=$("$P" 2>&1) || erro "publicação falhou: $out"
grep -q 'builds submit.*_BUILD_API=0,_BUILD_WEB=1,_BUILD_IMPORTER=0' "$LOG" && ok "build só do web" || erro "build: $(grep builds "$LOG")"
grep -q 'machineType\|E2_STANDARD_2' "$W/repo/cloudbuild-publicar.yaml" && ok "config em E2_STANDARD_2" || erro "máquina"
grep -q 'run services update aprova-web.*--no-traffic --tag=pub-' "$LOG" && grep -q 'RELEASE_COMMIT=' "$LOG" && ok "deploy sem tráfego com tag e RELEASE_COMMIT" || erro "deploy"
grep -q 'update-traffic' "$LOG" && erro "promoveu sem --promover" || ok "sem --promover não mexe no tráfego"
echo "$out" | grep -q 'ok   Web /login -> 200' && ok "checagens do web" || erro "checagens: $out"
echo "$out" | grep -q 'to-revisions=aprova-web-00100-old=100' && ok "rollback impresso" || erro "rollback: $out"

# 4. --promover reaproveita a prévia e promove por nome
: >"$LOG"; rm -f "$ST/exec"
out=$("$P" --promover 2>&1) || erro "promoção falhou: $out"
grep -q 'builds submit' "$LOG" && erro "rebuild desnecessário" || ok "promoção sem rebuild"
grep -q 'update-traffic aprova-web.*--to-revisions=aprova-web-00999-new=100' "$LOG" && ok "promove por nome de revisão" || erro "promoção: $(grep traffic "$LOG")"
grep -q 'to-latest' "$LOG" && erro "usou --to-latest" || ok "nunca --to-latest"

# 5. --conteudo em curso nunca sincronizado: recusa
reset
out=$(SYNCED=0 "$P" --dry-run --conteudo curso-a 2>&1) && erro "aceitou curso sem -sync" || { echo "$out" | grep -q 'nunca teve -sync' && ok "recusa curso nunca sincronizado" || erro "conteudo: $out"; }
out=$(SYNCED=0 "$P" --dry-run --conteudo curso-a --primeiro-sync-ensaiado 2>&1) && ok "aceita com --primeiro-sync-ensaiado" || erro "flag: $out"

# 6. --conteudo real: backup, ensaio, gravação, idempotência
reset
out=$(SYNCED=40 "$P" --conteudo curso-a 2>&1) || erro "sync falhou: $out"
[ "$(grep -c 'jobs execute' "$LOG")" = 3 ] && ok "três execuções: ensaio, gravação, conferência" || erro "execuções: $(grep -c 'jobs execute' "$LOG")"
grep -q 'jobs execute.*-sync,-dry-run' "$LOG" && grep -q 'pg_dump' "$LOG" && ok "backup antes do -sync" || erro "backup/sync"
grep -n 'pg_dump\|jobs execute' "$LOG" | head -1 | grep -q pg_dump && ok "backup vem primeiro" || erro "ordem"

# 7. ensaio com arquivadas > 0: para antes de gravar
reset
out=$(SYNCED=40 ARCHIVED=2 "$P" --conteudo curso-a 2>&1) && erro "não parou com arquivadas" || { [ "$(grep -c 'jobs execute' "$LOG")" = 1 ] && ok "arquivadas > 0 param antes de gravar" || erro "arquivadas: $out"; }

# 8. --titulos: mostra antes/depois, aplica só o que difere
reset
out=$("$P" --dry-run --titulos 2>&1) || erro "titulos plano: $out"
echo "$out" | grep -q 'curso-a: "Curso A Trindade/PE 2026" -> "Curso A focado no cargo"' && ! echo "$out" | grep -q 'curso-b:' && ok "títulos: antes/depois só dos diferentes" || erro "titulos: $out"
reset
out=$("$P" --titulos 2>&1) || erro "titulos real: $out"
grep -q 'pg_dump' "$LOG" && grep -q 'psql.* -f ' "$LOG" && echo "$out" | grep -q 'todos iguais aos manifestos' && ok "títulos com backup e conferência" || erro "titulos real: $out"
grep -q 'jobs execute' "$LOG" && erro "títulos mexeram em questões" || ok "títulos não rodam o importador"

exit $FAIL
