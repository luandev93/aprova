# APROVA — Status de Release Visual/Comercial

Branch ativa: `feat/mascote-raposa-visual-refresh`  
Atualizado em: **13/10/2026**

## Estado geral

**PRODUÇÃO: PASS.** O lote visual/comercial e o hotfix administrativo foram publicados e promovidos a **100%** em Web e API.

### Revisões atuais em produção

- **API:** `aprova-api-00128-taw` — 100%
- **WEB:** `aprova-web-00115-jig` — 100%
- **Commit funcional validado:** `5d2aa116ce040f9125ed200e2f78eaee2ad29ef5`
- **CI Web:** `Validate Web #160` — SUCCESS
- **API health:** `GET /health` → `{"status":"ok"}`
- **Web:** HTTP/2 200

### Rollback de código preservado

Revisões anteriores continuam disponíveis para rollback de aplicação, sem rollback destrutivo de banco.

- Web anterior de referência: `aprova-web-web-billing-rc`
- API anterior de referência: `aprova-api-billing-rc`
- Web estável anterior adicional: `aprova-web-00100-nur`
- API estável anterior adicional: `aprova-api-domain-cors-20261004`

## Hotfix de 13/10/2026

Concluído e publicado:

- [x] restaurado o status manual de pagamento **Teste** em Acompanhamento > Alunos;
- [x] mantidos os estados **Efetuado**, **Pendente** e **Parcial**;
- [x] status administrativo de pagamento continua separado da futura verdade financeira do Asaas;
- [x] corrigido o feedback visual ao selecionar avatar;
- [x] avatar passa a refletir a seleção de forma imediata e consistente;
- [x] restaurado o CRUD administrativo de cadastros;
- [x] criação de usuário preservada;
- [x] edição de cadastro restaurada;
- [x] ativação/desativação restaurada com preservação de histórico;
- [x] exclusão definitiva restaurada com confirmação explícita;
- [x] conta administrativa protegida contra alteração/exclusão pela própria tela;
- [x] lint corrigido no carregamento inicial do CRUD;
- [x] imports de ícones incompatíveis removidos;
- [x] build Next.js concluído com sucesso.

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
- [x] Histórico de migrations 22–30 reconciliado.
- [x] Migration `000029_billing_legal_access` aplicada e limpa.
- [x] Migration `000030_quick_quiz_state` aplicada e limpa.
- [x] Acessos legados preservados durante a migração comercial/legal.
- [x] API autenticada validada após rollout.
- [x] Persistência de respostas validada.
- [x] Quiz rápido/Português com sincronização persistente entre dispositivos.
- [x] Feedback sonoro do quiz restaurado.
- [x] Hotfix administrativo validado por CI antes da promoção.
- [x] Promoção final API/Web com health 200/OK.

## Conteúdo validado em produção

Referências de conteúdo preservadas no rollout:

- Auxiliar Administrativo — 4 matérias, 59 aulas, 1.200 questões;
- Farmacêutico — 4 matérias, 48 aulas, 1.200 questões;
- Agente de Combate às Endemias — 4 matérias, 64 aulas, 832 questões.

O curso de Auxiliar Administrativo permanece publicado com 1.200 questões e distribuição pós-import validada.

## Banco de dados

Banco vivo: PostgreSQL 16.

Estado de migrations conhecido após o lote atual:

- versão: **30**
- dirty: **false**

Política de rollback:

- não usar migrations `down` como rollback rotineiro em produção;
- preferir rollback de código para revisões estáveis;
- após dados comerciais reais, preferir forward-fix para banco.

## Estado financeiro / Asaas

**Asaas real ainda NÃO está habilitado.**

Pendências antes de cobrança automática:

- [ ] configurar conta/ambiente Asaas;
- [ ] configurar `ASAAS_API_KEY`, `ASAAS_WEBHOOK_TOKEN` e callback fora do repositório;
- [ ] smoke sandbox completo de compra/webhook/duplicidade/refund/chargeback;
- [ ] revisar preços/ofertas e datas oficiais dos módulos vendáveis;
- [ ] concluir revisão jurídica/identificação formal do operador.

Sem credenciais Asaas, a integração permanece **fail-closed**. Liberação manual de acesso após pagamento externo continua suportada.

## Próxima fase

1. acompanhar uso real do site após o hotfix administrativo;
2. registrar qualquer regressão encontrada em produção;
3. continuar a configuração do Asaas apenas em sandbox;
4. executar smoke financeiro ponta a ponta;
5. ativar ofertas somente após gates financeiros e jurídicos.

## Regra de continuidade

Toda alteração significativa nesta frente deve atualizar, no mesmo ciclo:

- `README.md`;
- este arquivo de status;
- documentação de handoff relevante quando houver mudança arquitetural ou operacional.

A retomada futura deve partir desses arquivos e do HEAD da branch, sem depender do histórico do chat.


Harrison 22E — 12/11/2026: correção de apresentação das três figuras confirmadas
na mesma branch do PR #10; detalhes, verificações e limites em
`docs/harrison-22e/CORRECAO_FIGURAS_2026-11-12.md`. Produção não promovida.


Harrison 22E — implantação técnica autorizada em 12/11/2026: API/web h22-da5b0de9,
schema 35, módulo inativo/não publicado, sem carga ou concessões. Backup completo
restaurado e retido privadamente. Ativação depende da decisão do proprietário;
pendências editoriais e direitos continuam sem aprovação. Resultado e rollback:
`docs/harrison-22e/DEPLOY_TECNICO_2026-11-12.md`.
