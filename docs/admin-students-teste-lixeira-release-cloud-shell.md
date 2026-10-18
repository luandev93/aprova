# Botão "Teste" + remover da lista (Alunos/Acompanhamento) — handoff de release no Cloud Shell

Atualizado: 2026-09-29.
Branch: `audit/aaa-product-ux`.
Commit: `042edb5` (`HEAD`).

## O que este release entrega

- 4º botão de pagamento **"Teste"** na tela `/admin/students` (Efetuado/Pendente/Parcial/Teste);
- ícone de lixeira por linha: desativa o aluno (reaproveita o endpoint que já existe em
  Controle de acesso) e some da lista na hora;
- a listagem e a página de detalhe de aluno passam a **filtrar automaticamente** quem
  está desativado — não é só a lixeira: desativar em Controle de acesso já esconde o
  aluno daqui também;
- nada disso apaga cadastro, pagamento ou histórico — é reversível em Controle de acesso.

## Artefatos preparados

- migration `apps/api/db/migrations/000027_student_payment_status_test.up.sql` / `.down.sql`
  (estende o `CHECK` de `payment_status` para aceitar `'test'`);
- migration `000026_medico_plantonista_exu_module` copiada nesta branch só para o
  `golang-migrate` conseguir percorrer o histórico — **já está aplicada em produção**,
  não será reexecutada;
- `apps/api/internal/httpserver/admin_students.go` (endpoint aceita `test`; queries de
  listagem e detalhe agora filtram `is_active`);
- `apps/web/src/app/admin/students/page.tsx`, `apps/web/src/lib/admin-api.ts`,
  `apps/web/src/app/globals.css` (UI do botão e da lixeira).

## ⚠️ Antes de começar

Este release **não é aditivo de conteúdo** como os anteriores — é código (API + web) mais
uma migration pequena. Ele muda o comportamento de uma tela em uso agora. Confirme fora
do horário de pico se possível, e tenha a revisão anterior do Cloud Run anotada para
rollback rápido (o Bloco C já imprime isso antes de implantar).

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
git switch audit/aaa-product-ux
git pull --ff-only origin audit/aaa-product-ux
git status --short
git rev-parse HEAD   # deve ser 042edb57effcd806420dc9c2abff1349644b1467 ou mais recente

(cd apps/api && go build ./... && go vet ./... && go test ./internal/httpserver/... -run TestValidPaymentStatus -v)
```

**STOP obrigatório:** qualquer comando acima que falhar encerra o release.

---

# BLOCO B — confirmar versão do schema e aplicar a migration 000027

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
  --snapshot-names=aprova-db-pre-admin-students-teste-$(date +%Y%m%d-%H%M%S) \
  --storage-location=us

# 2. CONFIRA a versão atual — em 29/09/2026, depois do release do Médico
#    Plantonista, estava em 26. Se vier diferente, pare e confira antes de
#    aplicar (pode haver outra migration nova aplicada entre uma sessão e
#    outra).
psql "$DATABASE_URL" -c "SELECT version, dirty FROM schema_migrations;"

# 3. Aplique a migration (só a 000027 deve rodar; a 000026 já está aplicada
#    e o golang-migrate só a usa para ler o histórico, não reexecuta)
cd apps/api
migrate -path db/migrations -database "$DATABASE_URL" up
cd ../..

# 4. Confirme
psql "$DATABASE_URL" -c "SELECT version, dirty FROM schema_migrations;"
psql "$DATABASE_URL" -c "
SELECT conname, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conname = 'users_payment_status_check';"
```

Esperado: `version = 27`, `dirty = f`, e a constraint listando
`'pending', 'partial', 'paid', 'test'`.

---

# BLOCO C — implantar API e web (`cloudbuild-release.yaml`)

**Chave e App ID do Firebase só entram aqui — nenhum bloco anterior precisa deles.**
Pegue os dois **agora, direto do Firebase Console** (⚙️ Configurações do projeto → Geral
→ Seus apps → app Web → SDK config), nunca de um exemplo colado ou de outra conversa —
essa foi a causa do incidente de 17/09/2026 documentado em `docs/infra-handoff.md`. O
próprio pipeline tem uma checagem ao vivo (`verify-firebase-key-live`) que recusa uma
chave com formato certo mas falsa, então se você colar a real ele barra sozinho qualquer
engano.

```bash
cd "$HOME/aprova"

# Anote a revisão atual de cada serviço ANTES de implantar — é o alvo do
# rollback caso algo dê errado depois.
gcloud run services describe aprova-api --region=us-central1 --project=aprova-33 \
  --format='value(status.traffic[0].revisionName)'
gcloud run services describe aprova-web --region=us-central1 --project=aprova-33 \
  --format='value(status.traffic[0].revisionName)'

gcloud builds submit \
  --config cloudbuild-release.yaml \
  --project=aprova-33 \
  --substitutions="_FIREBASE_API_KEY=COLE_A_CHAVE_REAL_AQUI,_FIREBASE_APP_ID=COLE_O_APP_ID_REAL_AQUI"
```

O pipeline builda as duas imagens, valida a chave Firebase ao vivo, builda e empurra as
imagens, faz deploy de `aprova-api` e `aprova-web`, e **força o tráfego para a revisão
recém-implantada** (`route-traffic-api`/`route-traffic-web`) — não deixa o site preso
numa revisão antiga como aconteceu no incidente de 18/09/2026.

**STOP obrigatório:** se `check-firebase-config` ou `verify-firebase-key-live` falhar, o
build para antes de gerar qualquer imagem nova. Não force com chave de exemplo.

---

# BLOCO D — smoke test em produção

```bash
gcloud run services describe aprova-api --region=us-central1 --project=aprova-33 \
  --format='value(status.traffic[0].revisionName,status.traffic[0].percent)'
gcloud run services describe aprova-web --region=us-central1 --project=aprova-33 \
  --format='value(status.traffic[0].revisionName,status.traffic[0].percent)'
```

Depois, no navegador, logado como admin:
1. Abra `/admin/students` — confirme que o botão **Teste** aparece ao lado de
   Efetuado/Pendente/Parcial e que clicar nele salva sem erro;
2. Clique na lixeira de um aluno de teste (não use um aluno real) — confirme o diálogo,
   confirme a remoção, e confira em `/admin/access` que o aluno aparece como **inativo**
   (não excluído — cadastro e histórico continuam lá);
3. Reative esse mesmo aluno em `/admin/access` e confirme que ele volta a aparecer em
   `/admin/students`.

Se algo parecer errado, não tente "corrigir" ajustando o banco na mão — siga o rollback
abaixo.

---

# Rollback

## Código (API/web) com problema, migration OK

```bash
# Substitua pelas revisões anotadas no Bloco C
gcloud run services update-traffic aprova-api --region=us-central1 --project=aprova-33 \
  --to-revisions=REVISAO_API_ANTERIOR=100
gcloud run services update-traffic aprova-web --region=us-central1 --project=aprova-33 \
  --to-revisions=REVISAO_WEB_ANTERIOR=100
```

## Migration precisa voltar

Só faça isso **depois** de já ter revertido o tráfego acima (código novo depende do
`CHECK` aceitar `'test'`; revertendo a migration primeiro com o código novo no ar quebra
qualquer aluno marcado como Teste).

```bash
cd "$HOME/aprova/apps/api"
migrate -path db/migrations -database "$DATABASE_URL" down 1
```

O down da 000027 primeiro reescreve qualquer `payment_status = 'test'` para `'pending'`
(não deixa linha órfã fora do `CHECK` antigo) e depois restaura a constraint original.
Nenhuma linha é apagada, nenhum aluno perde histórico.
