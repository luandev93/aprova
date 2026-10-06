# APROVA — Billing / Legal — Status

Branch: `feat/mascote-raposa-visual-refresh`

Última atualização: 2026-10-06.

## Escopo

Compra direta de acesso ao APROVA, integração Asaas, liberação automática, vencimento temporário e aceite legal versionado.

**Fora do escopo:** programa de parceiros/afiliados.

## Progresso

- [x] Regra comercial definida: acesso termina 30 dias corridos após a data oficial da prova.
- [x] Remarcação oficial deve recalcular o vencimento.
- [x] Modelagem de `purchase_orders` criada.
- [x] Modelagem de `legal_documents` e `legal_acceptances` criada.
- [x] Modelagem de eventos idempotentes de webhook criada.
- [x] `user_modules` preparado para `access_expires_at` e `source_order_id`.
- [x] Arquitetura de segurança e fluxo documentados em `docs/billing-legal-asaas.md`.
- [ ] Serviço de cálculo do vencimento.
- [ ] Endpoint autenticado de criação de pedido.
- [ ] Cliente Asaas sandbox.
- [ ] Webhook Asaas autenticado e idempotente.
- [ ] Liberação automática após confirmação do pagamento.
- [ ] Tratamento de reembolso/chargeback.
- [ ] Tela de compra e aceite pré-checkout.
- [ ] Gate de aceite no primeiro acesso.
- [ ] Termos de Compra.
- [ ] Termos de Uso.
- [ ] Política de Privacidade.
- [ ] Testes de API/banco.
- [ ] Smoke test sandbox.
- [ ] Canário.

## Estado de release

Schema criado na branch, mas **nenhuma migration foi aplicada em produção**. Não há credenciais Asaas no repositório e nenhum checkout real foi ativado.
