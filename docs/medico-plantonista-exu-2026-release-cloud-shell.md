# Médico Plantonista — Exu/PE 2026 — handoff de release no Cloud Shell

Atualizado: 2026-09-29.
Branch: `codex/integracao-medico-exu-final`.
Curso: `medico-plantonista-exu-pe-2026`.
Módulo: `medico-plantonista-exu-pe-2026`.

## Estado entregue

- banco de conteúdo: **1.203/1.203 questões, 82/82 aulas, 5/5 disciplinas** (Língua
  Portuguesa 200, História e Geografia de Exu 113, Direito Administrativo 110,
  Conhecimentos Profissionais 480, Saúde Pública 300);
- `node content/tools/build-medico-plantonista-exu-manifest.mjs` → `missing_topics: 0`;
- `scripts/audit_antipadrao.py` → zero BLOQUEIO no conteúdo desta frente (Português,
  Direito Administrativo, História e Geografia); os 6 blocos remanescentes são
  pré-existentes em Conhecimentos Profissionais/Saúde Pública, herdados da integração
  anterior (commit `4560131`), documentados desde o início desta retomada;
- `scripts/audit_question_bank.py` → `APROVADO: 1203 questões; sem bloqueios editoriais`
  (banco inteiro, sem reuso cross-curso);
- `go run ./cmd/content-import -dry-run` → `Manifest valid: 5 subject(s), 82 lesson(s),
  1203 question(s), 6015 option(s)`;
- curso é **novo** (slug nunca importado) → import é **puramente aditivo, sem
  `-replace`**;
- manifesto final: `content/medico-plantonista-exu-pe-2026-v3.json`, `is_published: false`.

## ⚠️ O que NÃO está pronto (leia antes de publicar)

1. **`review_status` de todas as 1.203 questões é `PENDENTE`.** O importador
   (`apps/api/internal/contentimport/content.go`) grava esse valor mas **não o
   valida além do enum** — e nenhuma rota do app filtra por `review_status` ao
   servir questões a um aluno. Ou seja: **o campo é só bookkeeping do pipeline de
   autoria; não existe trava técnica** impedindo que conteúdo `PENDENTE` seja
   servido a um usuário real assim que `is_published = true`. A camada de
   segurança prevista no plano (`docs/medico-plantonista-exu-2026-runbook-continuidade.md`
   §7: teste cego, resolução cega, revisão médica humana com CRM ativo) **não foi
   executada** nesta frente.
2. **F3 (pontuação oficial do simulado) não foi implementada.** Este import só
   registra os pesos (`exam_weight_percent`, migration 000026) para composição
   proporcional de questões no simulado — **não** implementa corte de 70 pontos,
   pontos exatos (1,25/2,5 por questão) nem eliminação por disciplina zerada.
   Até essa etapa ser construída (`apps/api/internal/httpserver/mock_exams.go` +
   migration de colunas de pontuação + frontend, ver runbook §6), o simulado
   deste curso se comporta como qualquer outro: conta só acertos.
3. ~~Migration 000022 não está reservada na produção.~~ **Confirmado em
   29/09/2026, `schema_migrations.version = 25`** antes deste release:
   `000022_student_payment_status`, `000023_user_active_status`,
   `000024_mock_exam_feedback_mode` e `000025_single_active_login` (branch
   `audit/aaa-product-ux`) já foram aplicadas em produção — só tocam `users` e
   `mock_exams`, sem sobreposição com `modules`/`courses`/`subjects`. A
   migration deste curso foi renumerada para **`000026`**.

## Artefatos preparados

- `apps/api/db/migrations/000026_medico_plantonista_exu_module.up.sql` / `.down.sql`
- `content/medico-plantonista-exu-pe-2026-v3.json` (manifesto final, `is_published: false`)
- `content/tools/build-medico-plantonista-exu-manifest.mjs`
- `scripts/audit_antipadrao.py`, `scripts/audit_question_bank.py`

---

# BLOCO A — sincronizar e validar localmente

```bash
set -euo pipefail

gcloud config set project aprova-33

if [ ! -d "$HOME/aprova/.git" ]; then
  git clone https://github.com/luandev93/aprova.git "$HOME/aprova"
fi

cd "$HOME/aprova"
git fetch origin
git switch codex/integracao-medico-exu-final
git pull --ff-only origin codex/integracao-medico-exu-final
git status --short
git rev-parse HEAD   # deve ser 2af84cb74f90e88f398ad9621ac10e03cf2f5b47 ou mais recente

node content/tools/build-medico-plantonista-exu-manifest.mjs
python3 scripts/audit_antipadrao.py content/medico-plantonista-exu-pe-2026-v3.json \
  --content-dir content --authoring-dir content/medico-plantonista-exu
python3 scripts/audit_question_bank.py content/medico-plantonista-exu-pe-2026-v3.json content

(
  cd apps/api
  go run -mod=vendor ./cmd/content-import \
    -file ../../content/medico-plantonista-exu-pe-2026-v3.json -dry-run
)
```

**STOP obrigatório:** qualquer comando acima que falhar encerra o release.

---

# BLOCO B — confirmar versão do schema e aplicar a migration

```bash
cd "$HOME/aprova"

gcloud compute start-iap-tunnel aprova-db 5432 --local-host-port=localhost:5432 \
  --zone=us-central1-a --project=aprova-33 &
TUNNEL_PID=$!

export DATABASE_URL=$(gcloud secrets versions access latest --secret=DATABASE_URL \
  --project=aprova-33 | sed -E 's#@[^:/]+:#@localhost:#')

# 1. Snapshot antes de qualquer escrita
gcloud compute disks snapshot aprova-db \
  --project=aprova-33 --zone=us-central1-a \
  --snapshot-names=aprova-db-pre-medico-exu-import-$(date +%Y%m%d-%H%M%S) \
  --storage-location=us

# 2. CONFIRA a versão atual antes de aplicar a migration deste curso — em
#    29/09/2026 estava em 25 (000022-000025 de audit/aaa-product-ux, sem
#    sobreposição com modules/courses/subjects), por isso a migration deste
#    curso já está renumerada para 000026. Se vier diferente de 25 agora,
#    pare e confira de novo antes de aplicar.
psql "$DATABASE_URL" -c "SELECT version, dirty FROM schema_migrations;"

# 3. Aplique a migration
cd apps/api
migrate -path db/migrations -database "$DATABASE_URL" up
cd ../..

# 4. Confirme
psql "$DATABASE_URL" -c "SELECT version, dirty FROM schema_migrations;"
psql "$DATABASE_URL" -c "SELECT id, name, slug, exam_date FROM modules WHERE slug = 'medico-plantonista-exu-pe-2026';"
```

---

# BLOCO C — importar o conteúdo (aditivo, sem `-replace`)

```bash
cd "$HOME/aprova"

# Registre o ANTES
psql "$DATABASE_URL" -c "
SELECT c.slug, count(q.id) AS questoes, c.is_published
FROM courses c
LEFT JOIN subjects s ON s.course_id = c.id
LEFT JOIN questions q ON q.subject_id = s.id
GROUP BY c.slug, c.is_published ORDER BY c.slug;"

cd apps/api
go run -mod=vendor ./cmd/content-import \
  -file ../../content/medico-plantonista-exu-pe-2026-v3.json
  # SEM -replace: curso novo, import puramente aditivo
echo "exit=$?"
cd ../..

# Confira o DEPOIS
psql "$DATABASE_URL" -c "
SELECT c.slug, count(q.id) AS questoes, c.is_published
FROM courses c
LEFT JOIN subjects s ON s.course_id = c.id
LEFT JOIN questions q ON q.subject_id = s.id
WHERE c.slug = 'medico-plantonista-exu-pe-2026'
GROUP BY c.slug, c.is_published;"
```

**Esperado:** `medico-plantonista-exu-pe-2026` com **1.203 questões**,
`is_published = false`. Se vier diferente, **pare** e volte pelo snapshot do
Bloco B.

```bash
# IMPORTANTE: a migration 000026 roda ANTES do curso existir (Bloco B), então
# sua UPDATE de pesos é um no-op — testado localmente e confirmado (subjects
# ficam com exam_weight_percent NULL após o import). Aplique os pesos de novo
# agora, com o curso já existindo:
psql "$DATABASE_URL" -c "
UPDATE subjects s
SET exam_weight_percent = weights.percent, updated_at = now()
FROM (VALUES
    ('Língua Portuguesa', 12.50),
    ('História e Geografia de Exu (PE)', 6.25),
    ('Direito Administrativo', 6.25),
    ('Conhecimentos Profissionais — Médico Plantonista', 37.50),
    ('Saúde Pública', 37.50)
) AS weights(title, percent)
WHERE s.title = weights.title
  AND s.course_id = (SELECT id FROM courses WHERE slug = 'medico-plantonista-exu-pe-2026');"

# Confira os pesos por disciplina
psql "$DATABASE_URL" -c "
SELECT s.title, s.exam_weight_percent
FROM subjects s
JOIN courses c ON c.id = s.course_id
WHERE c.slug = 'medico-plantonista-exu-pe-2026'
ORDER BY s.title;"
```

Esperado: Língua Portuguesa 12.50, História e Geografia de Exu (PE) 6.25,
Direito Administrativo 6.25, Conhecimentos Profissionais — Médico Plantonista
37.50, Saúde Pública 37.50.

---

# BLOCO D — smoke test (curso ainda não publicado, sem risco a usuários reais)

```bash
psql "$DATABASE_URL" -c "
SELECT l.title AS aula, count(q.id) AS questoes
FROM lessons l
JOIN subjects s ON s.id = l.subject_id
JOIN courses c ON c.id = s.course_id
JOIN lesson_questions lq ON lq.lesson_id = l.id
JOIN questions q ON q.id = lq.question_id
WHERE c.slug = 'medico-plantonista-exu-pe-2026'
GROUP BY l.title
ORDER BY l.title
LIMIT 10;"
```

Se as contagens baterem e o app conseguir listar o curso normalmente para um
usuário de teste com entitlement em `user_modules` (curso continua
`is_published = false`, então só aparece para quem você conceder acesso
manualmente), o import está completo e seguro.

---

# BLOCO E — publicar (`is_published = true`) — decisão separada, não incluída acima

**Não rode isto até decidir explicitamente sobre o item ⚠️.1 acima** (revisão
de conteúdo ainda `PENDENTE`, sem trava técnica no app).

```bash
psql "$DATABASE_URL" -c "
UPDATE courses SET is_published = true, updated_at = now()
WHERE slug = 'medico-plantonista-exu-pe-2026';"

psql "$DATABASE_URL" -c "
SELECT slug, is_published FROM courses WHERE slug = 'medico-plantonista-exu-pe-2026';"
```

Depois de publicar: libere `user_modules` para os primeiros compradores.

---

# Rollback

O curso é aditivo e novo — se algo der errado antes do Bloco E, o rollback mais
simples é:

```bash
psql "$DATABASE_URL" -c "DELETE FROM courses WHERE slug = 'medico-plantonista-exu-pe-2026';"
# ON DELETE CASCADE remove subjects/lessons/questions/options associados.
cd apps/api && migrate -path db/migrations -database "$DATABASE_URL" down 1
```

Se o problema for descoberto **depois** de `is_published = true` com alunos já
respondendo, **não use o DELETE acima** (destrói histórico de aluno). Use a
desativação reversível de questão (padrão de `000021_question_active`,
referenciado em `docs/gcm-trindade-retificacao-producao.md`) para a questão
específica, e reative depois de corrigida.
