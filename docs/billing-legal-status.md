# APROVA — Billing / Legal — Status

Branch: `feat/mascote-raposa-visual-refresh`. Atualizado em 13/10/2026.

## Estado

**Código billing/legal publicado em produção com sucesso. Cobrança Asaas real permanece desabilitada.**

Produção atual:

- API `aprova-api-billing-rc` — 100%;
- Web `aprova-web-web-billing-rc` — 100%;
- migration viva: `29|false`;
- acessos preservados: `22|22`;
- health Web/API: HTTP 200;
- 5xx na janela final: Web `0`, API `0`.

## Fluxo entregue

- `module_offers` liga módulo → plano/preço exclusivamente no servidor.
- `GET /api/public/offers/{courseSlug}` expõe somente oferta válida.
- `POST /api/orders` é autenticado e idempotente por `request_id`.
- Checkout Asaas é criado/reutilizado no backend.
- `POST /api/webhooks/asaas` é autenticado/idempotente e é a única fonte para confirmar acesso financeiro.
- Callback visual nunca libera acesso.
- Refund integral e chargeback revogam apenas a concessão daquela compra; acesso manual é preservado.
- `user_module_access` é o armazenamento bruto; `user_modules` é a view de autorização ativa.
- Primeiro acesso exige Termos de Uso + Política de Privacidade vigentes.
- Documentos legais versão `2026-10-08.1` têm hashes verificados no CI.
- Single Active Login foi restaurado e validado.

## Migration de produção

A migration canônica aplicada é:

`apps/api/db/migrations/000029_billing_legal_access.*`

Resultado da aplicação na base viva:

- antes: versão 28 limpa;
- depois: versão 29 limpa;
- `user_module_access`: 22;
- `user_modules` view: 22;
- acessos legados indefinidos: 22;
- `active_auth_time` preservado.

A migration foi validada previamente em clone restaurado de backup.

Backup pré-migration 29 registrado no cutover:

- arquivo: `pre-migration29-20261013T173446Z.dump`;
- SHA-256: `18a58c3d826fb566079c148a7643bb2c3a3453a4f649762cce0d66827c3a9793`.

## Validações funcionais

Canário API autenticado:

- `/api/me`: 200;
- `/api/legal/status`: 200;
- `/api/student/modules`: 428 antes do aceite, conforme regra;
- aceite plataforma: 200;
- `/api/student/modules`: 200 após aceite;
- `/api/courses`: 200.

Conteúdo comparado stable × canary:

- Auxiliar Administrativo: 4 matérias / 59 aulas / 1.200 questões;
- Farmacêutico: 4 / 48 / 1.200;
- Agente de Combate às Endemias: 4 / 64 / 832.

Persistência de resposta validada com reload: `PERSISTENCE_GATE=PASS`.

API antiga também foi validada contra schema 29 antes da promoção e continuou respondendo 200, preservando o rollback de código.

## Rollout Cloud Run

Baseline anterior:

- API: `aprova-api-domain-cors-20261004` — 100%;
- Web: `aprova-web-00100-nur` — 100%.

Rollout executado:

- API/Web candidatas sem tráfego;
- smoke das tags;
- 5% coordenado: PASS, 0 5xx;
- 25% coordenado: PASS, 0 5xx;
- 50% coordenado: PASS, 0 5xx;
- 100% coordenado: PASS, Web/API 200 e 0 5xx.

Rollback de código permanece disponível retornando tráfego às revisões anteriores.

## Asaas / configuração financeira

A infraestrutura de código está pronta, porém **não existe cobrança real habilitada ainda**.

Ainda não foram configurados/validados operacionalmente:

- conta/ambiente Asaas;
- `ASAAS_API_KEY`;
- `ASAAS_WEBHOOK_TOKEN`;
- `CHECKOUT_CALLBACK_BASE_URL` real;
- webhook sandbox/prod;
- smoke financeiro ponta a ponta.

Sem `ASAAS_API_KEY`, a integração fica fail-closed.

O operador pode continuar recebendo por fora e concedendo acesso manualmente. Essa concessão não deve ser marcada como pagamento Asaas.

## Pendências antes de venda automática

1. configurar Asaas em sandbox fora do repositório;
2. testar compra, webhook duplicado/fora de ordem, refund, chargeback e callback sem webhook;
3. revisar ofertas/preços e `exam_date` dos módulos vendáveis;
4. concluir revisão jurídica/identificação formal do operador;
5. só então ativar ofertas comerciais.

Runbook: `docs/production-billing-cutover.md`.
