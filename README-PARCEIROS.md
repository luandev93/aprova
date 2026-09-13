# Programa de Parceiros APROVA

## Estado oficial

Branch de desenvolvimento: `feat/programa-parceiros-aprova`.

A implementação é aditiva e não deve alterar acessos, progresso, cursos ou usuários já existentes. Nenhuma migration desta feature deve ser aplicada em produção sem autorização explícita.

## Objetivo do MVP

Criar uma área nativa e simples para parceiros do APROVA.

O administrador cadastra e edita parceiros. O parceiro autenticado consulta os cargos disponíveis a pronta entrega, acompanha suas indicações pendentes e deferidas, consulta as regras do programa, utiliza material oficial de divulgação e pode gerar seu cupom pessoal de desconto.

Também fica definido que cargos ainda não disponíveis no catálogo podem ser oferecidos **sob encomenda**, com disponibilização em **até 48 horas após a confirmação do pagamento**.

## Cadastro do parceiro

Tela administrativa: `/admin/partners`.

Campos:

- nome;
- número de celular;
- login;
- senha;
- chave PIX opcional.

O cadastro é editável.

Na edição podem ser alterados nome, celular, login, chave PIX e senha. A senha fica em branco quando deve ser mantida.

### Autenticação

O APROVA atual autentica com Firebase Auth por e-mail e senha. Por isso, nesta primeira versão, o campo `login` corresponde ao e-mail usado para autenticação.

A senha nunca é armazenada no PostgreSQL do APROVA. Ela é criada/alterada diretamente no Firebase Auth.

## Tela do parceiro

Rota: `/parceiro`.

A tela possui os seguintes blocos principais:

### 1. Cupom pessoal do parceiro

O parceiro pode gerar seu próprio cupom de desconto diretamente no painel.

Regras:

- desconto fixo de **10%**;
- o percentual não é editável pelo parceiro;
- o código é gerado automaticamente com base no primeiro nome do parceiro;
- exemplo: `Luan` gera preferencialmente `LUAN10`;
- acentos e caracteres especiais são normalizados;
- se o código já estiver em uso, o sistema cria automaticamente uma variação única, como `LUAN10-2`;
- cada parceiro possui apenas um cupom pessoal;
- depois de gerado, o cupom permanece vinculado ao parceiro;
- o painel permite copiar o código rapidamente.

O banco também registra o percentual de desconto e a data de criação do cupom. A regra de banco restringe o percentual desta versão a exatamente 10%.

A geração e o vínculo do cupom já fazem parte da área do parceiro. A aplicação financeira efetiva do desconto em uma compra deverá ser consumida pelo futuro fluxo de checkout/venda quando ele for implementado.

### 2. Catálogo

Consulta somente leitura dos **cargos disponíveis a pronta entrega**.

Não existe cadastro duplicado de catálogo. Um cargo aparece automaticamente quando:

- o módulo está ativo (`modules.is_active = true`); e
- existe pelo menos um curso publicado ligado ao módulo (`courses.is_published = true`).

O catálogo mostra o nome do cargo e a indicação `Disponível agora`.

Logo no bloco de catálogo deve existir destaque informando que, caso o potencial cliente deseje estudar para um cargo que ainda não esteja disponível, o APROVA pode preparar o preparatório **sob encomenda**, com disponibilização em **até 48 horas após a confirmação do pagamento**.

Essa modalidade deve ser claramente diferenciada de `pronta entrega`.

### 3. Pendentes

Lista de pessoas indicadas pelo parceiro cuja situação ainda é `PENDENTE`.

### 4. Deferidos

Lista de pessoas indicadas pelo parceiro cuja situação já é `DEFERIDO`.

### 5. Regras do programa

O painel exibe regras objetivas de atuação do parceiro, incluindo:

- cargos exibidos no catálogo estão disponíveis a pronta entrega;
- cargo fora do catálogo pode ser solicitado sob encomenda;
- para cargo sob encomenda, informar sempre o prazo de **até 48 horas após a confirmação do pagamento**;
- nunca apresentar cargo ainda não disponível como pronta entrega;
- usar informações e materiais oficiais do APROVA;
- não prometer aprovação, classificação, nomeação ou resultado;
- não inventar benefícios, descontos, bônus ou condições;
- não alterar preço, escopo, prazo ou condições sem autorização;
- considerar a indicação confirmada somente quando constar como `DEFERIDO` no painel.

### 6. Material de divulgação

O material é gerado por cargo disponível no catálogo e deve estar pronto para uso imediato.

Para cada cargo, o painel fornece:

- **WhatsApp:** mensagem pronta para copiar e colar em conversa individual ou grupo;
- **Status:** texto curto pronto para copiar e colar no Status do WhatsApp;
- botão `Copiar para WhatsApp`;
- botão `Copiar para Status`;
- contador de caracteres no texto de Status.

Além dos materiais dos cargos a pronta entrega, existe um bloco separado **Cargo sob encomenda**, também com:

- mensagem pronta para WhatsApp;
- texto curto pronto para Status;
- botão de cópia para cada formato;
- destaque expresso de que a disponibilização ocorre em **até 48 horas após a confirmação do pagamento**.

O modelo de Status usa limite interno conservador de **500 caracteres**, para manter o texto curto e reduzir risco de corte ou perda de legibilidade. Esse teto é uma decisão de produto do APROVA, não uma afirmação sobre o limite técnico máximo do WhatsApp.

Os textos são oficiais do APROVA. O parceiro não precisa montar a divulgação do zero nem improvisar o prazo de entrega.

O menu `Parceiro APROVA` aparece somente para conta habilitada e com parceiro ativo.

## Banco de dados

Migrations:

- `apps/api/db/migrations/000020_partners.up.sql`
- `apps/api/db/migrations/000020_partners.down.sql`
- `apps/api/db/migrations/000021_partner_coupon.up.sql`
- `apps/api/db/migrations/000021_partner_coupon.down.sql`

### `partners`

- `id`
- `user_id`
- `name`
- `phone`
- `login_email`
- `pix_key` opcional
- `status`: `ATIVO`, `SUSPENSO`, `ENCERRADO`
- `coupon_code` opcional até a primeira geração
- `coupon_discount_percent`: fixo em `10`
- `coupon_created_at` opcional até a primeira geração
- `created_at`
- `updated_at`

Existe índice único case-insensitive para impedir dois parceiros de possuírem o mesmo cupom.

### `partner_referrals`

- `id`
- `partner_id`
- `referred_name`
- `referred_phone` opcional
- `status`: `PENDENTE`, `DEFERIDO`
- `created_at`
- `updated_at`
- `deferred_at` opcional

## API implementada

### Administração

- `GET /api/admin/partners`
- `POST /api/admin/partners`
- `PUT /api/admin/partners/{partnerID}`

### Parceiro

- `GET /api/partner/me`
- `GET /api/partner/catalog`
- `GET /api/partner/referrals`
- `GET /api/partner/coupon`
- `POST /api/partner/coupon`

`POST /api/partner/coupon` gera o código automaticamente a partir do nome do parceiro ativo e mantém o desconto em 10%.

`/api/partner/catalog` deriva os cargos diretamente de `modules` + `courses`, sem tabela comercial paralela.

As regras e os textos de divulgação desta primeira versão ficam no frontend da área de parceiros e usam o catálogo real para gerar o material por cargo.

## Frontend implementado

### `/admin/partners`

- cadastro;
- listagem;
- edição;
- nome;
- celular;
- login/e-mail;
- senha;
- PIX opcional.

### `/parceiro`

- gerador de cupom pessoal de 10%;
- código automático baseado no nome do parceiro;
- cópia rápida do cupom;
- catálogo de cargos disponíveis a pronta entrega;
- aviso destacado para cargo sob encomenda em até 48h após confirmação do pagamento;
- indicações pendentes;
- indicações deferidas;
- regras do programa;
- material por cargo para WhatsApp;
- material por cargo para Status;
- material genérico para cargo sob encomenda;
- cópia direta dos textos.

## Fora do escopo desta primeira versão

Permanecem para evolução posterior, se necessários:

- link automático de indicação independente do cupom;
- captação pública de lead;
- preço no catálogo;
- comissão de 33% e extrato financeiro;
- pagamentos ao parceiro;
- ranking;
- métricas de conversão;
- checkout próprio e aplicação do cupom em pagamento;
- termos jurídicos versionados.

A arquitetura atual não impede essas evoluções, mas elas não são requisito do MVP definido nesta etapa.

## Última atualização

13/09/2026 — área do parceiro ampliada com cupom pessoal de 10% gerado automaticamente a partir do nome, além de catálogo a pronta entrega, cargos sob encomenda em até 48h após confirmação do pagamento, pendentes/deferidos, regras e materiais oficiais de divulgação.
