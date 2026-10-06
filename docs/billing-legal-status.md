# APROVA — Billing / Legal — Status

Branch: `feat/mascote-raposa-visual-refresh`

Última atualização: 2026-10-06.

Continuidade geral: docs/visual-refresh-handoff.md. O endpoint autenticado de criação de pedido foi ligado à API em `/api/orders`, mantendo preço e versões legais sob controle do servidor. Antes de migration/deploy, ainda é obrigatório reconciliar numeração de migrations e controle de sessão com a linha atual de produção. A branch modela billing na migration 000022, mas o histórico de produção registra outras migrations com numeração posterior/conflitante; não aplicar cegamente.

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
- [x] Endpoint autenticado de criação de pedido (`POST /api/orders`), com preço definido no servidor, status inicial `pending`, vencimento derivado da data oficial da prova e aceite transacional dos documentos vigentes de compra/privacidade.
- [ ] Vínculo comercial explícito entre módulo/preparatório e plano/oferta. Enquanto o schema não possui esse vínculo, o endpoint falha fechado se houver zero ou mais de um plano ativo; o navegador não pode escolher plano/preço.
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

## Endpoint de pedido — checkpoint 2026-10-06

`POST /api/orders` fica dentro do grupo autenticado já protegido pelo Firebase e pelo `syncUserMiddleware`.

Payload mínimo:

```json
{
  "module_id": "<uuid>",
  "accept_legal": true
}
```

O cliente **não** envia valor, moeda, status, provedor, versão dos documentos nem `plan_id`. A API:

1. resolve o usuário sincronizado pelo `firebase_uid`;
2. exige módulo ativo com `exam_date` oficial;
3. lê o preço no banco e exige exatamente um plano ativo enquanto não existir relação módulo↔oferta;
4. exige as versões ativas de `purchase_terms` e `privacy_policy`;
5. calcula o término pelo calendário oficial em `America/Recife`, preservando a semântica de `DATE` do PostgreSQL;
6. cria `purchase_orders` como `pending`;
7. grava os dois `legal_acceptances` com `order_id`, IP quando válido e user agent;
8. confirma pedido + aceites na mesma transação.

Esse fail-closed evita que um cliente escolha um plano ativo mais barato enquanto o modelo atual ainda não relaciona `modules` e `plans`. O próximo ajuste de schema deve introduzir uma oferta canônica por módulo/preparatório, mas somente depois de reconciliar a sequência real de migrations.

## Estado de release

Schema, cálculo de vencimento e rota autenticada foram criados na branch, mas **nenhuma migration foi aplicada em produção**. Não há credenciais Asaas no repositório e nenhum checkout real foi ativado. A rota depende das tabelas de billing e, portanto, não deve ser publicada antes da reconciliação/migration controlada.

## Continuidade — 2026-10-06

Regras de pagamento em `internal/billing/payment.go`: cancelamento tardio não remove compra paga; confirmação repetida não concede acesso novamente; confirmação tardia não reativa reembolso/chargeback. Reversão de disputa exige reconciliação explícita. A revogação deve atingir somente acesso cuja `source_order_id` corresponde ao pedido, preservando histórico e concessões manuais/outras compras. O futuro webhook deve autenticar, validar vínculo/valor/moeda e persistir evento, pedido e acesso em transação com bloqueio do pedido.

A criação de pedido agora está conectada à rota/banco, mas ainda sem chamada ao Asaas. O preço não vem do frontend. Como o schema atual não liga `modules` a `plans`, a rota exige exatamente um plano ativo e responde conflito se a oferta estiver ambígua. Não relaxar essa proteção para aceitar `plan_id` arbitrário do cliente.

CI da API executa teste do pacote HTTP, `go test ./internal/billing -count=1` e `go build ./cmd/api`. Próximo passo: confirmar o CI deste checkpoint, depois implementar o cliente Asaas **sandbox** a partir do `purchase_order` já persistido; em paralelo, definir os documentos jurídicos completos e reconciliar a migration antes de qualquer ambiente real. Parceiros permanecem fora do escopo.
