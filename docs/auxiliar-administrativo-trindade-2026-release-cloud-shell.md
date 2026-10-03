# Auxiliar Administrativo — handoff de release no Cloud Shell

Atualizado: 2026-10-01.  
Branch: `content/auxiliar-administrativo-trindade-2026`.  
Curso: `auxiliar-administrativo-trindade-pe-2026`.  
Módulo: `auxiliar-administrativo`.


> **RECONCILIAÇÃO DE MIGRATIONS (01/10/2026):** produção foi confirmada em `27|false`. A versão `000027` corresponde a `student_payment_status_test` (constraint de `users.payment_status` aceitando `pending/partial/paid/test`) e foi incorporada à branch. O Auxiliar Administrativo foi renumerado para `000028_auxiliar_administrativo_module`. Antes de qualquer escrita, exigir `27|false`, módulo `auxiliar-administrativo` ausente e curso `auxiliar-administrativo-trindade-pe-2026` ausente. Nunca usar `force`.

## Gate local concluído em 01/10/2026

O conteúdo versionado já passou no workflow `Validate Auxiliar Administrativo` (run **36926461808**, conclusão **success**): auditoria editorial estrita, auditoria global contra 8.869 questões versionadas, build do manifesto candidato, dry-run do importador e ensaio PostgreSQL isolado. O único gate ainda não executado é o **Bloco B — baseline real de produção somente leitura**. Não repetir reautoria nem reabrir Fase 4 salvo se o baseline real produzir REVIEW/FAIL.

## Estado entregue

- produção bruta: **1.200 questões tópicas / 59 aulas / 59 tópicos**;
- calibração separada: **50 questões**;
- total autorado: **1.250**;
- Português 240, Informática 180, Conhecimentos Profissionais 480, Direito Administrativo 300;
- ordem das alternativas randomizada e auditada contra padrões;
- banco de produção ainda **não foi alterado por esta frente**;
- curso final deve entrar com `is_published=false`;
- **NÃO usar `--replace`**: este é um curso novo e a importação deve ser exclusivamente aditiva.

## Artefatos preparados

- `content/tools/audit-auxiliar-administrativo-global.mjs`
- `content/tools/export-production-content-baseline.sh`
- `content/tools/audit-auxiliar-production-baseline.mjs`
- `content/tools/build-auxiliar-administrativo-manifest.mjs`
- `content/tools/test-auxiliar-release-isolated.sh`
- migration `000028_auxiliar_administrativo_module`
- importador v3 com `subjects.exam_weight_percent`
- pesos do simulado no manifesto: **20/20/30/30**.

A migration não fixa `exam_date`; nenhum valor foi inventado.

---

# BLOCO A — sincronizar e validar localmente

No Cloud Shell:

```bash
set -euo pipefail

gcloud config set project aprova-33

if [ ! -d "$HOME/aprova/.git" ]; then
  git clone https://github.com/luandev93/aprova.git "$HOME/aprova"
fi

cd "$HOME/aprova"
git fetch origin
git switch content/auxiliar-administrativo-trindade-2026
git pull --ff-only origin content/auxiliar-administrativo-trindade-2026
git status --short
git rev-parse HEAD

node content/tools/audit-auxiliar-administrativo-global.mjs   | tee /tmp/aux-global-audit.json

jq -e '.status == "PASS"' /tmp/aux-global-audit.json >/dev/null

node content/tools/build-auxiliar-administrativo-manifest.mjs

(
  cd apps/api
  go run ./cmd/content-import     -file ../../content/auxiliar-administrativo-trindade-pe-2026-v3.candidate.json     -dry-run
)

bash content/tools/test-auxiliar-release-isolated.sh
```

**STOP obrigatório:** qualquer comando acima que falhar encerra o release. Não corrigir com `--replace`, não ignorar candidato lexical e não seguir para produção.

---

# BLOCO B — baseline real de produção, somente leitura

O export exclui usuários, e-mails, autenticação, assinaturas, respostas e progresso.

```bash
cd "$HOME/aprova"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
REMOTE_DIR="/tmp/aux-baseline-$STAMP"

gcloud compute scp   content/tools/export-production-content-baseline.sh   aprova-db:/tmp/export-production-content-baseline.sh   --zone=us-central1-a   --tunnel-through-iap   --project=aprova-33

gcloud compute ssh aprova-db   --zone=us-central1-a   --tunnel-through-iap   --project=aprova-33   --command="chmod +x /tmp/export-production-content-baseline.sh && DB_CONTAINER=aprova-db OUT_DIR='$REMOTE_DIR' /tmp/export-production-content-baseline.sh"

gcloud compute scp --recurse   "aprova-db:$REMOTE_DIR"   "$HOME/"   --zone=us-central1-a   --tunnel-through-iap   --project=aprova-33

BASELINE_DIR="$HOME/aux-baseline-$STAMP"

node content/tools/audit-auxiliar-production-baseline.mjs   --baseline-dir "$BASELINE_DIR"   | tee /tmp/aux-production-audit.json

jq -e '.status == "PASS"' /tmp/aux-production-audit.json >/dev/null
```

Interpretação:
- `PASS`: pode continuar;
- `REVIEW`: existem candidatos de similaridade >= 0,55; **parar e revisar**;
- `FAIL`: slug já existe ou há colisão exata; **parar**.

---

# BLOCO C — congelar manifesto final

Somente após os dois relatórios estarem `PASS`:

```bash
cd "$HOME/aprova"

node content/tools/build-auxiliar-administrativo-manifest.mjs   --validated   --global-report /tmp/aux-global-audit.json   --production-report /tmp/aux-production-audit.json

(
  cd apps/api
  go run ./cmd/content-import     -file ../../content/auxiliar-administrativo-trindade-pe-2026-v3.json     -dry-run
)

sha256sum content/auxiliar-administrativo-trindade-pe-2026-v3.json

git add   content/auxiliar-administrativo-trindade-pe-2026-v3.json

git commit -m "content: freeze Auxiliar Administrativo release manifest"
git push origin content/auxiliar-administrativo-trindade-2026
```

Esperado no dry-run: **4 subjects / 59 lessons / 1.200 questions / 6.000 options**.

---

# BLOCO D — backup integral imediatamente antes da primeira escrita

O backup contém dados reais; mantenha-o na VM e não envie para chat/GitHub.

```bash
gcloud compute ssh aprova-db   --zone=us-central1-a   --tunnel-through-iap   --project=aprova-33   --command='set -e; mkdir -p "$HOME/aprova-backups"; TS=$(date -u +%Y%m%dT%H%M%SZ); FILE="$HOME/aprova-backups/pre-auxiliar-$TS.dump"; sudo docker exec aprova-db sh -lc '"'"'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc'"'"' > "$FILE"; sha256sum "$FILE"; ls -lh "$FILE"'
```

Não prosseguir se o `pg_dump` falhar.

---

# BLOCO E — abrir túnel privado para PostgreSQL

```bash
cd "$HOME/aprova"

gcloud compute start-iap-tunnel aprova-db 5432   --local-host-port=127.0.0.1:55432   --zone=us-central1-a   --project=aprova-33   >/tmp/aux-iap-tunnel.log 2>&1 &

TUNNEL_PID=$!
trap 'kill "$TUNNEL_PID" >/dev/null 2>&1 || true' EXIT
sleep 4

RAW_DATABASE_URL="$(gcloud secrets versions access latest   --secret=DATABASE_URL   --project=aprova-33)"
export RAW_DATABASE_URL

DATABASE_URL_TUNNEL="$(python3 - <<'PY'
import os
from urllib.parse import urlsplit, urlunsplit
u = urlsplit(os.environ["RAW_DATABASE_URL"])
auth = u.netloc.rsplit("@", 1)[0] + "@" if "@" in u.netloc else ""
print(urlunsplit((u.scheme, auth + "127.0.0.1:55432", u.path, u.query, u.fragment)))
PY
)"
unset RAW_DATABASE_URL

docker run --rm --network host postgres:16   psql "$DATABASE_URL_TUNNEL" -X -Atc   "SELECT version || '|' || dirty FROM schema_migrations;"
```

**Gate:** o estado confirmado imediatamente antes deste release é `27|false`. Se aparecer qualquer outro valor, **parar e reconciliar o histórico de migrations antes de escrever**. Nunca usar `force` para mascarar estado desconhecido.

---

# BLOCO F — aplicar somente a migration 000028

Se e somente se o banco estiver em `27|false`, a `000027_student_payment_status_test` estiver reconciliada na branch e a `000028_auxiliar_administrativo_module` for a próxima migration:

```bash
docker run --rm --network host   -v "$PWD/apps/api/db/migrations:/migrations:ro"   migrate/migrate:v4.18.3   -path=/migrations   -database "$DATABASE_URL_TUNNEL"   up 1

docker run --rm --network host postgres:16   psql "$DATABASE_URL_TUNNEL" -X -Atc   "SELECT version || '|' || dirty FROM schema_migrations;"

docker run --rm --network host postgres:16   psql "$DATABASE_URL_TUNNEL" -X -Atc   "SELECT slug FROM modules WHERE slug='auxiliar-administrativo';"

docker run --rm --network host postgres:16   psql "$DATABASE_URL_TUNNEL" -X -Atc   "SELECT count(*) FROM courses WHERE slug='auxiliar-administrativo-trindade-pe-2026';"
```

Esperado:
- migration: `28|false`;
- módulo: `auxiliar-administrativo`;
- curso antes da importação: `0`.

---

# BLOCO G — importação aditiva do curso

**Não acrescentar `--replace`.**

```bash
cd "$HOME/aprova/apps/api"

DATABASE_URL="$DATABASE_URL_TUNNEL" go run ./cmd/content-import   -file ../../content/auxiliar-administrativo-trindade-pe-2026-v3.json   -timeout 30m
```

O importador é transacional: falha antes do commit não deve deixar árvore parcial.

---

# BLOCO H — verificação pós-importação, ainda NÃO publicar

```bash
cd "$HOME/aprova"

docker run --rm --network host postgres:16   psql "$DATABASE_URL_TUNNEL" -X -v ON_ERROR_STOP=1 <<'SQL'
SELECT
  c.slug,
  c.is_published,
  m.slug AS module_slug,
  count(DISTINCT s.id) AS subjects,
  count(DISTINCT l.id) AS lessons,
  count(DISTINCT ct.id) AS topics,
  count(DISTINCT q.id) AS questions,
  count(DISTINCT qo.id) AS options
FROM courses c
JOIN modules m ON m.id=c.module_id
LEFT JOIN subjects s ON s.course_id=c.id
LEFT JOIN lessons l ON l.subject_id=s.id
LEFT JOIN curriculum_topics ct ON ct.subject_id=s.id
LEFT JOIN questions q ON q.subject_id=s.id
LEFT JOIN question_options qo ON qo.question_id=q.id
WHERE c.slug='auxiliar-administrativo-trindade-pe-2026'
GROUP BY c.slug,c.is_published,m.slug;

SELECT s.position, s.title, s.exam_weight_percent, count(q.id) AS questions
FROM subjects s
LEFT JOIN questions q ON q.subject_id=s.id
WHERE s.course_id=(
  SELECT id FROM courses WHERE slug='auxiliar-administrativo-trindade-pe-2026'
)
GROUP BY s.id,s.position,s.title,s.exam_weight_percent
ORDER BY s.position;

SELECT
  q.review_status,
  q.is_active,
  count(*)
FROM questions q
JOIN subjects s ON s.id=q.subject_id
WHERE s.course_id=(
  SELECT id FROM courses WHERE slug='auxiliar-administrativo-trindade-pe-2026'
)
GROUP BY q.review_status,q.is_active
ORDER BY q.review_status,q.is_active;
SQL
```

Esperado:
- `is_published = false`;
- módulo `auxiliar-administrativo`;
- 4 disciplinas;
- 59 aulas;
- 59 tópicos oficiais;
- 1.200 questões;
- 6.000 alternativas;
- pesos 20 / 20 / 30 / 30;
- 1.200 questões `VALIDADA`.

Qualquer divergência: **não publicar**.

---

# BLOCO I — publicação controlada

Após conferir visualmente o curso no Admin e confirmar que a árvore está correta, publicar preservando todos os dados:

```bash
docker run --rm -i --network host postgres:16   psql "$DATABASE_URL_TUNNEL" -X -v ON_ERROR_STOP=1 <<'SQL'
BEGIN;

DO $$
DECLARE
  v_questions integer;
  v_lessons integer;
BEGIN
  SELECT count(q.id)
    INTO v_questions
  FROM questions q
  JOIN subjects s ON s.id=q.subject_id
  JOIN courses c ON c.id=s.course_id
  WHERE c.slug='auxiliar-administrativo-trindade-pe-2026';

  SELECT count(l.id)
    INTO v_lessons
  FROM lessons l
  JOIN subjects s ON s.id=l.subject_id
  JOIN courses c ON c.id=s.course_id
  WHERE c.slug='auxiliar-administrativo-trindade-pe-2026';

  IF v_questions <> 1200 OR v_lessons <> 59 THEN
    RAISE EXCEPTION 'release gate failed: questions=%, lessons=%', v_questions, v_lessons;
  END IF;
END $$;

UPDATE courses
SET is_published=true, updated_at=now()
WHERE slug='auxiliar-administrativo-trindade-pe-2026'
  AND module_id=(SELECT id FROM modules WHERE slug='auxiliar-administrativo');

COMMIT;
SQL
```

Depois, libere o módulo apenas aos alunos desejados pelo painel Admin. Não criar acesso global por SQL.

---

# BLOCO J — smoke test e rollback simples

```bash
curl -fsS https://aprova-api-681658596417.us-central1.run.app/health
curl -fsSI https://aprova-web-681658596417.us-central1.run.app/ | head
```

Se o problema for apenas o novo curso, o rollback preferido é **despublicar**, não apagar nem substituir:

```bash
docker run --rm -i --network host postgres:16   psql "$DATABASE_URL_TUNNEL" -X -v ON_ERROR_STOP=1 <<'SQL'
UPDATE courses
SET is_published=false, updated_at=now()
WHERE slug='auxiliar-administrativo-trindade-pe-2026';
SQL
```

Isso preserva a árvore do curso e evita afetar histórico futuro.

## Cloud Run

Este release é essencialmente **conteúdo + migration aditiva**. O conteúdo entra no PostgreSQL pelo CLI; um `gcloud builds submit --config=cloudbuild-release.yaml` **não importa o curso**.

Como não há mudança necessária no runtime da API/Web para o aluno consumir este curso, o deploy do Cloud Run **não é requisito para esta publicação**. Evitar um build/deploy desnecessário reduz risco.

Se depois for decidido alinhar a imagem de produção com a branch que contém o importador/migration, fazer isso como release de aplicação separado, após merge/revisão, usando `cloudbuild-release.yaml` e as credenciais Firebase reais. Não misturar esse deploy com a primeira importação do curso.

## Regra final

O release só está concluído quando:
1. auditoria local = PASS;
2. baseline real de produção = PASS;
3. teste PostgreSQL isolado = PASS;
4. backup pré-release existe;
5. migration = 28 / dirty=false;
6. import = 1.200 questões / 59 aulas / 4 disciplinas / 6.000 alternativas;
7. pesos = 20/20/30/30;
8. curso foi conferido ainda não publicado;
9. publicação foi deliberada;
10. smoke test passou.

Nunca usar `--replace` como atalho neste release.

---

## RESULTADO REAL DO RELEASE — 03/10/2026

Todos os gates da seção "Regra final" foram cumpridos.

- auditoria editorial/local: PASS;
- baseline real de produção: PASS (9.696 capturadas; 1.200 tópicas; zero colisões exatas; zero candidatos >=0,55);
- manifesto final SHA256: `50f27f5dbba942cb120dc5305cf7be2c1b530710d86150342fa09085cea1dd8b`;
- backup pré-write: `pre-auxiliar-20261003T180721Z.dump`, SHA256 `82b4ef6368dfd6e8b0dc8c9655d0de313a9b0f5b772c85097ee87f91d6adfea1`;
- migration pré-release: `27|false`;
- migration Auxiliar aplicada: `000028_auxiliar_administrativo_module`;
- schema pós-release: `28|false`;
- importação aditiva: 4 disciplinas / 59 aulas / 59 tópicos / 1.200 questões / 6.000 alternativas;
- pesos: 20 / 20 / 30 / 30;
- questões: 1.200 `VALIDADA`, ativas;
- publicação: `is_published=true`;
- confirmação final: `published=true|questions=1200`;
- smoke API: `{"status":"ok"}`;
- smoke Web: `HTTP/2 200`.

**Resultado: RELEASE CONCLUÍDO EM PRODUÇÃO.**
