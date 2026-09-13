# Programa de Parceiros APROVA

## Estado oficial

Branch de desenvolvimento: `feat/programa-parceiros-aprova`.

A implementação é aditiva. Não alterar acessos, progresso, cursos ou usuários já existentes. **Nenhuma migration desta feature deve ser aplicada em produção e nenhum deploy deve ser realizado sem autorização explícita.**

## Objetivo do MVP

Criar uma área comercial simples para parceiros do APROVA, permitindo:

- consultar preparatórios disponíveis a pronta entrega;
- oferecer cargos ainda não disponíveis sob encomenda, com prazo de **até 48 horas contado a partir do envio do comprovante de pagamento**;
- gerar cupom pessoal de **10% de desconto**;
- consultar informações oficiais do Concurso Público de Trindade/PE;
- localizar o melhor cargo para um potencial cliente;
- gerar e compartilhar material de divulgação por cargo;
- apresentar de forma detalhada as funcionalidades reais do APROVA;
- responder dúvidas frequentes de potenciais compradores por meio de FAQ;
- disponibilizar os dados oficiais de pagamento PIX do APROVA ao parceiro;
- acompanhar indicações pendentes e deferidas;
- preparar aceite versionado dos Termos de Uso, Política de Privacidade e Termos do Parceiro.

## Regras comerciais já definidas

- valor padrão atual do preparatório: **R$ 150,00**;
- cupom pessoal do parceiro: **10%**, resultando em **R$ 135,00** quando aplicável;
- forma de pagamento ativa no MVP: **PIX direto para o APROVA**;
- após o pagamento, o cliente deve enviar o comprovante;
- curso publicado no catálogo: pronta entrega;
- cargo ainda indisponível: pode ser oferecido sob encomenda;
- para curso sob encomenda, o prazo é de **até 48 horas e começa a contar a partir do envio do comprovante de pagamento pelo cliente**;
- não usar a expressão "48h após confirmação do pagamento" como marco inicial;
- acesso ao preparatório: **até 31 de dezembro do ano correspondente ao concurso**;
- para o Concurso de Trindade/PE 2026, o acesso vai até **31/12/2026**;
- cartão de crédito está planejado para uma fase posterior, preferencialmente por checkout hospedado do **Asaas**, e **não deve ser oferecido enquanto a integração não estiver ativa**;
- o APROVA não promete aprovação, classificação, convocação ou nomeação.

## Configuração comercial central

Arquivo:

- `apps/web/src/data/commercial-config.ts`

Esse arquivo concentra preço, desconto, prazo de acesso e dados PIX usados pelas interfaces comerciais. O objetivo é evitar repetir valores em vários componentes e reduzir inconsistências futuras.

Dados de pagamento atuais:

- forma: **PIX**;
- titular: **LUAN DELMONDES FEITOSA**;
- tipo: **chave aleatória**;
- chave: `7e69bd3a-5ee3-4d89-8084-f22fd95381cf`;
- cartão: `PLANEJADO` via Asaas, ainda desativado.

A chave PIX acima é um dado comercial destinado a ser compartilhado com compradores. Ela é diferente da `pix_key` cadastrada no perfil de cada parceiro, que deve permanecer reservada para futuros repasses/comissões ao parceiro.

## Cadastro e autenticação do parceiro

Tela administrativa: `/admin/partners`.

Campos: nome, celular, login/e-mail, senha e chave PIX opcional. O cadastro é editável. A autenticação usa Firebase Auth; a senha não é armazenada no PostgreSQL do APROVA.

## Área do parceiro — `/parceiro`

### 1. Cupom pessoal

O parceiro pode gerar um único cupom pessoal com desconto fixo de **10%**.

- código criado automaticamente a partir do primeiro nome;
- exemplo: `Luan` → `LUAN10`;
- acentos e caracteres especiais são normalizados;
- colisões geram variação automática, por exemplo `LUAN10-2`;
- o percentual não é editável pelo parceiro;
- o código permanece vinculado ao parceiro;
- botão de cópia rápida disponível no painel.

A geração e o vínculo estão implementados. A aplicação financeira do cupom no checkout ainda depende do futuro fluxo de venda/pagamento.

### 2. Dados para pagamento

Componente:

- `apps/web/src/components/partner-payment-card.tsx`

A área do parceiro mostra um cartão próprio para recebimentos do APROVA com:

- titular do PIX;
- chave PIX oficial;
- botão `Copiar chave PIX`;
- botão `Copiar instruções`;
- valor padrão de R$ 150,00;
- valor de R$ 135,00 com cupom de 10%;
- aviso para envio do comprovante;
- reforço de que as 48h de pedidos sob encomenda começam a partir do envio do comprovante;
- aviso separado de que cartão via Asaas está planejado, mas ainda não pode ser oferecido.

A interface também deixa explícito que a chave PIX do APROVA não é a mesma chave PIX opcional cadastrada no perfil do parceiro.

### 3. Catálogo APROVA

O catálogo é somente leitura e deriva automaticamente de módulos ativos que possuam ao menos um curso publicado. Não existe tabela comercial duplicada.

- curso no catálogo: `Disponível agora`;
- cargo fora do catálogo: pode ser oferecido **sob encomenda**;
- prazo obrigatório informado ao cliente: **até 48h contadas a partir do envio do comprovante de pagamento**.

### 4. Guia comercial do Edital nº 001/2026 — Trindade/PE

Foi compilado um guia baseado no edital oficial do Município de Trindade/PE.

Base oficial utilizada:

- **353 vagas**;
- **43 cargos efetivos**;
- banca **Instituto IGEDUC**;
- inscrições previstas de **10/09/2026 a 19/10/2026**;
- provas objetivas previstas para **05/12/2026 e 06/12/2026**;
- prova objetiva com **50 questões e 5 alternativas**;
- eliminação abaixo de 50 pontos ou com nota zero em disciplina, conforme edital;
- página oficial: `https://igeduc.selecao.net.br/informacoes/188/`.

O guia exibe os cargos em ordem alfabética e permite busca e filtros por cargo/requisito, nível, remuneração e quantidade de vagas. Também mostra remuneração, vagas AC/PCD, jornada, taxa, requisito para posse, horário da prova, etapas complementares, páginas do edital e detalhamento de ACS por UBS.

Arquivos de dados:

- `apps/web/src/data/trindade-2026-magisterio.ts`
- `apps/web/src/data/trindade-2026-superior.ts`
- `apps/web/src/data/trindade-2026-medio.ts`
- `apps/web/src/data/trindade-2026-edital.ts`

### 5. Material de divulgação e compartilhamento rápido

Cada cargo possui:

- `Ver detalhes`;
- `Copiar`;
- `WhatsApp`;
- `Compartilhar` usando o recurso nativo do aparelho quando disponível.

Apresentação oficial do produto:

> **Trilha de estudos 100% digital, baseada no edital, com aulas pragmáticas e questões relacionadas aos temas mais recorrentes em provas. Todo o conteúdo é acessado diretamente pela plataforma, sem videoaulas e sem necessidade de downloads.**

O texto compartilhado inclui cargo, remuneração, vagas, jornada, requisito, prova, taxa, descrição do APROVA, situação de pronta entrega/sob encomenda, cupom e link oficial do edital.

Para cursos sob encomenda, o texto comercial informa expressamente que as até 48h são contadas **a partir do envio do comprovante de pagamento**.

### 6. Apresentação detalhada das funcionalidades do APROVA

Componente:

- `apps/web/src/components/partner-product-features.tsx`

Possui `Copiar apresentação completa` e `Compartilhar`.

A apresentação completa já inclui as instruções atuais de pagamento via PIX, de modo que o parceiro possa compartilhar produto, preço, desconto, prazo e dados de pagamento em uma única mensagem.

#### Conteúdo e organização

- trilha 100% digital baseada no edital;
- módulos, cursos, disciplinas, tópicos e aulas;
- aulas pragmáticas em texto;
- questões relacionadas às aulas;
- mapeamento com o edital quando disponível;
- estudo por curso ou matéria;
- marcação/ocultação de aulas concluídas;
- ocultação de questões já respondidas.

#### Questões, correção e revisão

- correção imediata;
- explicação da resposta;
- identificação de questão oficial que já caiu em prova;
- distinção entre correta, errada, pulada e não respondida;
- revisão de questões;
- reset de respostas da aula;
- resumo da rodada;
- recomendação de revisão conforme desempenho.

#### Progresso e planejamento

- progresso por módulo e disciplina;
- aulas concluídas e pendentes;
- questões respondidas e acertos;
- percentual de aproveitamento;
- acertos e erros por matéria;
- contagem regressiva até a prova;
- metas diárias de aulas e questões;
- progresso separado por módulo.

#### Simulados

- completo;
- por matéria;
- revisão de erros;
- dificuldade fácil/média/difícil/todas;
- 10, 20, 30, 50 ou 80 questões;
- 30, 60, 90 ou 120 minutos ou sem limite;
- prioridade para questões ainda não vistas quando repetição estiver desligada;
- repetição opcional;
- histórico;
- continuação de simulado não finalizado.

#### Acesso e oferta comercial

- navegador em celular/computador compatível;
- PWA em dispositivos compatíveis;
- sem videoaulas e sem downloads obrigatórios;
- aulas, questões, correções, progresso e simulados no mesmo ambiente;
- conta individual;
- múltiplos preparatórios na mesma conta;
- acesso até **31 de dezembro do ano correspondente ao concurso**;
- preço atual de R$ 150,00;
- R$ 135,00 com cupom de 10%, quando aplicável;
- pagamento atual via PIX direto para o APROVA;
- pronta entrega quando publicado;
- sob encomenda em até 48h a partir do envio do comprovante;
- ausência de promessa de aprovação.

### 7. FAQ do comprador

Componente:

- `apps/web/src/components/partner-buyer-faq.tsx`

Categorias: `Valores`, `Como funciona`, `Acesso` e `Disponibilidade`, com botão `Copiar resposta`.

O FAQ cobre preço, desconto, forma de pagamento via PIX, titular/chave, situação ainda indisponível do cartão, produto recebido, ausência de videoaula, ausência de downloads obrigatórios, relação com edital, questões, ausência de garantia de aprovação, acesso pelo celular, **prazo de acesso até 31 de dezembro do ano do concurso**, pronta entrega, sob encomenda, início da contagem das 48h e referência às fontes oficiais.

### 8. Pendentes e deferidos

O parceiro visualiza suas indicações separadas entre `PENDENTE` e `DEFERIDO`.

Ainda falta implementar o fluxo administrativo para criar a indicação e efetuar a transição `PENDENTE → DEFERIDO`.

### 9. Regras do programa

O painel reforça:

- pronta entrega somente quando o curso estiver no catálogo;
- cargo fora do catálogo deve ser apresentado como sob encomenda;
- as 48h começam no envio do comprovante;
- cupom pessoal de 10% sem alteração pelo parceiro;
- pagamentos atuais de clientes devem usar a chave PIX oficial do APROVA;
- a chave PIX do perfil do parceiro não deve ser usada para receber venda de cliente;
- cartão não deve ser oferecido enquanto o checkout não estiver oficialmente ativo;
- não prometer resultado em concurso;
- não inventar benefícios/condições;
- usar materiais oficiais como referência.

## Cartão de crédito — plano de integração

O cartão será implementado somente depois que a conta Asaas estiver criada e pronta para integração.

Arquitetura planejada:

1. cliente escolhe cartão no APROVA;
2. APROVA cria ou obtém uma cobrança/link de checkout hospedado do Asaas;
3. cliente informa os dados do cartão diretamente no ambiente seguro do intermediador;
4. o APROVA não armazena número do cartão, validade ou CVV;
5. confirmação financeira chega ao backend por webhook;
6. backend confere cobrança, valor, curso e cupom/parceiro;
7. pagamento aprovado registra a venda e poderá liberar o acesso automaticamente;
8. eventos duplicados devem ser tratados de forma idempotente.

Nenhuma chave de API do Asaas deve ser salva no repositório. Quando essa etapa começar, as credenciais devem ser cadastradas como secret/variável protegida do Cloud Run. Antes de produção, a integração deve ser validada em sandbox.

## Termos, privacidade e aceite versionado

### Estrutura técnica

A estrutura de aceite legal está implementada na branch, mas **não foi aplicada em produção**.

Migration:

- `000022_legal_acceptances.up.sql`
- `000022_legal_acceptances.down.sql`

Backend:

- `apps/api/internal/httpserver/legal.go`
- `GET /api/legal/status`
- `POST /api/legal/accept`

O registro guarda usuário, tipo do documento, versão, data/hora, IP e user agent. Cada combinação usuário + documento + versão é única.

Documentos atuais, todos em versão `1.0`:

- `TERMS_USER` — Termos de Uso do APROVA;
- `PRIVACY_POLICY` — Política de Privacidade;
- `TERMS_PARTNER` — Termos do Programa de Parceiros, exigido adicionalmente para conta de parceiro ativo.

Frontend:

- `apps/web/src/data/legal-documents.ts`
- `apps/web/src/components/legal-document-page.tsx`
- `apps/web/src/components/legal-gate.tsx`
- `/termos`
- `/privacidade`
- `/termos-parceiro`

O login expõe links públicos para leitura dos documentos. Após autenticação, o `LegalGate` consulta a versão aplicável e exige checkbox explícito para cada documento pendente antes de liberar o restante da aplicação. Consentimento promocional não é misturado com os aceites obrigatórios.

Os Termos de Uso e os Termos do Parceiro v1.0 já registram a regra de acesso até **31 de dezembro do ano correspondente ao concurso**. Para Trindade/PE 2026, isso significa acesso até **31/12/2026**.

### Estado jurídico

Os textos v1.0 são **minutas operacionais** para estruturar o produto e o registro técnico de aceite. Antes de ativar a exigência em produção, é necessário revisar juridicamente e completar dados institucionais/canais formais aplicáveis.

Pontos ainda pendentes antes de considerar os documentos definitivos:

- identificação jurídica completa do responsável/controlador (razão social ou responsável, CNPJ/CPF quando aplicável, endereço/canal formal);
- canal formal de privacidade/LGPD e suporte;
- política comercial final de cancelamento/reembolso;
- integração futura do cartão/checkout;
- regra de dispositivos/uso simultâneo, se houver limitação;
- política final de atualização após retificação do edital.

## Banco de dados e API — feature Parceiros

Migrations:

- `000020_partners.up.sql` / `000020_partners.down.sql`
- `000021_partner_coupon.up.sql` / `000021_partner_coupon.down.sql`
- `000022_legal_acceptances.up.sql` / `000022_legal_acceptances.down.sql`

Endpoints:

- `GET /api/admin/partners`
- `POST /api/admin/partners`
- `PUT /api/admin/partners/{partnerID}`
- `GET /api/partner/me`
- `GET /api/partner/catalog`
- `GET /api/partner/referrals`
- `GET /api/partner/coupon`
- `POST /api/partner/coupon`
- `GET /api/legal/status`
- `POST /api/legal/accept`

## Próximos gaps funcionais

1. fechar o ciclo de indicação `PENDENTE → DEFERIDO` no admin;
2. revisar juridicamente os documentos v1.0;
3. concluir política de cancelamento/reembolso;
4. definir regra de dispositivos/uso simultâneo, se houver;
5. criar conta Asaas e, somente depois, implementar sandbox + checkout hospedado + webhook;
6. futuramente integrar checkout/cupom à atribuição automática da venda ao parceiro.

## Fora do escopo atual

- cartão ativo antes da criação/configuração da conta Asaas;
- checkout e aplicação financeira automática do cupom;
- comissão/extrato financeiro;
- pagamento ao parceiro;
- ranking e métricas de conversão;
- link público automático de indicação;
- ativação dos termos em produção antes de revisão/autorização.

## Última atualização

13/09/2026 — pagamento do MVP consolidado em PIX direto para o APROVA, com configuração comercial central, cartão `Dados para pagamento` na área do parceiro, botões para copiar chave/instruções e FAQ/material comercial atualizados. A chave do APROVA permanece separada da chave PIX opcional de cada parceiro. Cartão está documentado como integração futura via Asaas e não pode ser oferecido enquanto o checkout não estiver ativo. Mantidos preço padrão de R$ 150,00, cupom de 10%, acesso até o fim do ano do concurso e sob encomenda em até 48 horas contadas do envio do comprovante. Nenhum deploy/migration de produção foi autorizado.
