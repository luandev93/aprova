# APROVA — Billing / Asaas — cutover para produção

Branch de preparação: `feat/mascote-raposa-visual-refresh`.

Este runbook leva a frente comercial até canário sem assumir que a migration `000022_billing_legal_access` corresponde à sequência viva. **Não executar a migration da branch diretamente em produção.**

## 1. Gates antes de qualquer escrita

1. Confirmar HEAD da branch e CIs API/Web verdes.
2. Fazer backup lógico consistente do PostgreSQL de produção e registrar SHA-256/tamanho/local de retenção.
3. Executar **somente leitura** `apps/api/db/production_billing_preflight.sql` na base viva.
4. Confirmar `schema_migrations.version`/`dirty`, objetos existentes e se `user_modules` ainda é tabela. Produção já foi relatada anteriormente como versão 28; o valor vivo é a única fonte de verdade.
5. Comparar migrations 1..N da release canônica com a base viva. Somente depois copiar o conteúdo desta migration para o **próximo número livre**. Nunca alterar uma migration já aplicada.
6. Reconciliar o controle Single Active Login existente em produção. A cláusula legal não substitui o controle técnico.
7. Revisar juridicamente Termos de Compra, Termos de Uso e Política de Privacidade e preencher a identificação jurídica do operador (razão social/CNPJ/endereço, se aplicável). Não inventar esses dados.

### Preflight automatizado

O script abaixo **não aplica migration**. Ele roda o preflight em transação `READ ONLY`, aborta se a base estiver `dirty`, se `user_modules` não for a tabela legada esperada ou se objetos de billing já existirem; depois gera em `/tmp` a migration com o próximo número livre calculado a partir de `schema_migrations`.

```bash
cd ~/aprova

git fetch origin
git checkout feat/mascote-raposa-visual-refresh
git pull --ff-only

export DATABASE_URL='postgresql://...'
bash apps/api/scripts/prepare-production-billing-migration.sh
```

Saída esperada: diretório `/tmp/aprova-billing-production-candidate/` contendo:

- `<NEXT>_billing_legal_access.up.sql`;
- `<NEXT>_billing_legal_access.down.sql`;
- `STATE.txt` com versão viva, `dirty`, versão candidata e timestamp;
- `SHA256SUMS`.

Se a base viva ainda estiver limpa em 28, o nome gerado será `000029_billing_legal_access.*`. Isso é apenas uma consequência do estado vivo; o script não fixa 29 e recusará gerar candidato se o estado for inseguro.

## 2. Migration candidata

A migration candidata deve manter estes invariantes:

- preservar todos os registros existentes de `user_modules` ao renomear a tabela física para `user_module_access`;
- expor `user_modules` como view de autorização ativa (`access_expires_at IS NULL OR > now()`);
- `module_offers` define preço no servidor por módulo;
- documentos legais ativos são únicos por tipo e versionados/hashados;
- `purchase_orders.provider_payment_id` é único quando presente;
- `module_access_grants` mantém histórico por pedido para recompor acesso após estorno;
- webhook é idempotente por `(provider, provider_event_id)`.

Aplicar primeiro em clone/staging restaurado do backup de produção. Rodar as assertions de `apps/api/db/tests/` antes de considerar a base viva.

## 3. Configuração Asaas

Segredos somente no Secret Manager/variáveis protegidas do backend:

- `ASAAS_API_KEY`
- `ASAAS_WEBHOOK_TOKEN` (segredo próprio, diferente da API key)
- `CHECKOUT_CALLBACK_BASE_URL`

No sandbox, configurar webhook HTTPS apontando para `/api/webhooks/asaas` com o mesmo token de autenticação. Assinar somente os eventos usados/testados: Checkout criado/pago/cancelado/expirado e pagamentos confirmado/recebido/reembolsado/chargeback requested, mantendo eventos intermediários de refund/chargeback apenas para auditoria até política explícita.

## 4. Dados comerciais

No Admin > Planos e preços:

1. criar/confirmar plano ativo e preço em centavos;
2. vincular a oferta canônica ao módulo correto;
3. confirmar `exam_date` oficial do módulo;
4. consultar `/api/public/offers/<course-slug>` e conferir preço, prova, data final e versões legais;
5. não liberar oferta para módulo sem data oficial de prova.

## 5. Smoke sandbox obrigatório

Com conta de teste, executar ponta a ponta:

1. abrir preparatório público e conferir preço/data final;
2. aceitar Termos de Compra + Privacidade;
3. autenticar e confirmar retorno à compra;
4. criar pedido uma vez e abrir Checkout Asaas;
5. confirmar pagamento sandbox e verificar `purchase_orders=paid`, evento idempotente e acesso ativo;
6. repetir o mesmo webhook e confirmar ausência de segunda concessão;
7. disparar ordem fora de sequência (cancelamento depois de pago) e confirmar que acesso permanece;
8. testar refund integral e confirmar revogação apenas daquela compra, restaurando outra compra válida quando existir;
9. testar chargeback requested com o mesmo comportamento de revogação;
10. verificar que refund parcial não revoga todo o acesso;
11. verificar que retorno visual/callback sem webhook não libera acesso;
12. expirar artificialmente acesso no staging e confirmar que todas as rotas de estudo deixam de vê-lo;
13. aceitar Termos de Uso no primeiro acesso e confirmar evidência versionada no banco.

## 6. Canário Cloud Run

1. Capturar revisões e tráfego atuais de API e Web para rollback.
2. Publicar API candidata **sem tráfego** e com tag própria.
3. Smoke `/health`, oferta pública, autenticação, aceite e checkout sandbox na URL tagueada.
4. Publicar Web candidata sem substituir imediatamente a revisão estável; validar páginas públicas e login.
5. Promover pequena fração de tráfego somente após smoke. Observar erros HTTP, logs de webhook, latência e criação de pedidos.
6. Aumentar gradualmente; nunca saltar direto para 100% nesta frente comercial.

## 7. Rollback

Código: devolver tráfego às revisões API/Web registradas no baseline.

Banco: preferir migration forward-fix quando já houver transações comerciais. O `down` destrói tabelas de pedidos/aceites/eventos e não deve ser usado como rollback rotineiro depois de uma venda real. Antes da primeira venda, qualquer rollback de schema ainda exige backup verificado.

Asaas: desativar webhook/checkout pelo backend removendo ou desabilitando a configuração protegida; sem `ASAAS_API_KEY` a integração fica fail-closed.

## 8. GO / NO-GO

GO somente quando todos forem verdadeiros:

- schema vivo reconciliado e migration renumerada sem colisão;
- backup restaurável confirmado;
- CIs API/Web verdes no SHA candidato;
- hashes/versões legais sincronizados;
- identificação jurídica e revisão legal concluídas;
- Single Active Login reconciliado/testado;
- secrets sandbox/prod configurados fora do repositório;
- smoke sandbox completo PASS;
- ofertas/preços/datas oficiais revisados;
- baseline e comandos de rollback registrados;
- canário autorizado.

Até lá a branch está em **release candidate técnico**, não em produção.
