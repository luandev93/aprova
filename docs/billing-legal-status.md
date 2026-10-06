# APROVA — Billing / Legal — Status

Branch: `feat/mascote-raposa-visual-refresh`

Última atualização: 2026-10-06.

Continuidade geral: `docs/visual-refresh-handoff.md`. A frente billing agora possui pedido autenticado, cliente Asaas sandbox, criação de Checkout por pedido com proteção contra duplicidade concorrente e webhook de Checkout autenticado/idempotente. **Nada foi aplicado em produção**: a migration de billing continua apenas na branch e sua numeração precisa ser reconciliada com a linha real de produção antes de qualquer deploy.

## Escopo

Compra direta de acesso ao APROVA, aceite legal, pagamento intermediado pelo Asaas, liberação automática e expiração do acesso. Programa de parceiros/afiliados permanece fora do escopo.

## Progresso

- [x] Regra comercial: acesso termina 30 dias corridos após a data oficial da prova.
- [x] Remarcação oficial deve recalcular o vencimento.
- [x] Modelagem de `purchase_orders`, documentos/aceites legais e eventos idempotentes de webhook.
- [x] `user_modules` preparado para `access_expires_at` e `source_order_id`.
- [x] Serviço/testes de cálculo de vencimento.
- [x] Regras puras/testes de transição de pagamento e comparação constante do token de webhook.
- [x] `POST /api/orders`: pedido autenticado, preço do servidor, `pending`, vencimento oficial e aceites de compra/privacidade na mesma transação.
- [ ] Vínculo comercial explícito módulo/preparatório ↔ plano/oferta. Até existir, pedido falha fechado se houver zero ou mais de um plano ativo.
- [x] Cliente Asaas sandbox para Checkout hospedado (`POST /checkouts`), PIX/cartão, cobrança avulsa e `access_token`.
- [x] `POST /api/orders/{orderID}/checkout`: cria/reutiliza Checkout apenas para pedido do usuário autenticado e persiste `provider_checkout_id`.
- [x] Proteção local contra criação concorrente de dois checkouts (`checkout_state`, `checkout_attempt_id`, `checkout_started_at`).
- [x] Configuração opcional por ambiente: `ASAAS_API_KEY`, `ASAAS_WEBHOOK_TOKEN` e `CHECKOUT_CALLBACK_BASE_URL`; Asaas fica desabilitado sem chave.
- [x] `POST /api/webhooks/asaas`: transporte público autenticado pelo header `asaas-access-token`, limite de payload e idempotência por `event.id`.
- [x] `CHECKOUT_PAID` marca pedido pago e concede/estende acesso em transação, preservando acesso manual/indefinido e acesso pago posterior.
- [x] `CHECKOUT_CANCELED`/`CHECKOUT_EXPIRED` cancelam somente pedido ainda pendente; callback visual nunca libera acesso.
- [ ] Reembolso/chargeback por eventos de pagamento e revogação segura vinculada ao `source_order_id`.
- [ ] Testes de integração com PostgreSQL real para pedido/checkout/webhook/idempotência.
- [ ] Tela de compra e aceite pré-checkout.
- [ ] Gate de aceite no primeiro acesso.
- [ ] Termos de Compra completos.
- [x] Minuta de conta pessoal e uma sessão ativa por vez em `/termos-de-uso` (`2026-10-06-draft.1`).
- [ ] Termos de Uso completos/finais e Política de Privacidade.
- [ ] Smoke test Asaas sandbox real.
- [ ] Canário.

## Pedido e preço

`POST /api/orders` aceita somente:

```json
{
  "module_id": "<uuid>",
  "accept_legal": true
}
```

O cliente não envia valor, moeda, status, provedor, versão legal nem `plan_id`. Enquanto o schema não possui relação módulo↔oferta, a API exige exatamente um plano ativo e preço positivo. Isso é deliberadamente fail-closed.

A API resolve usuário, módulo e `exam_date`; calcula a expiração em `America/Recife`; exige `purchase_terms` e `privacy_policy` ativos; cria o pedido `pending` e os aceites na mesma transação.

## Checkout Asaas sandbox

`POST /api/orders/{orderID}/checkout`:

1. exige usuário autenticado e pedido pertencente a ele;
2. exige pedido `pending`, provedor `asaas` e ausência de checkout externo;
3. faz claim atômico `not_started|failed → creating` com `checkout_attempt_id`;
4. encerra a operação de banco antes da chamada HTTP ao Asaas;
5. cria Checkout sandbox com valor/nome/vencimento derivados do servidor;
6. em erro do provedor, marca `failed` e permite retry controlado;
7. em sucesso, persiste `provider_checkout_id` e muda para `ready`;
8. se o provedor tiver criado o Checkout mas a persistência local falhar, mantém `creating` para impedir retry automático que possa duplicar cobrança; exige reconciliação por `external_reference`.

Se o checkout já estiver `ready`, o endpoint retorna o mesmo ID/URL em vez de criar outro.

## Webhook Asaas

`POST /api/webhooks/asaas` fica fora do Firebase porque é chamado pelo provedor, mas exige `asaas-access-token` comparado em tempo constante. O payload é limitado a 1 MiB e recebe SHA-256 para auditoria.

Eventos de Checkout tratados:

- `CHECKOUT_CREATED`: auditado, sem liberar acesso;
- `CHECKOUT_PAID`: `pending/canceled → paid` conforme regras puras e concede acesso;
- `CHECKOUT_CANCELED` e `CHECKOUT_EXPIRED`: cancelam apenas pedido pendente;
- evento desconhecido: `200 ignored`, sem mudar pedido/acesso.

`payment_webhook_events` usa `(provider, provider_event_id)` único. Duplicatas retornam `200 duplicate`. Se o `provider_checkout_id` ainda não puder ser reconciliado com um pedido, a transação é revertida e a API retorna indisponibilidade para permitir nova tentativa do provedor, em vez de registrar um falso processamento.

A concessão de acesso faz UPSERT em `user_modules` preservando:

- acesso manual/legado (`source_order_id IS NULL`);
- acesso sem expiração;
- compra anterior com vencimento posterior.

## Configuração

Sem `ASAAS_API_KEY`, checkout/webhook Asaas não são montados. Ao habilitar a chave sandbox, também são obrigatórios:

- `CHECKOUT_CALLBACK_BASE_URL` absoluto `http(s)`;
- `ASAAS_WEBHOOK_TOKEN` distinto, 32–255 caracteres sem whitespace.

Nenhum segredo foi salvo no repositório.

## Verificação

- Validate Support API #24: **SUCCESS** — checkout/configuração e build.
- Validate Support API #33: **SUCCESS** — testes de suporte + transporte do webhook, regras de billing, config e `go build ./cmd/api`.
- O run #31 falhou apenas no intervalo em que o novo token passou a ser obrigatório antes da atualização dos testes; os commits posteriores corrigiram isso e #33 é o baseline válido.

## Estado de release e bloqueios

**Nenhuma migration foi aplicada em produção, nenhuma revisão Cloud Run foi criada e nenhuma credencial Asaas real/sandbox foi configurada externamente nesta sessão.** O código depende do schema de billing ainda não aplicado.

Bloqueios antes de ambiente real:

1. obter a sequência/schema canônico da produção e renumerar/reconciliar a migration `000022_billing_legal_access`;
2. criar relação canônica módulo/preparatório↔oferta/preço sem confiar em `plan_id` do cliente;
3. executar testes de integração PostgreSQL para concorrência, duplicidade e acesso;
4. completar Termos de Compra/Uso e Política de Privacidade e publicar versões/hash;
5. implementar reembolso/chargeback;
6. smoke test sandbox real antes de canário.

Próximo passo técnico seguro: testes de integração e política transacional de reembolso/chargeback; em paralelo, reconciliar migrations/ofertas e finalizar documentos legais. Não publicar esta frente até esses gates estarem fechados.
