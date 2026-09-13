# Programa de Parceiros APROVA

## Estado oficial

Branch de desenvolvimento: `feat/programa-parceiros-aprova`.

A implementação é aditiva e não deve alterar acessos, progresso, cursos ou usuários já existentes. Nenhuma migration desta feature deve ser aplicada em produção sem autorização explícita.

## Objetivo do MVP

Criar uma área nativa e simples para parceiros do APROVA.

O administrador cadastra e edita parceiros. O parceiro autenticado consulta os cargos disponíveis a pronta entrega e acompanha apenas suas indicações pendentes e deferidas.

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

A tela é deliberadamente simples e possui três blocos:

### 1. Catálogo

Consulta somente leitura dos **cargos disponíveis a pronta entrega**.

Não existe cadastro duplicado de catálogo. Um cargo aparece automaticamente quando:

- o módulo está ativo (`modules.is_active = true`); e
- existe pelo menos um curso publicado ligado ao módulo (`courses.is_published = true`).

O catálogo mostra o nome do cargo e a indicação `Disponível agora`.

Nesta primeira versão não há preço, comissão, checkout, botão de venda, material de divulgação ou edição pelo parceiro.

### 2. Pendentes

Lista de pessoas indicadas pelo parceiro cuja situação ainda é `PENDENTE`.

### 3. Deferidos

Lista de pessoas indicadas pelo parceiro cuja situação já é `DEFERIDO`.

O menu `Parceiro APROVA` aparece somente para conta habilitada e com parceiro ativo.

## Banco de dados

Migration:

- `apps/api/db/migrations/000020_partners.up.sql`
- `apps/api/db/migrations/000020_partners.down.sql`

### `partners`

- `id`
- `user_id`
- `name`
- `phone`
- `login_email`
- `pix_key` opcional
- `status`: `ATIVO`, `SUSPENSO`, `ENCERRADO`
- `created_at`
- `updated_at`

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

`/api/partner/catalog` deriva os cargos diretamente de `modules` + `courses`, sem tabela comercial paralela.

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

- catálogo de cargos disponíveis a pronta entrega;
- indicações pendentes;
- indicações deferidas.

## Fora do escopo desta primeira versão

Permanecem para evolução posterior, se necessários:

- link/código de indicação automático;
- captação pública de lead;
- preço no catálogo;
- comissão de 33%;
- extrato financeiro;
- pagamentos ao parceiro;
- ranking;
- métricas de conversão;
- textos comerciais prontos;
- checkout próprio;
- termos jurídicos versionados.

A arquitetura atual não impede essas evoluções, mas elas não são requisito do MVP definido nesta etapa.

## Última atualização

13/09/2026 — cadastro/editabilidade do parceiro, tela simples de pendentes/deferidos e catálogo somente leitura de cargos a pronta entrega incorporados à branch de parceiros.
