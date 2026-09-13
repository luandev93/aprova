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
- acompanhar indicações pendentes e deferidas.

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

### 2. Catálogo APROVA

O catálogo é somente leitura e deriva automaticamente de módulos ativos que possuam ao menos um curso publicado. Não existe tabela comercial duplicada.

- curso no catálogo: `Disponível agora`;
- cargo fora do catálogo: pode ser oferecido **sob encomenda**;
- prazo obrigatório informado ao cliente: **até 48h contadas a partir do envio do comprovante de pagamento**.

### 3. Guia comercial do Edital nº 001/2026 — Trindade/PE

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

O guia exibe os cargos em **ordem alfabética** e permite:

- busca por cargo ou requisito, por exemplo `Enfermagem`, `Pedagogia` ou `CNH`;
- filtro por nível/grupo;
- filtro por faixa de remuneração;
- filtro por quantidade mínima de vagas;
- salário/remuneração do edital;
- vagas totais, ampla concorrência e PCD;
- carga horária;
- taxa de inscrição;
- requisito resumido para posse;
- turno/horário da prova;
- etapas complementares aplicáveis;
- página do edital onde constam o quadro de vagas e os requisitos;
- detalhamento das 35 vagas de ACS por UBS.

Os dados do guia estão separados por grupo para facilitar manutenção:

- `apps/web/src/data/trindade-2026-magisterio.ts`
- `apps/web/src/data/trindade-2026-superior.ts`
- `apps/web/src/data/trindade-2026-medio.ts`
- `apps/web/src/data/trindade-2026-edital.ts`

### 4. Material de divulgação e compartilhamento rápido

Cada cargo do guia possui ações comerciais próprias:

- `Ver detalhes`;
- `Copiar`;
- `WhatsApp`;
- `Compartilhar` usando o compartilhamento nativo do aparelho quando disponível.

A apresentação oficial do produto no material comercial é:

> **Trilha de estudos 100% digital, baseada no edital, com aulas pragmáticas e questões relacionadas aos temas mais recorrentes em provas. Todo o conteúdo é acessado diretamente pela plataforma, sem videoaulas e sem necessidade de downloads.**

Essa descrição também aparece visualmente no guia do parceiro e é inserida automaticamente no texto gerado para compartilhamento.

O texto compartilhado por cargo inclui automaticamente:

- nome do concurso e cargo;
- remuneração;
- número de vagas AC/PCD;
- jornada;
- requisito principal;
- prova e taxa de inscrição;
- apresentação do APROVA como trilha de estudos **100% digital**;
- informação expressa de que o conteúdo é acessado pela plataforma, **sem videoaulas e sem downloads**;
- situação do preparatório: pronta entrega ou sob encomenda em até 48h, contadas a partir do envio do comprovante de pagamento;
- cupom pessoal de 10%, quando já gerado;
- link da página oficial do edital/inscrição.

O objetivo é permitir ao parceiro responder dúvidas e divulgar um cargo sem montar a mensagem manualmente.

### 5. Apresentação detalhada das funcionalidades do APROVA

Foi criada a seção `O que o cliente recebe no APROVA`, implementada em:

- `apps/web/src/components/partner-product-features.tsx`

A seção possui `Copiar apresentação completa` e `Compartilhar`, para que o parceiro possa enviar uma apresentação comercial detalhada sem precisar redigir a mensagem manualmente.

A apresentação descreve somente funcionalidades já existentes ou regras comerciais já definidas. Os recursos estão organizados em cinco grupos:

#### Conteúdo e organização

- trilha de estudos 100% digital baseada no edital;
- módulos, cursos, disciplinas, tópicos e aulas;
- aulas pragmáticas em texto;
- questões relacionadas às aulas;
- mapeamento de tópicos com o edital oficial quando disponível;
- estudo por curso ou por matéria;
- marcação e ocultação de aulas concluídas;
- ocultação de questões já respondidas.

#### Questões, correção e revisão

- correção imediata;
- explicação da resposta;
- identificação visual de questão oficial que já caiu em prova;
- distinção entre correta, errada, pulada e não respondida;
- revisão de questões;
- reset de respostas da aula;
- resumo da rodada;
- recomendação de revisão de acordo com o desempenho.

#### Progresso e planejamento

- barra de progresso por módulo/disciplina;
- aulas concluídas e pendentes;
- questões respondidas e acertos;
- percentual de aproveitamento;
- acertos e erros por matéria;
- contagem regressiva para a prova;
- metas diárias de aulas e questões;
- progresso separado por módulo quando houver mais de um curso liberado.

#### Simulados

- simulado completo;
- simulado por matéria;
- revisão de erros;
- filtro por dificuldade;
- 10, 20, 30, 50 ou 80 questões;
- tempo de 30, 60, 90 ou 120 minutos, ou sem limite;
- prioridade para questões ainda não vistas quando repetição estiver desligada;
- opção de repetir questões;
- histórico de simulados;
- continuação de simulado não finalizado.

#### Acesso e oferta comercial

- acesso por navegador em celular/computador compatível;
- suporte a instalação como PWA em dispositivos compatíveis;
- sem videoaulas e sem downloads obrigatórios;
- conteúdo, questões, correções, progresso e simulados no mesmo ambiente;
- conta individual com módulos liberados especificamente para o usuário;
- possibilidade de múltiplos preparatórios na mesma conta;
- preço padrão de **R$ 150,00**;
- com cupom de 10%, quando aplicável, **R$ 135,00**;
- pronta entrega quando o curso está publicado;
- sob encomenda em até **48 horas contadas a partir do envio do comprovante de pagamento**;
- ausência de promessa de aprovação/classificação/nomeação.

### 6. FAQ do comprador

Foi criada a seção `FAQ do comprador`, implementada em:

- `apps/web/src/components/partner-buyer-faq.tsx`

As respostas ficam organizadas por `Valores`, `Como funciona`, `Acesso` e `Disponibilidade`, com botão `Copiar resposta`.

O FAQ já cobre, entre outras dúvidas:

- quanto custa;
- desconto com cupom;
- o que o cliente recebe;
- existência de videoaula;
- necessidade de downloads;
- relação do conteúdo com o edital;
- foco das questões;
- ausência de garantia de aprovação;
- acesso por celular;
- pronta entrega;
- pedido sob encomenda;
- início da contagem das 48h a partir do envio do comprovante;
- referência às informações oficiais do concurso.

### 7. Pendentes e deferidos

O parceiro visualiza suas indicações separadas entre `PENDENTE` e `DEFERIDO`.

Ainda falta implementar o fluxo administrativo para criar a indicação e efetuar a transição `PENDENTE → DEFERIDO`.

### 8. Regras do programa

O painel reforça, entre outras regras:

- pronta entrega somente quando o curso estiver no catálogo;
- cargo fora do catálogo deve ser apresentado como sob encomenda, com prazo de até 48h contado do envio do comprovante;
- cupom pessoal concede 10% e o percentual não pode ser alterado pelo parceiro;
- não prometer aprovação, classificação ou nomeação;
- não inventar benefícios ou condições não autorizadas;
- usar o guia do edital e os materiais oficiais como referência.

## Banco de dados e API

Migrations da feature:

- `000020_partners.up.sql` / `000020_partners.down.sql`
- `000021_partner_coupon.up.sql` / `000021_partner_coupon.down.sql`

Endpoints atuais:

- `GET /api/admin/partners`
- `POST /api/admin/partners`
- `PUT /api/admin/partners/{partnerID}`
- `GET /api/partner/me`
- `GET /api/partner/catalog`
- `GET /api/partner/referrals`
- `GET /api/partner/coupon`
- `POST /api/partner/coupon`

## Próximo gap funcional

O próximo passo lógico é fechar o ciclo comercial da indicação:

1. administrador registra ou recebe uma indicação vinculada ao parceiro;
2. indicação nasce como `PENDENTE`;
3. após confirmação definida pelo negócio, administrador marca como `DEFERIDO`;
4. futuramente o uso do cupom poderá automatizar a atribuição da venda ao parceiro.

## Fora do escopo atual

- checkout e aplicação financeira do cupom;
- comissão/extrato financeiro;
- pagamento ao parceiro;
- ranking e métricas de conversão;
- link público automático de indicação;
- termos jurídicos versionados concluídos e obrigatórios em produção.

## Última atualização

13/09/2026 — área do parceiro ampliada com apresentação detalhada das funcionalidades reais do APROVA, botão para copiar/compartilhar o material completo, FAQ de compradores, preço padrão de R$ 150,00, cupom de 10% e regra comercial revisada: em pedidos sob encomenda, o prazo de até 48 horas começa a contar a partir do envio do comprovante de pagamento. Nenhum deploy ou migration desta feature foi autorizado.
