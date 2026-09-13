# Programa de Parceiros APROVA

## Objetivo

Criar dentro do próprio APROVA um programa nativo de parceiros/comissionados, sem depender de Hotmart, Kiwify, Eduzz ou outro sistema externo de afiliados. O parceiro deve conseguir divulgar, captar, converter e acompanhar suas próprias vendas com transparência, enquanto o APROVA registra a origem da venda, libera o acesso ao curso e controla a comissão.

A implementação deve ser totalmente aditiva: nenhum histórico atual de usuários, cursos, módulos, progresso ou acessos pode ser quebrado ou reescrito.

## Branch oficial deste workstream

`feat/programa-parceiros-aprova`

Base inicial: `feat/professor-ensino-infantil-trindade-2026-work`.

Regra: nada deste programa vai para produção antes de backend, frontend, migrations, testes e auditoria jurídica/comercial estarem concluídos.

## Decisões de negócio já aprovadas

- Nome preferencial: **Programa de Parceiros APROVA**.
- Parceiro não é um módulo de estudo; terá um **Painel do Parceiro** próprio.
- A mesma conta pode ser aluno e parceiro ao mesmo tempo.
- Não transformar `users.role` em `seller`; a condição de parceiro será independente da função de aluno/admin.
- Comissão padrão: **33%**.
- A comissão nasce apenas após venda realmente confirmada/paga.
- Durante o período legal de arrependimento de 7 dias, a comissão fica **PENDENTE**.
- Após o prazo de 7 dias, sem cancelamento/reembolso, a comissão pode passar para **DISPONÍVEL**.
- Comissão paga deve ficar registrada como **PAGA**, preservando histórico.
- Em caso de cancelamento, reembolso, fraude ou chargeback, a comissão pode ser **CANCELADA/ESTORNADA** conforme a regra jurídica aplicável.
- A força de venda é responsabilidade do parceiro: ele deve divulgar, atender, explicar o produto e levar o interessado até uma venda convertida. O APROVA não deve virar central de conversão dos leads trazidos pelos parceiros.
- O APROVA é responsável pelo produto, acesso, suporte do serviço, registro da venda e transparência das comissões.
- O parceiro não pode prometer aprovação, classificação, resultado garantido, desconto não autorizado ou informação diferente da oferta oficial.
- Os cursos específicos de edital devem poder ter data de encerramento de acesso configurável pelo administrador. Para materiais exclusivos de um concurso, a regra pretendida é disponibilização até a data da prova, com possibilidade de ajuste se o cronograma oficial mudar.

## Modelo de experiência do parceiro

### Painel do Parceiro

O menu `Parceiro APROVA` só aparece para contas habilitadas como parceiras.

O painel deve exibir de forma simples:

- código de indicação;
- link individual;
- total de leads;
- total de vendas confirmadas;
- taxa de conversão;
- valor vendido;
- comissão pendente;
- comissão disponível;
- comissão paga;
- extrato completo;
- histórico de eventos de cada comissão;
- lista dos cursos disponíveis para venda.

### Catálogo para os parceiros

O parceiro deve enxergar somente produtos comercializáveis, com:

- cargo/curso;
- município/edital;
- status (`DISPONÍVEL`, `EM BREVE`, `ENCERRADO`);
- preço vigente;
- comissão estimada de 33%;
- data limite de acesso do aluno;
- data da prova quando aplicável;
- texto pronto de divulgação;
- botão para copiar texto;
- link individual do parceiro para aquele curso;
- botão para compartilhar no WhatsApp.

O painel deve deixar claro que material de edital específico é temporário e pode encerrar na data da prova.

## Captação e atribuição

Fluxo preferencial:

1. Parceiro escolhe um curso no catálogo.
2. APROVA gera link individual, por exemplo `/r/MARIA02/professor-ensino-infantil-trindade-pe-2026`.
3. Interessado abre uma página pública mínima do APROVA.
4. A página já sabe qual parceiro e qual curso originaram o acesso.
5. Interessado informa apenas os dados necessários: nome, e-mail, WhatsApp e cargo/curso pretendido quando não estiver pré-selecionado.
6. A página mostra aviso de privacidade e registra a atribuição.
7. Após o cadastro, o usuário pode clicar em `Falar com o parceiro no WhatsApp`.
8. O WhatsApp abre com texto pré-preenchido, incluindo código do lead e curso de interesse.
9. O parceiro realiza a venda/conversão.
10. A venda só entra como confirmada quando o pagamento for validado pelo fluxo oficial do APROVA.
11. Após pagamento confirmado, o sistema libera o acesso do aluno e cria a comissão do parceiro automaticamente.

Regra de atribuição: o vínculo parceiro -> lead -> venda deve ser persistente, auditável e não depender de conversa de WhatsApp ou planilha.

## Automação de WhatsApp

Cada curso deve fornecer ao parceiro:

- texto curto para Status;
- texto para grupos;
- texto para conversa individual;
- link rastreável próprio;
- botão `Compartilhar no WhatsApp`.

Exemplo de mensagem automática do interessado para o parceiro:

`Olá! Tenho interesse no preparatório [CURSO]. Fiz meu cadastro pelo seu link. Meu código de atendimento é [LEAD_CODE]. Gostaria de concluir minha inscrição.`

O objetivo é reduzir digitação e preservar a atribuição da venda.

## Modelo de dados proposto

Criar tabelas novas, sem reaproveitar `user_modules` para função comercial.

### `partners`

- `id`
- `user_id`
- `referral_code`
- `commission_percent` (default 33.00)
- `status`
- `whatsapp`
- `created_at`
- `updated_at`

### `partner_leads`

- `id`
- `partner_id`
- `course_id`/`module_id`
- `name`
- `email`
- `phone`
- `intended_role`
- `attribution_source`
- `status`
- `created_at`

### `sales`

- `id`
- `user_id`
- `partner_id` nullable
- `lead_id` nullable
- `course_id`/`module_id`
- `amount_paid`
- `status`
- `paid_at`
- `access_ends_at`
- `created_at`

### `commissions`

- `id`
- `partner_id`
- `sale_id`
- `commission_percent`
- `commission_base_amount`
- `commission_amount`
- `status` (`PENDENTE`, `DISPONIVEL`, `PAGA`, `CANCELADA`)
- `available_at`
- `paid_at`
- `created_at`

### `commission_events`

Histórico imutável dos eventos da comissão, por exemplo:

- venda confirmada;
- comissão criada;
- período de arrependimento iniciado;
- comissão liberada;
- reembolso/cancelamento;
- comissão paga.

## Transparência

O parceiro deve conseguir ver que a pessoa indicada efetivamente comprou sem receber dados pessoais desnecessários.

Exemplo de extrato:

| Cliente | Curso | Venda | Comissão | Situação |
|---|---|---:|---:|---|
| João S. | Professor Infantil | R$ 49,90 | R$ 16,47 | PENDENTE |
| Ana M. | ACS | R$ 59,90 | R$ 19,77 | DISPONÍVEL |
| José F. | Enfermeiro | R$ 59,90 | R$ 19,77 | PAGA |

Todos os valores devem ser derivados de eventos reais do banco, nunca digitados manualmente apenas para exibição.

## Regra dos 7 dias

Importante: os 7 dias não devem ser descritos como "período de teste". A justificativa jurídica é o **direito de arrependimento** previsto no art. 49 do Código de Defesa do Consumidor para contratações realizadas fora do estabelecimento comercial, inclusive à distância.

Regra técnica proposta:

- acesso do aluno pode ser liberado após pagamento;
- `commission.status = PENDENTE` durante o prazo de arrependimento;
- `available_at = paid_at + 7 dias` como regra operacional inicial;
- após o prazo e sem pedido de cancelamento/reembolso, comissão passa a `DISPONIVEL`;
- eventual reembolso posterior juridicamente devido pode gerar estorno/cancelamento da comissão conforme termos do programa.

A redação final dos termos deve ser revisada antes de produção.

## Auditoria jurídica obrigatória antes do lançamento

O programa não deve ser considerado juridicamente aprovado apenas por documentação técnica. Antes da entrada em produção, validar pelo menos:

1. **CDC / direito de arrependimento** — art. 49 da Lei 8.078/1990.
2. **LGPD** — finalidade, minimização, base legal, transparência e direitos sobre nome, e-mail, telefone e dados de atribuição.
3. **Risco trabalhista** — a simples cláusula "sem vínculo" não elimina vínculo se a prática tiver pessoalidade, onerosidade, não eventualidade e subordinação.
4. **Representação comercial** — a Lei 4.886/1965 deve ser analisada porque atividade habitual de mediação de negócios e captação de pedidos por comissão pode caracterizar representação comercial autônoma e exigir regras próprias, inclusive registro no CORE.
5. **Tributação/comprovantes de comissão** — validar com contador como pagar pessoa física ou jurídica, retenções e documentação necessária.
6. **Publicidade** — proibir promessa de aprovação, garantia de classificação ou oferta divergente da plataforma.
7. **Termos do aluno** — preço, período de acesso, data de encerramento, política de cancelamento e ausência de promessa de aprovação.
8. **Termos do parceiro** — atribuição, comissão de 33%, quando nasce o direito à comissão, cancelamentos, pagamentos, uso de marca, responsabilidades comerciais e encerramento da parceria.

## Estrutura comercial pretendida

O parceiro deve atuar como força comercial própria:

- divulgar o material;
- prospectar interessados;
- responder dúvidas comerciais básicas usando informações oficiais do APROVA;
- conduzir o interessado até a decisão de compra;
- usar links/códigos próprios;
- não encaminhar leads frios ao APROVA esperando que a equipe converta por ele.

O APROVA deve entregar ao parceiro ferramentas que facilitem a conversão, mas não assumir a venda em seu lugar.

## Compatibilidade com usuários atuais

A implementação deve ser aditiva:

- não remover usuários;
- não alterar acessos existentes;
- não reescrever `user_modules`;
- não alterar progresso;
- não mudar quem já possui curso;
- não atribuir retroativamente indicação a vendas antigas sem registro explícito;
- novas colunas de expiração devem aceitar `NULL` para histórico/legado quando necessário.

## Plano de implementação

### Fase 0 — documentação e auditoria

- [x] Criar branch própria.
- [x] Registrar objetivo, regras e status neste README.
- [x] Definir comissão padrão em 33%.
- [x] Definir regra operacional de 7 dias como pendência de comissão.
- [ ] Fechar enquadramento jurídico do parceiro antes do lançamento.
- [ ] Definir política fiscal/contábil de pagamento das comissões.

### Fase 1 — banco

- [ ] Migrations aditivas para parceiros, leads, vendas, comissões e eventos.
- [ ] Campo/configuração de encerramento de acesso por curso/módulo.
- [ ] Índices, constraints e idempotência.
- [ ] Down migrations seguras.

### Fase 2 — backend

- [ ] Cadastro/ativação de parceiro por admin.
- [ ] Geração de código e link rastreável.
- [ ] Captação de lead público.
- [ ] Catálogo comercial disponível ao parceiro.
- [ ] Confirmação de venda/pagamento.
- [ ] Criação automática da comissão de 33%.
- [ ] Liberação automática após prazo de arrependimento.
- [ ] Extrato e eventos.
- [ ] Permissões e testes.

### Fase 3 — frontend

- [ ] Menu `Parceiro APROVA` condicional.
- [ ] Dashboard minimalista.
- [ ] Lista de cursos disponíveis.
- [ ] Copiar texto/link.
- [ ] Compartilhar via WhatsApp.
- [ ] Leads e funil.
- [ ] Vendas e comissões.
- [ ] Extrato.
- [ ] Página pública de indicação/captação.

### Fase 4 — administrativo

- [ ] Criar/ativar/desativar parceiro.
- [ ] Definir percentual individual, mantendo 33% como padrão.
- [ ] Definir produtos vendáveis.
- [ ] Definir preço e data limite de acesso.
- [ ] Confirmar pagamento/venda quando necessário.
- [ ] Marcar comissão como paga.
- [ ] Auditar histórico.

### Fase 5 — gates antes da produção

- [ ] `go build ./...`
- [ ] `go vet ./...`
- [ ] `go test ./...`
- [ ] build/test frontend.
- [ ] migration em ambiente de teste.
- [ ] teste de não regressão de usuários/acessos existentes.
- [ ] teste de atribuição de indicação.
- [ ] teste de reembolso dentro de 7 dias.
- [ ] teste de expiração do curso.
- [ ] auditoria LGPD.
- [ ] auditoria jurídica do modelo de parceria.
- [ ] autorização explícita para produção.

## Status atual

- Branch `feat/programa-parceiros-aprova` criada.
- Nenhuma migration do programa aplicada em produção.
- Nenhuma tabela de parceiro criada em produção.
- Nenhum acesso de usuário atual foi alterado.
- Arquitetura e regras de negócio em definição/documentação.
- Comissão padrão acordada: 33%.
- Regra dos 7 dias acordada como janela de pendência da comissão, sujeita à redação jurídica final.
- Catálogo para parceiros e compartilhamento via WhatsApp definidos como requisitos.
- Responsabilidade pela conversão da venda definida como pertencente ao parceiro.

## Regra de continuidade entre chats

Qualquer novo chat que assumir este workstream deve começar lendo este arquivo e o estado da branch `feat/programa-parceiros-aprova`.

Sempre atualizar este README ao concluir uma decisão relevante, migration, endpoint, tela, teste, auditoria ou deploy. O status registrado aqui é a referência oficial de continuidade do Programa de Parceiros APROVA.
