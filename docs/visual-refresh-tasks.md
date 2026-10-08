# APROVA — tarefas da frente visual/comercial

Branch: `feat/mascote-raposa-visual-refresh`. Atualizado em 08/10/2026. Implementado significa salvo/validado na branch, não publicado em produção.

## Entregue

- [x] Visual público aprovado preservado: home, marca, raposa, cards, HU Brasil, catálogo e favicons.
- [x] Admin de planos/preços + oferta canônica por preparatório (`module_offers`).
- [x] Oferta pública com preço, prova, fim do acesso e versões legais.
- [x] Tela pública de compra e retorno pós-login.
- [x] Pedido autenticado, idempotente e fail-closed para preço/versão legal.
- [x] Cliente/Checkout Asaas e retry concorrente seguro.
- [x] Webhook autenticado/idempotente.
- [x] Concessão, vencimento, refund integral e chargeback por compra; preservação de acesso manual e fallback para compra anterior válida.
- [x] Termos de Compra, Termos de Uso e Política de Privacidade versionados/hashados.
- [x] Aceite na compra e no primeiro acesso.
- [x] PostgreSQL 16 no CI + testes de expiração/recomposição.
- [x] Validate Support API #60 SUCCESS.
- [x] Validate Web #125 SUCCESS.
- [x] Preflight somente leitura e runbook de produção/rollback.
- [x] Handoff/status atualizados para continuidade.

## Backlog obrigatório antes de GO

- [ ] Backup real e `production_billing_preflight.sql` na base de produção.
- [ ] Reconciliar/renumerar migration da branch contra `schema_migrations` vivo; preservar Single Active Login real.
- [ ] Testar migration candidata em clone restaurado do backup.
- [ ] Revisão jurídica + identificação real do operador nos documentos legais.
- [ ] Configurar Asaas sandbox via Secret Manager/ambiente e executar smoke ponta a ponta.
- [ ] Confirmar ofertas/preços/datas oficiais que serão vendidos.
- [ ] Registrar baseline/rollback Cloud Run.
- [ ] Criar revisões canário API/Web sem tráfego, smoke nas tags e promover gradualmente somente após autorização.

## Backlog geral não crítico para o RC comercial

- capturas reais no tutorial;
- revisão browser/mobile ampliada;
- sons/skins finais com binários/licenças;
- smoke SMTP real do suporte;
- persistência backend futura do Quiz de Português entre dispositivos.

Parceiros/afiliados continuam fora do escopo. **Nenhum deploy, migration de produção ou chamada real ao Asaas foi executado nesta frente.**

Runbook de cutover: `docs/production-billing-cutover.md`.
