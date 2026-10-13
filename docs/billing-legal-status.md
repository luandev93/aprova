# APROVA — Billing / Legal — Status

Branch: `feat/mascote-raposa-visual-refresh`. Atualizado em 13/10/2026.

## Estado

**RC técnico concluído na branch. Não publicado em produção.**

Baselines funcionais atuais:

- Validate Support API **#65 — SUCCESS**: testes HTTP/billing/config, build Go, preflight PostgreSQL `READ ONLY`, geração automática da migration candidata, aplicação das migrations da branch em PostgreSQL 16, assertions de acesso/expiração e fallback de compra paga;
- Validate Web **#125 — SUCCESS**, cobrindo a UI mais recente de compra/idempotência;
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

## Migration e preflight de produção

A implementação candidata ainda está em `apps/api/db/migrations/000022_billing_legal_access.*` **somente para teste da branch**.

**Não aplicar esse número em produção.** A versão viva deve ser consultada antes de qualquer escrita.

O gate automatizado entregue em 13/10 é:

- `apps/api/db/production_billing_preflight.sql`: transação `READ ONLY`; aborta se `schema_migrations` estiver `dirty`, se `user_modules` não for a tabela legada esperada, se faltarem colunas essenciais ou se objetos-alvo de billing já existirem;
- `apps/api/scripts/prepare-production-billing-migration.sh`: executa o preflight, lê a versão viva, calcula `version + 1`, recusa colisão local e gera a migration renumerada em `/tmp/aprova-billing-production-candidate/` com `STATE.txt` e `SHA256SUMS`; **não aplica migration**;
- CI #65 simulou uma base limpa em versão 28 e comprovou geração determinística de `000029_billing_legal_access.*`, além de rodar toda a suíte PostgreSQL 16 com sucesso. Isso valida o mecanismo, não afirma que a produção continua na versão 28.

Com a base viva acessível, o comando é:

```bash
export DATABASE_URL='postgresql://...'
bash apps/api/scripts/prepare-production-billing-migration.sh
```

## Bloqueios restantes para GO

São gates de ambiente/operação, não pendências conhecidas de código deste fluxo:

1. backup verificado + executar o preflight automatizado na base viva; reconciliar número/schema e Single Active Login existentes;
2. revisar a migration gerada contra o schema vivo e validar primeiro em clone restaurado do backup;
3. revisão jurídica/identificação do operador nos documentos legais, sem inventar razão social/CNPJ/endereço;
4. configurar credenciais Asaas sandbox fora do repo e executar smoke real ponta a ponta, incluindo pagamento, duplicidade, ordem fora de sequência, refund, chargeback, refund parcial, expiração e callback sem webhook;
5. revisar ofertas/preços/datas oficiais dos módulos que serão vendidos;
6. capturar baseline de revisões/tráfego Cloud Run e rollback;
7. criar revisões API/Web sem tráfego, smoke na tag e somente então iniciar canário gradual autorizado.

Runbook: `docs/production-billing-cutover.md`.

**Nenhuma migration, credencial real, chamada Asaas real ou deploy Cloud Run foi executado por esta branch.**
