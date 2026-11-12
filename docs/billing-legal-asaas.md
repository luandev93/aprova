# APROVA — Pagamento, aceite legal e acesso temporário

## Escopo atual

Esta frente cobre compra direta do preparatório, aceite legal, pagamento intermediado pelo Asaas, liberação automática e expiração do acesso. O programa de parceiros/afiliados fica explicitamente fora deste escopo e será tratado em outro momento.

## Regra comercial central

O acesso comprado é temporário.

**Regra oficial:** `access_expires_at = exam_date + 30 dias corridos`.

A data concreta de término deve ser exibida ao usuário antes da compra. Evitar a expressão vaga "um mês após a prova"; usar sempre a data calculada e a regra de 30 dias corridos.

Se a data oficial da prova for remarcada, o prazo de acesso correspondente deve ser recalculado a partir da nova data oficial, desde que o acesso ainda esteja vinculado ao mesmo certame/cargo.

Acesso legado ou concedido manualmente pode permanecer com `access_expires_at = NULL` até migração administrativa específica. A nova compra paga deve sempre possuir vencimento explícito.

## Fluxo de compra

1. Usuário autenticado escolhe um preparatório/módulo.
2. O APROVA carrega a data oficial da prova e calcula `exam_date + 30 dias`.
3. A tela de compra mostra produto, valor e data exata de término do acesso.
4. Antes de iniciar o checkout, o usuário aceita os Termos de Compra e a Política de Privacidade vigentes.
5. O APROVA registra o aceite com versão/hash do documento e cria um `purchase_order` em `pending`.
6. O backend cria o checkout no Asaas usando `external_reference = purchase_order.id` ou identificador derivado não ambíguo.
7. O navegador é redirecionado ao checkout hospedado do Asaas.
8. O retorno visual do checkout nunca libera acesso por si só.
9. O webhook autenticado do Asaas é a origem para confirmação do pagamento.
10. Ao receber evento de pagamento confirmado, a API processa o evento de forma idempotente, marca o pedido como `paid` e cria/atualiza `user_modules` com o vencimento já calculado.
11. Estorno, cancelamento ou chargeback deve atualizar o pedido e aplicar a política de acesso definida para o evento.

## Dados que o APROVA não deve armazenar

Não armazenar número de cartão, CVV, validade do cartão, token de cartão exposto ao frontend nem credenciais financeiras do cliente.

O APROVA armazena apenas os dados mínimos necessários para o vínculo da compra e auditoria: usuário, módulo, valor, moeda, status, referências externas do provedor, vencimento do acesso, timestamps, eventos processados e comprovantes de aceite legal.

## Aceites legais

### Antes da compra

Checkbox obrigatória, desmarcada por padrão:

> Li e aceito os Termos de Compra e Uso e declaro estar ciente de que o acesso ao preparatório é temporário, encerrando-se na data informada nesta página, correspondente a 30 dias corridos após a data oficial da prova, ressalvada eventual remarcação oficial do certame.

A interface deve mostrar links para os documentos e a data concreta do fim do acesso antes do botão de pagamento.

### Primeiro acesso à plataforma

Se o usuário ainda não tiver aceitado a versão vigente dos Termos de Uso da Plataforma e da Política de Privacidade, bloquear o Dashboard com um gate simples de aceite.

Texto-base:

> Para continuar no APROVA, leia e aceite os Termos de Uso da Plataforma e a Política de Privacidade vigentes.

Ações: `Aceitar e continuar` e `Sair`.

### Conta pessoal e sessão única — regra definida em 2026-10-06

Cada conta é pessoal e intransferível e admite somente uma sessão de login ativa por vez. Dois logins simultâneos, inclusive em dispositivos ou navegadores diferentes, não são permitidos. Instalação PWA e atalhos não concedem outra sessão. O aluno pode alternar dispositivos encerrando a sessão anterior.

A cláusula autorizada pelo proprietário está na minuta `apps/web/src/lib/platform-use-terms.ts`, versão `2026-10-06-draft.1`, disponível em `/termos-de-uso` e explicada em `/ajuda/instalacao#acesso`. A página identifica explicitamente a minuta; ela não constitui os Termos de Uso completos e não registra aceite.

Na futura compra e no primeiro acesso, o documento completo deve conter a cláusula de sessão única, com versão e hash registrados no aceite. Mostrar também, junto à caixa de aceite: **Conta pessoal: apenas uma sessão de login ativa por vez.** Instalar ou abrir outro navegador não deve contornar o controle no servidor. Validar a integração com o controle já usado em produção antes do canário; esta alteração de texto não implementa nem testa o bloqueio técnico de sessões.

### Evidência do aceite

Registrar no mínimo:

- `user_id`;
- documento e versão;
- hash SHA-256 do conteúdo publicado;
- contexto do aceite (`purchase`, `first_access` ou `policy_update`);
- `order_id` quando aplicável;
- data/hora;
- IP quando disponível;
- user agent quando disponível.

Nunca substituir uma versão já aceita: publicar nova versão e exigir novo aceite somente quando necessário.

## Estrutura de dados

A migration `000022_billing_legal_access` cria:

- `legal_documents`;
- `legal_acceptances`;
- `purchase_orders`;
- `payment_webhook_events`;
- `user_modules.access_expires_at`;
- `user_modules.source_order_id`.

`payment_webhook_events` usa chave única por provedor/evento para garantir idempotência. O payload bruto não precisa ser armazenado; o hash permite auditoria técnica sem aumentar a retenção de dados desnecessários.

## Regras de segurança

- segredo/API key do Asaas somente no backend;
- token de autenticação do webhook somente em variável de ambiente/secret manager;
- nunca confiar em `successUrl` para liberar acesso;
- validar assinatura/token do webhook antes de processar;
- processar eventos em transação;
- garantir idempotência antes de alterar acesso;
- não registrar segredo, cartão ou payload sensível em logs;
- checkout e webhook devem trabalhar com ambiente sandbox antes do canário de produção.

## Estados do pedido

`pending` → aguardando confirmação.

`paid` → pagamento confirmado e acesso liberado.

`canceled` → compra cancelada antes da liquidação ou por regra operacional.

`refunded` → valor devolvido.

`chargeback` → contestação/chargeback informado pelo provedor.

A política exata de suspensão em `refunded` e `chargeback` deve ser aplicada no serviço de billing, sem exclusão do histórico acadêmico do aluno.

## Documentos jurídicos a publicar

1. **Termos de Compra/Contratação** — preço, produto, duração, data final, pagamento, arrependimento/cancelamento, reembolso, indisponibilidade e suporte.
2. **Termos de Uso da Plataforma** — conta pessoal, proibição de compartilhamento, propriedade intelectual, uso aceitável, suspensão e disponibilidade do serviço.
3. **Política de Privacidade** — dados tratados, finalidades, bases legais, operadores/fornecedores, retenção, direitos do titular e contato.

Os textos desta documentação são base técnica/produtiva e devem passar por revisão jurídica antes da publicação comercial.

## Ordem de implementação

- [x] Definir regra de expiração em 30 dias corridos após a prova.
- [x] Criar schema de pedidos, eventos, documentos e aceites.
- [ ] Implementar serviço de cálculo de vencimento com base em `modules.exam_date`.
- [ ] Implementar criação de pedido autenticado.
- [ ] Implementar cliente Asaas em sandbox.
- [ ] Implementar endpoint de webhook idempotente.
- [ ] Liberar/atualizar `user_modules` somente após confirmação do pagamento.
- [ ] Implementar eventos de reembolso/chargeback.
- [ ] Criar tela de compra com aceite obrigatório e data exata de expiração.
- [ ] Criar gate de primeiro acesso para termos vigentes.
- [ ] Publicar versões iniciais dos três documentos jurídicos.
- [ ] Adicionar testes unitários e de integração.
- [ ] Executar smoke test sandbox.
- [ ] Somente depois preparar canário; não alterar produção diretamente.
