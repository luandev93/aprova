# Programa de Parceiros APROVA

## Objetivo

Criar dentro do próprio APROVA um programa nativo de parceiros/comissionados, sem depender de Hotmart, Kiwify, Eduzz ou sistema externo de afiliados. O parceiro deve divulgar, captar, converter e acompanhar suas próprias vendas; o APROVA registra a origem da venda, libera o acesso ao curso, controla comissões e mantém trilha de auditoria.

A implementação deve ser **aditiva**: nenhum histórico atual de usuários, cursos, módulos, progresso ou acessos pode ser quebrado, reescrito ou atribuído retroativamente sem registro explícito.

## Branch oficial

`feat/programa-parceiros-aprova`

Base inicial: `feat/professor-ensino-infantil-trindade-2026-work`.

Nada deste programa vai para produção antes de backend, frontend, migrations, testes, não regressão e auditoria jurídica/comercial estarem concluídos.

## Terminologia

Nome de produto e interface: **Programa de Parceiros APROVA**.

No painel administrativo: **Parceiros**.

No painel do usuário habilitado: **Parceiro APROVA**.

Evitar usar `seller` como `users.role`. A mesma conta pode ser aluno e parceiro ao mesmo tempo. A condição de parceiro será independente da função de aluno/admin.

`Afiliado` pode aparecer apenas como termo explicativo/comercial quando necessário; não será usado como tentativa de definir o enquadramento jurídico da relação.

## Decisões de negócio aprovadas

- Comissão padrão: **33%**.
- Comissão nasce apenas de venda realmente confirmada/paga.
- Comissão fica `PENDENTE` durante a janela operacional de 7 dias associada ao direito de arrependimento aplicável à contratação a distância.
- Após a janela, sem cancelamento/reembolso, pode passar para `DISPONIVEL`.
- Estados mínimos: `PENDENTE`, `DISPONIVEL`, `PAGA`, `CANCELADA`.
- Fraude, cancelamento, reembolso ou chargeback podem cancelar/estornar comissão conforme os termos e a lei aplicável.
- A força de venda é do parceiro: ele divulga, atende, explica a oferta oficial e conduz o interessado até a compra. O APROVA não deve funcionar como equipe de fechamento de lead frio encaminhado pelo parceiro.
- O APROVA é responsável pelo produto, plataforma, conteúdo pedagógico, acesso, suporte do serviço, registro da venda e transparência das comissões.
- O parceiro é responsável pelas próprias declarações e práticas comerciais. Não pode prometer aprovação/classificação, inventar benefício, conceder desconto não autorizado ou alterar escopo/preço/condições.
- Cursos específicos de edital terão data de encerramento de acesso configurável. Regra pretendida: acesso até a data da prova, com possibilidade de ajuste se o cronograma oficial mudar.
- Produtos, preços, comissões, datas e textos de divulgação exibidos ao parceiro devem vir do APROVA, reduzindo informação divergente.

## Separação entre aluno e parceiro

O fluxo atual de criação/liberação de acesso do aluno permanece separado.

`user_modules` continua controlando **acesso a conteúdo**.

O Programa de Parceiros terá tabelas e permissões próprias. Não usar módulo de curso para representar parceiro.

Um usuário pode simultaneamente:

- ter cursos liberados como aluno;
- ser parceiro habilitado;
- ter acesso ao Painel do Parceiro.

## Painel do Parceiro

O menu `Parceiro APROVA` só aparece para contas habilitadas.

### Resumo

- código de indicação;
- link individual;
- leads captados;
- vendas confirmadas;
- taxa de conversão;
- valor total vendido;
- comissão pendente;
- comissão disponível;
- comissão paga;
- extrato e histórico de eventos.

### Catálogo comercial

O parceiro deve enxergar os cursos que pode vender, com:

- cargo/curso;
- município/edital;
- status (`DISPONIVEL`, `EM_BREVE`, `ENCERRADO`);
- preço vigente;
- comissão estimada de 33%;
- data da prova quando aplicável;
- data limite de acesso;
- resumo comercial oficial;
- texto pronto para Status;
- texto pronto para grupos;
- texto de conversa individual;
- botão `Copiar texto`;
- link individual para o produto;
- botão `Compartilhar no WhatsApp`.

O parceiro não deve precisar montar a própria oferta do zero.

## Painel administrativo — Parceiros

Criar uma área de mesmo nível funcional das telas administrativas atuais, mas separada de `Acessos`/liberação de aluno.

Sugestão de navegação:

```text
Admin
├── Visão geral
├── Cursos
├── Planos
├── Acessos
└── Parceiros
    ├── Visão geral
    ├── Cadastrar parceiro
    ├── Parceiros ativos
    ├── Leads
    ├── Vendas
    ├── Comissões
    ├── Materiais de divulgação
    └── Termos / auditoria
```

### Cadastrar parceiro

O admin deve conseguir criar/habilitar parceiro informando, no mínimo:

- usuário/e-mail;
- nome;
- WhatsApp;
- código de indicação único;
- comissão (default 33%);
- status (`ATIVO`, `SUSPENSO`, `ENCERRADO`);
- data de início;
- observação administrativa opcional.

A ativação do parceiro não deve alterar seus acessos como aluno.

### Visão individual do parceiro no admin

Ao abrir um parceiro, mostrar:

- identificação e status;
- código/link;
- produtos habilitados;
- quantidade de leads;
- quantidade de compradores;
- conversão;
- valor bruto vendido;
- comissão pendente/disponível/paga;
- alunos/vendas atribuídos;
- linha do tempo de cada venda/comissão;
- aceite da versão atual dos Termos do Parceiro;
- ações administrativas auditáveis.

### Visão geral do programa no admin

Indicadores mínimos:

- parceiros ativos;
- leads no período;
- vendas por parceiro;
- conversão por parceiro;
- receita atribuída a parceiros;
- comissão gerada;
- comissão disponível;
- comissão paga;
- cancelamentos/reembolsos;
- ranking comercial apenas como métrica, sem criar obrigação/meta trabalhista automática.

## Material para recrutar possíveis parceiros

O admin deve ter uma área **Materiais de divulgação** com material pronto para encaminhar a candidatos a parceiro.

### Kit de convite ao parceiro

Gerar/copiar uma apresentação curta contendo:

- o que é o APROVA;
- como funciona o Programa de Parceiros;
- comissão padrão de 33%;
- venda rastreada pelo sistema;
- painel transparente de vendas/comissões;
- catálogo de cursos disponíveis;
- responsabilidade do parceiro pela prospecção e conversão;
- quando a comissão fica disponível;
- regras básicas de publicidade;
- chamada para cadastro/adesão.

O admin deve poder:

- copiar texto curto de convite;
- copiar texto completo;
- compartilhar no WhatsApp;
- gerar link de convite/cadastro do parceiro;
- visualizar a versão atual dos Termos do Parceiro antes de enviar.

## Captação e atribuição

Fluxo preferencial:

1. Parceiro escolhe um curso no catálogo.
2. APROVA gera link individual, por exemplo `/r/MARIA02/professor-ensino-infantil-trindade-pe-2026`.
3. Interessado abre página pública mínima do APROVA.
4. Página já conhece parceiro e curso de origem.
5. Interessado informa somente os dados necessários, como nome, e-mail, WhatsApp e cargo/curso quando não estiver pré-selecionado.
6. Página informa o tratamento de dados e registra a atribuição.
7. Interessado pode clicar `Falar com o parceiro no WhatsApp`.
8. WhatsApp abre com texto pré-preenchido, curso e código do lead.
9. Parceiro conduz a conversão.
10. Venda só é confirmada quando o pagamento for validado pelo fluxo oficial do APROVA.
11. Pagamento confirmado vincula aluno, curso, parceiro, venda e comissão.

O vínculo `parceiro -> lead -> venda` deve ser persistente e auditável, não dependente de planilha ou conversa de WhatsApp.

Exemplo de mensagem automática:

`Olá! Tenho interesse no preparatório [CURSO]. Fiz meu cadastro pelo seu link. Meu código de atendimento é [LEAD_CODE]. Gostaria de concluir minha inscrição.`

## Modelo de dados proposto

Criar tabelas novas; não reaproveitar `user_modules` para função comercial.

### `partners`

- `id`
- `user_id`
- `referral_code`
- `commission_percent` default `33.00`
- `status`
- `whatsapp`
- `created_at`
- `updated_at`

### `partner_products`

Relaciona quais produtos/cursos cada parceiro pode vender quando houver restrição específica.

### `partner_leads`

- `id`
- `partner_id`
- `course_id`/produto
- `name`
- `email`
- `phone`
- `intended_role`
- `lead_code`
- `attribution_source`
- `status`
- `created_at`

### `sales`

- `id`
- `user_id`
- `partner_id` nullable
- `lead_id` nullable
- `course_id`/produto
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
- `status`
- `available_at`
- `paid_at`
- `created_at`

### `commission_events`

Histórico imutável de venda confirmada, comissão criada, janela de pendência, liberação, cancelamento/reembolso e pagamento.

### `legal_documents`

- `id`
- `document_type` (`STUDENT_TERMS`, `PRIVACY_NOTICE`, `PARTNER_TERMS`)
- `version`
- `title`
- `content`
- `content_hash`
- `published_at`
- `active`
- `created_at`

### `legal_acceptances`

- `id`
- `user_id`
- `legal_document_id`
- `accepted_at`
- `acceptance_method`
- evidências técnicas estritamente necessárias e previstas na política de privacidade;
- `created_at`.

Nunca sobrescrever aceite histórico quando o documento mudar. Nova versão = novo registro de aceite quando exigido.

## Transparência da comissão

O parceiro deve enxergar que a indicação virou compra sem receber mais dados pessoais do que o necessário.

Exemplo:

| Cliente | Curso | Venda | Comissão | Situação |
|---|---|---:|---:|---|
| João S. | Professor Infantil | R$ 49,90 | R$ 16,47 | PENDENTE |
| Ana M. | ACS | R$ 59,90 | R$ 19,77 | DISPONIVEL |
| José F. | Enfermeiro | R$ 59,90 | R$ 19,77 | PAGA |

Todos os valores exibidos devem ser derivados de eventos reais do banco.

## Regra dos 7 dias

Os 7 dias não serão descritos como `período de teste`. A referência jurídica a ser validada é o direito de arrependimento em contratação a distância.

Regra operacional pretendida:

- aluno pode receber acesso após pagamento;
- comissão fica `PENDENTE` durante a janela de 7 dias;
- `available_at` será calculado conforme a regra jurídica adotada e o marco inicial correto;
- sem cancelamento/reembolso, comissão passa para `DISPONIVEL`;
- reembolso/estorno aplicável atualiza a comissão com evento auditável.

A redação e o cálculo finais precisam de validação jurídica antes da produção.

## Termos do aluno

No primeiro acesso sujeito à versão vigente, o aluno deve visualizar e aceitar os Termos de Uso/Contratação antes de entrar no conteúdo contratado.

Fluxo:

1. usuário autentica;
2. backend verifica termo ativo aplicável ainda não aceito;
3. frontend mostra resumo objetivo e acesso ao texto integral;
4. aceite não vem pré-marcado;
5. backend grava versão exata, hash, data/hora e evidência de aceite permitida;
6. acesso normal é liberado;
7. nova versão material pode exigir novo aceite.

Conteúdo mínimo:

- identificação do fornecedor;
- curso/cargo/edital atendido;
- o que está e não está incluído;
- preço/condição de contratação;
- duração e data limite do acesso;
- tratamento de alteração da data da prova;
- ausência de garantia de aprovação/classificação;
- política de atualização/correção;
- suporte;
- cancelamento/reembolso e canal para exercício de direitos;
- privacidade;
- propriedade intelectual e uso da conta.

**Não esconder cláusulas relevantes em letras miúdas.** Direitos do consumidor, duração do acesso, cancelamento e limitações relevantes devem ser legíveis e acessíveis. A tela pode ser minimalista com resumo + texto integral, mas o aceite precisa ser informado e inequívoco.

## Termos do parceiro

Antes de usar o Painel do Parceiro, o parceiro deve aceitar Termos do Programa de Parceiros APROVA, versionados e registrados.

Conteúdo mínimo:

- comissão padrão de 33% e base de cálculo;
- quando nasce e quando fica disponível a comissão;
- cancelamentos, fraude, chargeback e estornos;
- responsabilidade do parceiro por prospecção, atendimento comercial e conversão;
- proibição de promessa de aprovação/resultado;
- proibição de alterar oferta/preço/escopo sem autorização;
- uso de marca e materiais oficiais;
- obrigação de utilizar mecanismos oficiais de atribuição;
- regras de pagamento e documentação fiscal;
- confidencialidade e proteção de dados;
- suspensão/encerramento;
- inexistência de exclusividade ou subordinação automática, sujeita à auditoria do modelo real.

### Responsabilidade sobre o material

A redação pretendida deve separar responsabilidades sem criar exoneração ilícita:

- APROVA responde pela elaboração, hospedagem, atualização, suporte técnico e conteúdo pedagógico do produto;
- parceiro não é autor do material e não pode alterá-lo;
- parceiro responde por suas próprias promessas, informações comerciais divergentes, uso indevido de marca ou tratamento indevido de dados;
- reclamação sobre conteúdo/plataforma deve ser encaminhada ao APROVA.

## Auditoria jurídica obrigatória

Antes do lançamento, validar com profissional habilitado pelo menos:

1. CDC: informação clara, contrato de adesão, direito de arrependimento e política de reembolso.
2. LGPD: finalidade, necessidade, transparência, segurança e compartilhamento mínimo de dados entre APROVA e parceiro.
3. Enquadramento do parceiro: risco trabalhista e risco de caracterização como representação comercial autônoma.
4. Lei de Representação Comercial: impactos sobre comissão, pagamento, registro no CORE e regras contratuais caso o modelo se enquadre.
5. Tributação/comprovantes: pagamento a PF/PJ, retenções e documentação.
6. Publicidade: proibição de afirmações enganosas e promessas de aprovação.
7. Termos do aluno e do parceiro.
8. Evidência eletrônica de aceite e retenção de histórico.

## Compatibilidade com usuários atuais

- não remover usuários;
- não alterar acessos existentes;
- não reescrever `user_modules`;
- não alterar progresso;
- não mudar quem já possui curso;
- não atribuir retroativamente parceiro a venda antiga sem registro explícito;
- campos novos de expiração devem aceitar `NULL` para legado quando necessário.

## Plano de implementação

### Fase 0 — documentação e auditoria

- [x] Criar branch própria.
- [x] Criar README oficial de continuidade.
- [x] Comissão padrão 33%.
- [x] Definir painel separado para parceiro.
- [x] Definir catálogo comercial e WhatsApp.
- [x] Definir área administrativa de Parceiros.
- [x] Definir necessidade de Termos do Aluno e Termos do Parceiro versionados.
- [ ] Fechar auditoria jurídica do enquadramento do parceiro.
- [ ] Fechar política fiscal/contábil de comissões.
- [ ] Aprovar textos jurídicos finais.

### Fase 1 — banco

- [ ] migrations aditivas para parceiros, produtos, leads, vendas, comissões e eventos;
- [ ] documentos jurídicos e aceites versionados;
- [ ] configuração de data limite de acesso;
- [ ] índices, constraints e down migrations seguras.

### Fase 2 — backend

- [ ] CRUD administrativo de parceiros;
- [ ] geração de código/link;
- [ ] catálogo comercial;
- [ ] captação pública de lead;
- [ ] atribuição persistente;
- [ ] venda/pagamento;
- [ ] comissão automática 33%;
- [ ] transição de status da comissão;
- [ ] extrato/eventos;
- [ ] endpoints de documentos/aceites;
- [ ] métricas administrativas.

### Fase 3 — frontend

- [ ] menu `Parceiro APROVA` condicional;
- [ ] dashboard do parceiro;
- [ ] catálogo + copiar/WhatsApp;
- [ ] leads/vendas/comissões/extrato;
- [ ] página pública de indicação;
- [ ] gate de aceite do aluno;
- [ ] gate de aceite do parceiro;
- [ ] admin `/partners` com visão geral, cadastro e detalhes;
- [ ] material de recrutamento de parceiros no admin.

### Fase 4 — gates

- [ ] `go build ./...`;
- [ ] `go vet ./...`;
- [ ] `go test ./...`;
- [ ] build/test frontend;
- [ ] migration em ambiente de teste;
- [ ] não regressão de usuários/acessos;
- [ ] teste de atribuição;
- [ ] teste de venda/comissão/reembolso;
- [ ] teste de expiração;
- [ ] teste de versão/aceite de termos;
- [ ] auditoria LGPD/jurídica;
- [ ] autorização explícita para produção.

## Status atual

- Branch `feat/programa-parceiros-aprova` criada.
- Documentação consolidada nesta branch.
- Nenhuma migration do programa aplicada em produção.
- Nenhuma tabela de parceiro criada em produção.
- Nenhum usuário/acesso atual alterado.
- Comissão padrão definida: 33%.
- Janela operacional de 7 dias definida como pendência de comissão, sujeita à validação jurídica do marco e do enquadramento.
- Painel do Parceiro, catálogo comercial, WhatsApp e atribuição definidos como requisitos.
- Área administrativa `Parceiros` definida como requisito separado de `Acessos`.
- Kit/material de recrutamento de parceiros definido como requisito do admin.
- Termos do Aluno e Termos do Parceiro versionados e com aceite auditável definidos como requisito.
- Próximo passo técnico: desenhar migrations aditivas e contratos de API antes de alterar frontend ou produção.

## Regra de continuidade entre chats

Qualquer novo chat que assumir este workstream deve começar lendo este arquivo e o estado da branch `feat/programa-parceiros-aprova`.

Sempre atualizar este README ao concluir decisão relevante, migration, endpoint, tela, teste, auditoria ou deploy. Este arquivo é a referência oficial de continuidade do Programa de Parceiros APROVA.
