# APROVA — Visual/Commercial Release Status

Branch: `feat/mascote-raposa-visual-refresh`. Atualizado em 08/10/2026.

## Estado geral

**RC técnico da frente visual/comercial: PASS. Produção: ainda NÃO aplicada.**

Baselines:

- último visual público aprovado: `88506ddada0f9b380d3618b1f8996f178c9dcca0` — Web #118 SUCCESS;
- API/billing atual: `998ebf77dff339c3caaa058349980c21475addd4` — Validate Support API #60 SUCCESS;
- Web comercial atual: Validate Web #125 SUCCESS.

## Gates concluídos

- [x] Home/identidade/cards/HU Brasil/favicons preservados conforme aprovação.
- [x] Catálogo público e páginas de preparatórios.
- [x] Preço/oferta canônica por módulo no servidor e gerenciamento no admin.
- [x] Oferta pública com preço, data da prova e data concreta do fim do acesso.
- [x] Pedido autenticado e idempotente por `request_id`.
- [x] Versões legais vistas pelo comprador validadas pelo backend antes de criar pedido.
- [x] Checkout Asaas com proteção contra concorrência/retry.
- [x] Webhook autenticado/idempotente; callback visual nunca libera acesso.
- [x] Pagamento, cancelamento, refund integral e chargeback requested modelados transacionalmente.
- [x] Refund/chargeback preservam acesso manual e restauram compra anterior válida.
- [x] Expiração efetiva aplicada pela view `user_modules`.
- [x] Termos de Compra, Termos de Uso e Política de Privacidade versionados/hashados e sincronizados no CI.
- [x] Primeiro acesso exige Termos de Uso + Privacidade vigentes.
- [x] Login retorna com segurança à página solicitada.
- [x] PostgreSQL 16 em CI aplica migrations da branch e testa semântica/fallback de acesso.
- [x] Web CI valida documentos legais, assets, quiz, lint e build.
- [x] Preflight somente leitura e runbook de cutover/rollback versionados.

## Gates obrigatórios antes de produção

- [ ] Backup verificável da base viva.
- [ ] Executar `apps/api/db/production_billing_preflight.sql` na base viva.
- [ ] Reconciliar migration `000022` com a sequência canônica real e preservar Single Active Login existente.
- [ ] Validar migration renumerada em clone/restauração do banco de produção.
- [ ] Revisão jurídica e identificação real do operador nos documentos legais.
- [ ] Configurar segredos Asaas sandbox fora do repositório.
- [ ] Smoke sandbox real completo: compra, webhook duplicado/fora de ordem, refund, chargeback, parcial, expiração e callback sem webhook.
- [ ] Revisar preços/ofertas/datas oficiais dos preparatórios liberados para venda.
- [ ] Capturar baseline das revisões/tráfego Cloud Run e comandos de rollback.
- [ ] Criar API/Web candidatas sem tráfego, smoke nas tags e canário gradual autorizado.

## Regra de release

Não aplicar a migration `000022` diretamente na produção e não promover esta branch para 100% de tráfego. O procedimento obrigatório está em `docs/production-billing-cutover.md`.

Pendências de tutorial, sons/skins e cobertura browser/mobile ampla permanecem no backlog geral; não devem ser confundidas com autorização para ignorar os gates comerciais acima.
