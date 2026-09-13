# Programa de Parceiros APROVA

## Estado oficial

Branch de desenvolvimento: `feat/programa-parceiros-aprova`.

A implementação é aditiva. Não alterar acessos, progresso, cursos ou usuários já existentes. **Nenhuma migration desta feature deve ser aplicada em produção e nenhum deploy deve ser realizado sem autorização explícita.**

## Objetivo do MVP

Criar uma área comercial simples para parceiros do APROVA, permitindo:

- consultar preparatórios disponíveis a pronta entrega;
- oferecer cargos ainda não disponíveis sob encomenda, com prazo de **até 48 horas após a confirmação do pagamento**;
- gerar cupom pessoal de **10% de desconto**;
- consultar informações oficiais do Concurso Público de Trindade/PE;
- localizar o melhor cargo para um potencial cliente;
- gerar e compartilhar material de divulgação por cargo;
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
- prazo obrigatório informado ao cliente: **até 48h após a confirmação do pagamento**.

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

O texto compartilhado inclui automaticamente:

- nome do concurso e cargo;
- remuneração;
- número de vagas AC/PCD;
- jornada;
- requisito principal;
- prova e taxa de inscrição;
- apresentação do APROVA como trilha de estudos **100% digital**;
- informação expressa de que o conteúdo é acessado pela plataforma, **sem videoaulas e sem downloads**;
- situação do preparatório: pronta entrega ou sob encomenda em até 48h após pagamento;
- cupom pessoal de 10%, quando já gerado;
- link da página oficial do edital/inscrição.

O objetivo é permitir ao parceiro responder dúvidas e divulgar um cargo sem montar a mensagem manualmente.

### 5. Pendentes e deferidos

O parceiro visualiza suas indicações separadas entre `PENDENTE` e `DEFERIDO`.

Ainda falta implementar o fluxo administrativo para criar a indicação e efetuar a transição `PENDENTE → DEFERIDO`.

### 6. Regras do programa

O painel reforça, entre outras regras:

- pronta entrega somente quando o curso estiver no catálogo;
- cargo fora do catálogo deve ser apresentado como sob encomenda em até 48h após pagamento;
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
- termos jurídicos versionados.

## Última atualização

13/09/2026 — material comercial reforçado com a apresentação oficial do APROVA como trilha de estudos 100% digital, baseada no edital, com aulas pragmáticas e questões dos temas mais recorrentes, acessada diretamente pela plataforma, sem videoaulas e sem downloads. Mantidos cupom pessoal de 10%, catálogo a pronta entrega, regra de 48h para cursos sob encomenda e guia pesquisável dos 43 cargos do Edital nº 001/2026.
