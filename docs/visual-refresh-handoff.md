# APROVA — Handoff da frente visual/comercial

Atualizado em **13/10/2026**, America/Recife. Repositório: `luandev93/aprova`. Branch: `feat/mascote-raposa-visual-refresh`.

## Regra principal

**Não refazer o visual aprovado.** Home, marca, raposa, cards, favicon, catálogo e card HU Brasil permanecem aprovados.

## Estado atual

**Release visual/comercial publicada em produção com sucesso.**

Estado final observado após promoção gradual 5% → 25% → 50% → 100%:

- Web novo: `aprova-web-web-billing-rc` — **100%**;
- API nova: `aprova-api-billing-rc` — **100%**;
- Web health: HTTP 200;
- API `/health`: HTTP 200;
- erros 5xx na janela final: Web `0`, API `0`;
- migration viva: `29 | false`;
- acessos antes/depois preservados: `22 | 22`;
- rollback anterior continua disponível nas revisões `aprova-web-00100-nur` e `aprova-api-domain-cors-20261004`.

A migration canônica aplicada em produção é `000029_billing_legal_access`.

## Validações executadas

### Banco / acesso

- backup pré-migration verificado;
- migration 29 validada primeiro em clone restaurado;
- histórico de migrations 22–28 restaurado na branch antes do cutover;
- `user_modules` legado foi preservado como `user_module_access` + view ativa `user_modules`;
- todos os 22 acessos legados continuaram visíveis após a migration;
- `active_auth_time` foi preservado e o Single Active Login foi restaurado/testado.

### Autenticação / legal

- `/api/me` no canário: HTTP 200;
- `/api/legal/status`: HTTP 200;
- gate jurídico retornou 428 antes do aceite, conforme esperado;
- aceite de Termos de Uso + Política de Privacidade `2026-10-08.1` registrado com sucesso;
- após aceite, `/api/student/modules` voltou a HTTP 200;
- Web novo contém `/aceite` para conduzir usuários às versões legais vigentes.

### Conteúdo / progresso

Comparação stable × canary executada nos cursos acessíveis da conta de teste:

- Auxiliar Administrativo — 4 matérias, 59 aulas, 1.200 questões;
- Farmacêutico — 4 matérias, 48 aulas, 1.200 questões;
- Agente de Combate às Endemias — 4 matérias, 64 aulas, 832 questões.

As contagens de aulas concluídas e respostas salvas foram idênticas entre stable e canary.

Teste real de persistência no Auxiliar Administrativo:

- questão já respondida foi reenviada com a mesma alternativa;
- API retornou HTTP 200;
- reload do curso recuperou a resposta persistida;
- `PERSISTENCE_GATE=PASS`.

### Compatibilidade reversa

Com o banco já em schema 29, a API antiga continuou funcionando:

- `/health`: 200;
- `/api/me`: 200;
- `/api/student/modules`: 200;
- leitura integral do curso: 200;
- schema: `29|false`;
- acesso: `22|22`.

## Compra / billing

O código de billing está em produção, mas **cobrança real via Asaas ainda não está habilitada**.

Fluxo preparado:

- `module_offers` define preço/oferta no servidor;
- pedido idempotente por `request_id`;
- Checkout Asaas criado no backend;
- callback visual nunca libera acesso;
- somente webhook autenticado/idempotente confirma pagamento e concessão;
- refund integral/chargeback revogam apenas a concessão daquela compra;
- acesso manual continua preservado.

### Situação Asaas

Ainda falta:

1. conta/ambiente Asaas efetivamente configurado;
2. credenciais de sandbox/prod fora do repositório;
3. webhook real configurado;
4. smoke ponta a ponta em sandbox;
5. ativação explícita de ofertas/preços para venda.

Sem `ASAAS_API_KEY`, o backend permanece fail-closed. Atualmente não há necessidade de cobrança Asaas para liberar manualmente um usuário: recebimentos externos + concessão administrativa continuam válidos.

## Legal

Versão corrente: `2026-10-08.1`.

- Termos de Compra;
- Termos de Uso;
- Política de Privacidade;
- hashes SHA-256 verificados no CI;
- primeiro acesso exige Termos de Uso + Privacidade vigentes;
- compra futura deve registrar Termos de Compra + Privacidade vinculados ao pedido.

Revisão jurídica/identificação formal do operador permanece pendência antes de ativar venda automática.

## Próximo ponto exato

A release já está em produção. Próximos passos recomendados, nesta ordem:

1. usuário testar o site normalmente em produção, incluindo login, navegação, cursos, questões e progresso;
2. observar logs/erros pós-release;
3. configurar Asaas em sandbox sem ativar venda real;
4. smoke completo de compra/webhook/refund/chargeback;
5. revisar módulos vendáveis, preços e `exam_date` antes de publicar ofertas;
6. somente depois habilitar cobrança automática.

## Rollback preservado

Código:

- Web anterior: `aprova-web-00100-nur`;
- API anterior: `aprova-api-domain-cors-20261004`.

Banco: evitar `down` rotineiro. A migration 29 cria estruturas de billing/aceites; após dados comerciais reais, rollback de schema deve preferir forward-fix.

## Pendências gerais de produto

- capturas reais do tutorial;
- revisão browser/mobile abrangente;
- sons/skins aprovados ainda dependem dos binários/licenças;
- smoke SMTP real de suporte;
- configuração Asaas sandbox/prod;
- ofertas comerciais ainda devem permanecer desativadas até validação financeira.

## Documentos de continuidade

- `docs/production-billing-cutover.md` — histórico do cutover/rollback;
- `docs/billing-legal-status.md` — estado técnico comercial;
- `docs/visual-refresh-release-status.md` — estado resumido da release;
- `docs/visual-refresh-tasks.md` — backlog;
- `AGENTS.md` — regras da frente.


Harrison 22E — 12/11/2026: correção de apresentação das três figuras confirmadas
na mesma branch do PR #10; detalhes, verificações e limites em
`docs/harrison-22e/CORRECAO_FIGURAS_2026-11-12.md`. Produção não promovida.


Harrison 22E — implantação técnica autorizada em 12/11/2026: API/web h22-da5b0de9,
schema 35, módulo inativo/não publicado, sem carga ou concessões. Backup completo
restaurado e retido privadamente. Ativação depende da decisão do proprietário;
pendências editoriais e direitos continuam sem aprovação. Resultado e rollback:
`docs/harrison-22e/DEPLOY_TECNICO_2026-11-12.md`.
