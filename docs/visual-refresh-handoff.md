# APROVA — Handoff da frente visual/comercial

Atualizado em **13/10/2026**, America/Recife. Repositório: `luandev93/aprova`. Branch: `feat/mascote-raposa-visual-refresh`.

## Regra principal

**Não refazer o visual aprovado.** Home, marca, raposa, cards, favicon, catálogo e card HU Brasil permanecem aprovados. Último visual público aprovado: `88506ddada0f9b380d3618b1f8996f178c9dcca0`, Web #118 SUCCESS.

A frente comercial/billing chegou a **RC técnico**. Nenhuma migration/deploy/credencial real foi aplicada em produção.

Baselines funcionais antes do novo preflight automatizado:

- API: Validate Support API **#60 SUCCESS**, SHA `998ebf77dff339c3caaa058349980c21475addd4`;
- Web: Validate Web **#125 SUCCESS**.

Em 13/10 foi adicionado um gate operacional novo: preflight PostgreSQL estritamente `READ ONLY` + gerador fail-closed de migration de produção. O CI dessa alteração deve estar verde antes do cutover.

## O que está pronto na branch

### Compra/oferta

- `module_offers`: uma oferta canônica por módulo ligada a `plans`;
- Admin > Planos e preços configura preço/oferta sem SQL manual;
- `GET /api/public/offers/{courseSlug}` retorna preço, prova, data concreta de término e versões legais somente se curso/módulo/oferta/plano estiverem válidos;
- página pública do preparatório mostra oferta e permite iniciar compra;
- cliente nunca envia preço/plano/moeda/status/provedor;
- `POST /api/orders` exige autenticação, `request_id` UUID idempotente, módulo, aceite e as versões legais vistas pelo cliente;
- se as versões legais mudarem antes da criação do pedido, retorna conflito e exige refresh;
- retry de rede com o mesmo `request_id` devolve o mesmo pedido em vez de duplicar compra.

### Asaas

- cliente sandbox isolado e testado;
- Checkout PIX/cartão, callbacks definidos pelo servidor;
- claim `not_started|failed → creating`; sem transação DB durante chamada HTTP externa;
- Checkout pronto é reutilizado;
- webhook protegido por `asaas-access-token`, payload limitado/hashado e idempotente por `event.id`;
- pagamento confirma acesso somente por webhook, nunca por callback visual;
- eventos de pagamento são conciliados por `externalReference`, valor exato em centavos e `provider_payment_id` único;
- refund integral e chargeback requested revogam somente a concessão daquela compra;
- refund parcial/intermediário não remove automaticamente todo o acesso;
- compra anterior ainda válida é restaurada; acesso manual permanece preservado.

### Acesso/vencimento

- `module_access_grants` registra cada concessão paga por pedido;
- tabela física de autorização: `user_module_access`;
- `user_modules` passa a ser view apenas de acessos ativos: manual/indefinido ou pago ainda não expirado;
- CI PostgreSQL 16 valida expiração e fallback de compra anterior;
- regra comercial permanece: acesso até o fim do 30º dia corrido após a data oficial da prova; remarcação oficial deve recalcular.

### Legal

Versão corrente: `2026-10-08.1`.

- Termos de Compra;
- Termos de Uso;
- Política de Privacidade;
- hashes SHA-256 verificados no CI contra o conteúdo e a migration;
- compra grava Termos de Compra + Privacidade vinculados ao pedido;
- primeiro acesso exige e grava Termos de Uso + Privacidade em transação;
- alteração de versão exige novo aceite da versão ativa.

Os textos estão tecnicamente integrados, mas **revisão jurídica e identificação do operador ainda são gate de produção**.

### Login

- fluxo de compra manda usuário não autenticado a `/login?next=...`;
- após autenticação, retorno somente para caminho interno seguro;
- Single Active Login existente/relatado em produção não foi recriado nesta branch: deve ser preservado/reconciliado a partir do schema/runtime vivo.

## Migration e preflight de produção

A migration candidata continua nomeada `000022_billing_legal_access` apenas dentro desta branch. Esse número **não será aplicado** na base viva.

Ferramentas preparadas:

- `apps/api/db/production_billing_preflight.sql`: roda em transação `READ ONLY`; falha se `schema_migrations` estiver dirty, se `user_modules` não for a tabela legada esperada, se faltarem colunas essenciais ou se objetos de billing já existirem;
- `apps/api/scripts/prepare-production-billing-migration.sh`: exige `DATABASE_URL`, executa o preflight, lê a versão viva, calcula `version + 1` e gera a migration renumerada em `/tmp/aprova-billing-production-candidate`, com `STATE.txt` e `SHA256SUMS`; não aplica migration;
- `.github/workflows/validate-support-api.yml`: valida sintaxe do preparador, simula estado limpo em versão 28 e exige geração determinística do candidato 29 no banco efêmero; isso testa o mecanismo, não afirma que produção continua em 28.

Próximo comando real no Cloud Shell, depois de backup:

```bash
export DATABASE_URL='postgresql://...'
bash apps/api/scripts/prepare-production-billing-migration.sh
```

A versão retornada pela base viva é a única fonte de verdade. Se ainda for 28/clean e o schema esperado estiver intacto, o candidato será 29. Se mudou, o script calcula o próximo número ou aborta diante de incompatibilidade.

## Próximo ponto exato

O código da branch chegou ao limite seguro sem acesso autenticado ao ambiente GCP/PostgreSQL privado. Próxima operação é o **cutover controlado**, em `docs/production-billing-cutover.md`:

1. backup verificável;
2. preflight vivo automatizado + geração do candidato canônico;
3. inspecionar diferenças de schema/Single Active Login retornadas pelo preflight e reconciliar antes de copiar o candidato para a release;
4. restaurar backup em clone/staging e validar migration + testes;
5. configurar segredos Asaas sandbox fora do repo;
6. smoke real de compra/webhook/refund/chargeback/expiração;
7. revisar preços/ofertas/datas oficiais;
8. baseline Cloud Run + revisões API/Web sem tráfego;
9. smoke das tags e canário gradual quando autorizado;
10. promoção somente após gates PASS.

Não promover direto para 100%.

## Pendências que não bloqueiam o RC comercial, mas continuam no produto

- capturas reais do tutorial;
- revisão browser/mobile abrangente;
- sons/skins aprovados ainda dependem dos binários/licenças;
- envio SMTP real de suporte deve ser smokeado no ambiente apropriado;
- quiz e demais visuais aprovados não devem ser refeitos nesta frente.

## Documentos de continuidade

- `docs/production-billing-cutover.md` — runbook de cutover/rollback/GO-NOGO;
- `docs/billing-legal-status.md` — estado técnico comercial;
- `docs/visual-refresh-release-status.md` — gates resumidos;
- `docs/visual-refresh-tasks.md` — backlog;
- `AGENTS.md` — regras da frente.
