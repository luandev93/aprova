# APROVA — Billing / Legal — Status

Branch: `feat/mascote-raposa-visual-refresh`. Atualizado em 08/10/2026.

## Estado

**RC técnico concluído na branch. Não publicado em produção.**

Baselines funcionais atuais:

- Validate Support API **#60 — SUCCESS**, SHA funcional `998ebf77dff339c3caaa058349980c21475addd4`;
- Validate Web **#125 — SUCCESS**, cobrindo a UI mais recente de compra/idempotência;
- API CI aplica todas as migrations da branch em PostgreSQL 16, executa assertions de expiração/recomposição de acesso, testes de webhook/guard legal/configuração e `go build`;
- Web CI valida hashes/versões legais, assets, quiz, lint e build Next.

## Fluxo entregue

- `module_offers` liga módulo → plano/preço exclusivamente no servidor; Admin > Planos e preços gerencia a associação.
- `GET /api/public/offers/{courseSlug}` expõe somente oferta válida, preço, prova, data concreta de término e versões legais vigentes.
- Página pública do preparatório mostra preço/prazo, Termos de Compra e Política de Privacidade antes da compra.
- `POST /api/orders` é autenticado, idempotente por `request_id`, rejeita versão legal desatualizada e nunca aceita preço/plano/status/moeda do navegador.
- `POST /api/orders/{orderID}/checkout` cria/reutiliza Checkout Asaas com proteção contra concorrência e sem manter transação de banco aberta durante rede externa.
- `POST /api/webhooks/asaas` usa `asaas-access-token`, idempotência por `event.id`, vínculo por `externalReference`, validação de valor e `provider_payment_id` único.
- Pagamento confirmado concede acesso; cancelamento tardio não revoga compra paga.
- Refund integral e `PAYMENT_CHARGEBACK_REQUESTED` revogam somente a concessão daquela compra; compra anterior ainda válida é restaurada; acesso manual é preservado.
- Refund parcial/intermediário é auditado sem revogação total automática.
- `module_access_grants` mantém histórico pago por pedido.
- `user_module_access` é o armazenamento bruto; `user_modules` é a view de autorização ativa, portanto acesso pago expirado deixa de autorizar estudo automaticamente.
- Primeiro acesso exige versões vigentes de Termos de Uso + Política de Privacidade e grava os dois aceites em transação.
- Documentos legais versão `2026-10-08.1` possuem hash SHA-256 verificado automaticamente no CI.
- Login respeita `?next=` somente para caminho interno seguro e devolve o comprador à página solicitada.
- Callback visual nunca libera acesso.

## Asaas/configuração

Sem `ASAAS_API_KEY`, integração permanece fail-closed. Segredos obrigatórios ao habilitar:

- `ASAAS_API_KEY`;
- `ASAAS_WEBHOOK_TOKEN` próprio, diferente da API key;
- `CHECKOUT_CALLBACK_BASE_URL` absoluto.

Nenhum segredo real foi salvo no repositório.

## Migration

A implementação candidata ainda está em `apps/api/db/migrations/000022_billing_legal_access.*` **somente para teste da branch**.

**Não aplicar esse número em produção.** A produção foi anteriormente reportada como migration 28, mas o repositório acessível não reproduz com segurança essa linha viva. O arquivo `apps/api/db/production_billing_preflight.sql` consulta o estado real sem escrever nada. Após o preflight, copiar/reconciliar o conteúdo no próximo número canônico livre e validar em clone restaurado do backup.

## Bloqueios restantes para GO

São gates de ambiente/operação, não pendências conhecidas de código deste fluxo:

1. backup verificado + preflight somente leitura na base viva; reconciliar número/schema e Single Active Login existentes;
2. revisão jurídica/identificação do operador nos documentos legais, sem inventar razão social/CNPJ/endereço;
3. configurar credenciais Asaas sandbox fora do repo e executar smoke real ponta a ponta, incluindo pagamento, duplicidade, ordem fora de sequência, refund, chargeback, refund parcial, expiração e callback sem webhook;
4. revisar ofertas/preços/datas oficiais dos módulos que serão vendidos;
5. capturar baseline de revisões/tráfego Cloud Run e rollback;
6. criar revisões API/Web sem tráfego, smoke na tag e somente então iniciar canário gradual autorizado.

Runbook: `docs/production-billing-cutover.md`.

**Nenhuma migration, credencial real, chamada Asaas real ou deploy Cloud Run foi executado por esta branch.**
