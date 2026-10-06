# APROVA — Billing / Legal — Status

Branch: `feat/mascote-raposa-visual-refresh`

Última atualização: 2026-10-06.

Continuidade geral: docs/visual-refresh-handoff.md. Próximo passo de billing permanece o endpoint autenticado de pedido; antes de migration/deploy, reconciliar numeração de migrations e controle de sessão com a linha atual de produção. A branch modela billing na migration 000022, mas o histórico de produção registra outras migrations com numeração posterior/conflitante; não aplicar cegamente.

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
- [x] Serviço puro de cálculo do vencimento implementado em `internal/billing`, com semântica de limite exclusivo após o 30º dia completo.
- [x] Testes unitários do cálculo cobrem virada de ano, ano bissexto e entradas inválidas.
- [x] Regras puras de transição de pagamento e validação constante do token do webhook, com testes de duplicidade, eventos fora de ordem, reembolso e chargeback.
- [ ] Endpoint autenticado de criação de pedido.
- [ ] Cliente Asaas sandbox.
- [ ] Webhook Asaas autenticado e idempotente.
- [ ] Liberação automática após confirmação do pagamento.
- [ ] Tratamento de reembolso/chargeback.
- [ ] Tela de compra e aceite pré-checkout.
- [ ] Gate de aceite no primeiro acesso.
- [ ] Termos de Compra.
- [x] Minuta da cláusula de conta pessoal e uma sessão ativa por vez, disponível para consulta em `/termos-de-uso` (2026-10-06-draft.1).
- [ ] Termos de Uso completos e versão final para os aceites.
- [ ] Política de Privacidade.
- [ ] Testes de integração de API/banco.
- [ ] Smoke test sandbox.
- [ ] Canário.

## Estado de release

Schema e cálculo de vencimento foram criados na branch, mas **nenhuma migration foi aplicada em produção**. Não há credenciais Asaas no repositório e nenhum checkout real foi ativado.

## Continuidade — 2026-10-06

Regras de pagamento em `internal/billing/payment.go`: cancelamento tardio não remove compra paga; confirmação repetida não concede acesso novamente; confirmação tardia não reativa reembolso/chargeback. Reversão de disputa exige reconciliação explícita. A revogação deve atingir somente acesso cuja `source_order_id` corresponde ao pedido, preservando histórico e concessões manuais/outras compras. O futuro handler deve autenticar, validar vínculo/valor/moeda e persistir evento, pedido e acesso em transação com bloqueio do pedido. Estas funções ainda não estão conectadas a rotas ou ao banco.

CI agora executa `go test ./internal/billing -count=1`. Execução local indisponível (toolchain Go ausente); resultado remoto deve ser conferido antes de release. Próximo passo: endpoint autenticado de pedido com preço definido no servidor e aceite das versões legais vigentes; depois cliente Asaas sandbox e webhook transacional. Parceiros permanecem fora do escopo.
