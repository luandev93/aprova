# APROVA — Visual/Commercial Release Status

Branch: `feat/mascote-raposa-visual-refresh`. Atualizado em 13/10/2026.

## Estado geral

**PRODUÇÃO: PASS. Release visual/comercial promovida para 100% em Web e API.**

Revisões atuais:

- Web: `aprova-web-web-billing-rc` — 100%;
- API: `aprova-api-billing-rc` — 100%.

Revisões preservadas para rollback de código:

- Web anterior: `aprova-web-00100-nur`;
- API anterior: `aprova-api-domain-cors-20261004`.

## Gates concluídos

- [x] Home/identidade/cards/HU Brasil/favicons preservados conforme aprovação.
- [x] Catálogo público e páginas de preparatórios.
- [x] Preço/oferta canônica por módulo no servidor e gerenciamento no admin.
- [x] Pedido autenticado/idempotente por `request_id`.
- [x] Checkout Asaas e webhook implementados com fail-closed sem credenciais.
- [x] Webhook autenticado/idempotente; callback visual nunca libera acesso.
- [x] Refund/chargeback preservam acesso manual e restauram compra anterior válida.
- [x] Termos de Compra, Termos de Uso e Política de Privacidade versionados/hashados.
- [x] Primeiro acesso exige Termos de Uso + Privacidade vigentes.
- [x] Single Active Login restaurado e testado.
- [x] Histórico de migrations 22–28 reconciliado na branch.
- [x] Backup pré-migration verificado.
- [x] Migration `000029_billing_legal_access` validada em clone restaurado.
- [x] Migration 29 aplicada em produção: `29|false`.
- [x] Acessos legados preservados: `22|22`.
- [x] API antiga validada contra schema 29 antes da promoção.
- [x] API canário validada com autenticação real.
- [x] Gate jurídico validado antes/depois de aceite.
- [x] Leitura de cursos stable × canary comparada com sucesso.
- [x] Persistência de resposta validada no canário.
- [x] Web canário validado em `/`, `/login`, `/aceite` e `/ajuda`.
- [x] Canário coordenado 5%: 0 erros 5xx.
- [x] Canário coordenado 25%: 0 erros 5xx.
- [x] Canário coordenado 50%: 0 erros 5xx.
- [x] Promoção 100% Web/API: HTTP 200 e 0 erros 5xx na janela final.

## Conteúdo validado no rollout

Conta usada no smoke tinha acesso a:

- Auxiliar Administrativo — 4 matérias, 59 aulas, 1.200 questões;
- Farmacêutico — 4 matérias, 48 aulas, 1.200 questões;
- Agente de Combate às Endemias — 4 matérias, 64 aulas, 832 questões.

Stable e canary retornaram as mesmas contagens de conteúdo/progresso. Uma resposta já existente foi reenviada no canário e recuperada após reload com `PERSISTENCE_GATE=PASS`.

## Estado financeiro / Asaas

**Asaas real ainda NÃO está habilitado.**

Pendências antes de cobrança automática:

- [ ] configurar conta/ambiente Asaas;
- [ ] configurar `ASAAS_API_KEY`, `ASAAS_WEBHOOK_TOKEN` e callback fora do repositório;
- [ ] smoke sandbox completo de compra/webhook/duplicidade/refund/chargeback;
- [ ] revisar preços/ofertas e datas oficiais dos módulos vendáveis;
- [ ] concluir revisão jurídica/identificação formal do operador.

Sem credenciais Asaas, a integração permanece fail-closed. Liberação manual de acesso após pagamento externo continua suportada.

## Banco / rollback

Banco vivo: migration 29 limpa (`dirty=false`). Não usar `down` como rollback rotineiro. Após dados comerciais reais, preferir forward-fix.

Rollback de código permanece possível retornando 100% de tráfego às revisões anteriores registradas acima.

## Próxima fase

1. teste funcional normal do site em produção pelo operador;
2. observação pós-release de logs e experiência real;
3. configuração Asaas em sandbox;
4. smoke financeiro ponta a ponta;
5. ativação explícita de ofertas somente depois dos gates financeiros/jurídicos.
