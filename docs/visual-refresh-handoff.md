# APROVA — ponto de retomada da frente visual e comercial

Atualizado em **06/10/2026**, fuso America/Recife. Repositório privado: `luandev93/aprova`. Branch: **`feat/mascote-raposa-visual-refresh`**.

## Comece aqui

**Não refazer a home, logo, raposa, cards, favicon, catálogo ou card HU Brasil.** O visual aprovado deve ser preservado. O card HU Brasil aprovado usa outra profissional com jaleco branco e a mesma identidade visual do card PMPE.

A frente ativa agora é billing/legal. Nesta sessão foram implementados pedido autenticado, cliente Asaas sandbox, criação de Checkout por pedido com proteção contra duplicidade concorrente e webhook de Checkout autenticado/idempotente. **Não houve deploy, migration, chamada real ao Asaas nem alteração visual.**

**Último commit visual funcional aprovado:** `88506ddada0f9b380d3618b1f8996f178c9dcca0` — HU Brasil com profissional diferente de jaleco branco. Validate Web #118: **SUCCESS**.

**Baseline API/billing atual:** Validate Support API #33: **SUCCESS**. O workflow passou testes de suporte/webhook, regras de billing, configuração e `go build ./cmd/api`.

## Visual e rotas públicas já aprovados

| Área | Estado |
|---|---|
| Home pública `/` | Azul, raposa original, benefícios, cards PMPE/HU, catálogo e rodapé funcionais; não redesenhar |
| `/preparatorios` | 10 preparatórios e páginas por slug; catálogo ainda não é sincronizado automaticamente com admin |
| `/demonstracao` | Aula/questão/resultado ilustrativos; sem persistência/liberação real |
| `/ajuda` | Ajuda funcional; faltam capturas reais por tela/campo |
| `/ajuda/instalacao` | Tutorial Android/iPhone/computador/PWA entregue |
| `/termos-de-uso` | Minuta parcial `2026-10-06-draft.1`, noindex, sem aceite |
| `/concursos/hu-brasil` | Prévia editorial; cargos/vagas/datas definitivos continuam dependentes de fonte oficial |
| Cards PMPE/HU | Mesmo componente/identidade; HU com jaleco branco; aprovado |
| Favicon/PWA | Novo A em ICO/SVG/Apple/PWA + maskable; não refazer |

Catálogo atual: Auxiliar Administrativo, Médico Plantonista (Exu), Farmacêutico, GCM, Professor Ensino Infantil, Técnico de Enfermagem, Professor I Anos Iniciais, Enfermeiro, ACE e ACS. **Agente de Trânsito não faz parte desta frente.**

## Decisões permanentes

- Manter a identidade azul aprovada e só alterar visual quando houver pedido expresso.
- Conta pessoal: apenas uma sessão ativa por vez. O texto legal existe, mas esta frente não deve inventar nem substituir o controle técnico de Single Active Login já relatado em produção; reconciliar antes do release.
- Compra: acesso termina **30 dias corridos após a data oficial da prova**, com data concreta visível ao usuário e recálculo em remarcação oficial.
- Aceite deve ser versionado/hashado na compra e no primeiro acesso; checkbox local sozinho não é evidência suficiente.
- Navegador nunca define preço, moeda, status ou provedor.
- Callback/success URL do Asaas é apenas navegação e **nunca confirma pagamento**.
- Segredos Asaas somente backend/ambiente/secret manager; nenhum segredo no repositório.
- Programa de parceiros/afiliados permanece fora do escopo.
- Atualizar branch e documentação a cada alteração significativa.

## Billing — estado real da branch

### 1. Pedido autenticado

`POST /api/orders`

Payload do cliente:

```json
{
  "module_id": "<uuid>",
  "accept_legal": true
}
```

Servidor resolve usuário, módulo, `exam_date`, preço, documentos legais e vencimento. Pedido nasce `pending`; `purchase_terms` e `privacy_policy` ativos são gravados em `legal_acceptances` na mesma transação.

**Fail-closed de preço:** ainda não existe relação canônica módulo↔plano/oferta. Até reconciliar o schema, o endpoint exige exatamente um plano ativo e preço positivo. Não aceitar `plan_id` arbitrário do frontend.

### 2. Checkout Asaas sandbox

Cliente: `apps/api/internal/billing/asaas.go`.

- base sandbox `https://api-sandbox.asaas.com/v3`;
- `POST /checkouts`;
- header `access_token`;
- PIX + cartão, cobrança avulsa;
- valor derivado de centavos sem `float`;
- callbacks definidos pelo servidor;
- URL do Checkout construída a partir do ID retornado;
- corpo de erro do provedor não é propagado.

Endpoint autenticado: `POST /api/orders/{orderID}/checkout`.

Fluxo seguro:

1. valida que o pedido pertence ao usuário e está `pending`;
2. claim atômico `not_started|failed → creating` com `checkout_attempt_id`;
3. não mantém transação PostgreSQL aberta durante a chamada externa;
4. erro do provedor → `failed`, permitindo retry controlado;
5. sucesso → persiste `provider_checkout_id` e muda para `ready`;
6. checkout já `ready` é reutilizado;
7. se o Asaas criar o Checkout e a persistência local falhar, o estado permanece `creating`, bloqueando retry automático até reconciliação por `external_reference`.

Configuração opcional:

- `ASAAS_API_KEY`;
- `ASAAS_WEBHOOK_TOKEN` — obrigatório junto com a chave, 32–255 caracteres sem whitespace e distinto da API key;
- `CHECKOUT_CALLBACK_BASE_URL` absoluto.

Sem `ASAAS_API_KEY`, a integração Asaas permanece desabilitada.

### 3. Webhook Asaas

Endpoint: `POST /api/webhooks/asaas`, fora do Firebase porque é chamado pelo provedor, porém autenticado via header `asaas-access-token` e comparação em tempo constante.

Arquivo: `apps/api/internal/httpserver/asaas_webhook.go`.

Tratamento atual:

- `CHECKOUT_CREATED`: auditoria, sem liberar acesso;
- `CHECKOUT_PAID`: marca pedido pago e concede/estende `user_modules` em transação;
- `CHECKOUT_CANCELED`/`CHECKOUT_EXPIRED`: cancelam apenas pedido ainda pendente;
- eventos desconhecidos: `200 ignored`, sem efeito financeiro;
- `payment_webhook_events` garante idempotência por `(provider, provider_event_id)`;
- payload limitado a 1 MiB e hash SHA-256 persistido;
- `provider_checkout_id` + `externalReference` vinculam evento ao pedido;
- pedido é lido com `FOR UPDATE` antes da transição;
- se o pedido ainda não puder ser reconciliado, a transação inteira é revertida para permitir retry do provedor;
- acesso manual/legado e acesso pago com vencimento posterior são preservados pelo UPSERT.

Ainda não implementado: eventos de reembolso/chargeback e revogação segura correspondente.

## Migration — bloqueio crítico

A modelagem desta branch continua no arquivo `000022_billing_legal_access`, agora incluindo `checkout_state`, `checkout_attempt_id`, timestamps e índices para o fluxo de Checkout.

**Não aplicar essa migration em produção.** O histórico real informado pelo proprietário já chegou a versões posteriores/conflitantes (produção já foi reportada como versão 28). A branch histórica `claude/aprova-app-structure-build-sjjy5p` está parada em setembro e não serve como fonte canônica. Antes de qualquer migration/deploy:

1. consultar a sequência/schema vivo de produção;
2. renumerar/reconciliar a migration sem colisão;
3. reconciliar Single Active Login;
4. definir relação módulo↔oferta/preço.

## Verificações

- Web: CI #118 SUCCESS para o último visual aprovado.
- API/billing anteriores: #10–#13 SUCCESS.
- Checkout/configuração: #24 SUCCESS.
- Webhook + config + billing + build: **#33 SUCCESS**.
- O run #31 falhou somente no commit intermediário em que o webhook token passou a ser obrigatório antes de os testes de config serem atualizados; commits posteriores corrigiram isso e #33 é o baseline válido.

Limites dos testes atuais:

- sem PostgreSQL real para fluxo de billing;
- sem chamada real ao Asaas sandbox;
- sem migration aplicada;
- sem deploy Cloud Run;
- sem browser/mobile end-to-end desta frente.

## Próximos pendentes, em ordem

1. **Reconciliar schema/migrations de produção e módulo↔oferta** sem aplicar nada ainda.
2. **Testes de integração PostgreSQL**: pedido, claim concorrente de Checkout, persistência, webhook duplicado/fora de ordem e concessão de acesso.
3. **Reembolso/chargeback**: eventos de pagamento e revogação apenas do acesso cujo `source_order_id` corresponde ao pedido afetado; preservar histórico e outras concessões.
4. **Documentos legais completos**: Termos de Compra, Termos de Uso e Política de Privacidade com versões/hash; gate de primeiro acesso.
5. **Tela de compra** com data concreta de término e aceite obrigatório.
6. **Smoke test Asaas sandbox real** com segredos fora do repo.
7. Tutorial com capturas reais, browser/mobile e fluxo autenticado.
8. Sons/skins já aprovados, após arquivo/licença/hash/testes.
9. Canário somente com baseline/rollback e autorização; nunca promover diretamente 100%.

## Operação no próximo chat

1. Ler `AGENTS.md`, este handoff, `docs/billing-legal-status.md` e `docs/visual-refresh-tasks.md`.
2. Conferir HEAD remoto e último CI antes de alterar arquivos.
3. Não refazer nenhum item visual aprovado.
4. Não aplicar migration nem configurar credenciais reais sem reconciliar produção.
5. Ao alterar billing, manter preço/status no servidor, não manter transação aberta em chamada externa e não liberar acesso por callback.
6. Atualizar status/tarefas/handoff e commitar a cada alteração significativa.

## Documentos relacionados

- `docs/visual-refresh-tasks.md`
- `docs/visual-refresh-release-status.md`
- `docs/billing-legal-status.md`
- `docs/billing-legal-asaas.md`
- `docs/ui-professional-status.md`
- `docs/brand-reference-assets.md`
- `docs/brand-icons-release.md`
- `docs/hu-brasil-card-image.md`
- `docs/installation-and-account-help.md`
- `docs/public-preparations.md`
- `docs/visual-refresh-audio-assets.md`
- `docs/infra-handoff.md`
- `docs/app-handoff.md`
