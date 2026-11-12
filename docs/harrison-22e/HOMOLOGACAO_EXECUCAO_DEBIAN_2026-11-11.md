# Harrison 22E — execução de homologação no Debian (11/11/2026)

> Checkpoint histórico. Os resultados finais recuperados e a candidata integrada
> são registrados em `PROMOCAO_REVISAO_2026-11-12.md` e
> `evidencias-2026-11-12/`. A tabela abaixo descreve o momento de 11/11;
> o relatório de mídia recuperado em 12/11 confirma 1.926/1.926 PNGs por SHA-256.

Branch de trabalho: `feat/harrison-22e-ava-staging-2026-11-07`.
HEAD inicial: `c6d72dd9c4366683cbc5e38965f0c31d330f51e1`.

Este registro distingue os testes locais de fonte e de código da homologação
funcional publicada. As evidências locais abaixo não comprovam login ou acesso
HTTP aos conteúdos. O acompanhamento inicial também está na
[issue #9](https://github.com/luandev93/aprova/issues/9).

## Fonte original: verificação local concluída

Os quatro ZIPs privados foram obtidos do bucket exclusivo de homologação,
sem publicação das mídias. A auditoria usou as funções oficiais
`expected_source` e `original_figures`, com os hashes dos arquivos fixados no
ledger do projeto.

| Evidência local | Resultado real |
|---|---|
| ZIPs originais e hashes fixados | PASS, quatro arquivos |
| Tamanhos, em bytes | 59.023.569; 60.558.160; 60.002.406; 62.015.281 |
| Leituras originais | 20 |
| Índice de capítulos | 505 |
| PNGs originais | 1.926, distribuídos nas 20 partes |
| Assinaturas PNG e referências | PASS |
| Acesso HTTP das 20 leituras | Ainda não comprovado neste checkpoint |
| Navegação HTTP dos 505 capítulos | Ainda não comprovada neste checkpoint |
| SHA-256 de 1.926 imagens servidas por HTTP | Ainda não comprovado neste checkpoint |

Os arquivos privados e seu conteúdo não fazem parte deste commit.

## Autenticação e identidade administrativa isolada

A inspeção encontrou um impedimento concreto para usar a identidade sintética:
`adminOnly` autorizava exclusivamente um e-mail fixo. Cadastrar outro usuário
com `role=admin` no banco não satisfazia essa verificação. O frontend repetia a
mesma identidade em três pontos.

A API agora aceita `APROVA_ADMIN_EMAIL`; o frontend recebe o mesmo e-mail no
build por `NEXT_PUBLIC_ADMIN_EMAIL`. A ausência de valor preserva o
administrador padrão existente. A política é usada de forma consistente na
autorização administrativa, na proteção da conta, na exceção administrativa da
política de sessão, na navegação e no gate de `/admin`.

O cliente usa um único helper, `apps/web/src/lib/admin-email.ts`. A alteração
não remove o middleware Firebase, não autoriza usuários apenas por alterar um
campo no cliente e não publica nem ativa conteúdo. O build de homologação deve
usar `h22-homolog-admin@example.invalid` em um projeto Firebase separado.

## Verificações de código efetivamente executadas

- `node apps/web/scripts/test-admin-email.cjs`: PASS. Exercita a política TS
  compartilhada com padrão de produção, identidade sintética explícita,
  normalização e recusa de identidades ausentes ou diferentes.
- A mesma política também foi exercitada com o suporte nativo
  `stripTypeScriptTypes` do Node 24: PASS.
- `python3 -m unittest discover -s scripts -p 'test_harrison22e_staging_*.py' -v`:
  sete testes, resultado OK, um teste pulado por exigir banco descartável
  explícito. São regressões sintéticas dos scripts, não testes HTTP remotos.
- `git diff --check`: PASS no checkpoint.
- Testes Go no Cloud Build API `923f7a85-08a5-48ee-8a6d-7044327fc8e5`:
  `go test -mod=vendor -p=1 ./...`, PASS. Novos testes cobrem administrador padrão, configuração sintética,
  normalização, recusa do antigo administrador quando existe configuração
  explícita e fallback com configuração vazia.
  O build não fornece PostgreSQL descartável; testes Go que dependem desse
  banco seguem sua política de skip. O PASS dessa suite não substitui os
  testes funcionais reais contra a API publicada.

A instalação autenticada de dependências web concluiu: `npm ci`, 444 pacotes.
Após a instalação, `test-harrison22e-markup.cjs`, `next typegen` e
`tsc --noEmit` passaram localmente. O passo `frontend-tests` do Cloud Build
`e8524d2e-d4ab-4570-b2c1-1883c7405051` também confirmou PASS para helper
administrativo, renderização React, geração de tipos e typecheck.

ESLint passou para o helper, seu teste, o layout administrativo e AppShell. O
lint da página de acessos encontrou uma pendência existente em
`access/page.tsx:90`: atualização de estado disparada pelo efeito que carrega
usuários. A mudança de identidade administrativa não introduziu esse efeito.

O build Next.js local tentou usar o executável Electron que atende `node` neste
Debian e foi interrompido pelo worker com `--expose-internals is not allowed in
NODE_OPTIONS`. O build Docker da web usa runtime Node próprio; seu resultado
deve ser registrado separadamente, sem classificar a limitação local como PASS.

A auditoria estática premium foi executada em modo estrito: encontrou 14
pendências existentes de formulários, selects e textareas, incluindo três
decisões de ownership ausentes. Esse resultado não equivale a conformidade
visual ou acessibilidade. A correção de identidade administrativa não alterou
layout, tokens, formulários ou a identidade visual do produto.

O workflow `harrison22e-staging-checks.yml` inclui a nova regressão da
identidade administrativa. CI aprovado deve ser confirmado para o SHA final,
sem reutilizar o resultado de um HEAD anterior.

O pipeline persistente `infra/h22-homolog/cloudbuild-h22-homolog.yaml` também
passa a identidade sintética ao Docker por `_ADMIN_EMAIL`, cujo padrão é
`h22-homolog-admin@example.invalid`. Esse valor deve corresponder a
`APROVA_ADMIN_EMAIL` na API. As substituições `_API_BASE_URL`,
`_FIREBASE_API_KEY`, `_FIREBASE_AUTH_DOMAIN`, `_FIREBASE_PROJECT_ID` e
`_FIREBASE_APP_ID` continuam sendo fornecidas na execução, sem registrar seus
valores neste documento. O projeto Firebase selecionado nesta rodada é
`aprova-h22-test-20261111`.

O pipeline recusa API de produção, URL com caminho, projeto Firebase de
produção, domínio Firebase que não corresponda ao projeto selecionado e
identidade administrativa real. A validação local do YAML e da guarda passou:
configuração sintética aceita e cinco configurações proibidas recusadas.
Testes Go e testes web de helper, leitor e tipos agora precedem os builds
correspondentes. O pipeline de produção não foi modificado.

## Infraestrutura e recursos confirmados

A consulta autenticada a `H22_HOMOLOG_DATABASE_URL` confirmou que o secret
existia, mas sua lista de versões estava vazia. A integração Neon conseguiu
obter uma conexão para o projeto `tiny-bonus-39356939`, branch
`br-crimson-bar-bcqnlnhn`, banco `aprova_h22_staging`, role
`aprova_h22_owner`, sem exibir seu valor. Isso atualiza a limitação descrita no
documento anterior de infraestrutura: existe um canal conectado para obter a
conexão, sem solicitar a senha pelo chat.

O valor não foi gravado em arquivo ou commit. Somente consultas com retorno
confirmado sustentam os resultados de schema, deploy e login abaixo.

Na retomada coordenada pelo executor principal, a versão **1**, **ENABLED**, de
`H22_HOMOLOG_DATABASE_URL` foi criada por stdin privado, sem arquivo contendo a
DSN ou exibição de seu valor. A consulta SQL somente leitura pelo `psql`, com
credenciais em memória, confirmou banco de homologação, schema 31,
`dirty=false`, 20 leituras, 505 capítulos, curso não publicado, módulo inativo e
nenhum usuário naquele momento.

O inventário Firebase autenticado, usando o projeto de quota `aprova-33`, não
encontrou projeto de teste isolado existente. Foi criado exclusivamente
`aprova-h22-test-20261111`, habilitado Firebase, criado o aplicativo web e
confirmado login por e-mail/senha habilitado. O projeto de teste foi vinculado à
mesma conta de faturamento já usada pelo APROVA; nenhuma configuração de Auth
do Firebase de produção foi alterada. A configuração web permanece em arquivo
privado temporário e seus valores não estão neste relatório.

O build API `923f7a85-08a5-48ee-8a6d-7044327fc8e5` concluiu com SUCCESS,
gerando somente imagem de homologação, digest
`sha256:c6f4239fb459d5a8c92e967f692f6b437a0ac771e7aee2599517a5d6b81950f2`.
O deploy isolado dessa imagem concluiu com revisão pronta
`aprova-h22-homolog-api-00001-vhb`, usando Firebase de teste, identidade
sintética, versão 1 do secret e bucket privado em somente leitura. URL efetiva:
`https://aprova-h22-homolog-api-ps6u3ou3qq-uc.a.run.app`.
O aceite HTTP de conteúdo segue separado e ainda depende dos testes completos.

O build web `e8524d2e-d4ab-4570-b2c1-1883c7405051` concluiu com SUCCESS,
digest `sha256:0d58ede1d4f91473c2ff885fc3ff7f640398c1ee18037e82543315a23dce1ae6`.
O deploy dessa imagem, com configuração Firebase e API de homologação fixadas
no build, concluiu com revisão pronta
`aprova-h22-homolog-web-00002-2rg`. URL efetiva:
`https://aprova-h22-homolog-web-ps6u3ou3qq-uc.a.run.app`.
`/login` respondeu HTTP 200, com formulário de senha presente.
A web usa a identidade dedicada
`aprova-h22-homolog-web@aprova-33.iam.gserviceaccount.com`, sem papéis
adicionais. A identidade dedicada da API mantém leitura no bucket privado e
acesso somente ao secret de homologação necessário.

## Primeiras verificações HTTP confirmadas

O login por senha das duas identidades sintéticas, administrativa e estudante,
passou no Firebase isolado. A API respondeu HTTP 200 em `/health`. Os testes
iniciais de controle de acesso confirmaram ausência de token recusada com 401,
identidade não administrativa recusada com 403 e fluxo de estudante recusado
com 404, tanto para estudante quanto para administrador, enquanto o curso
permanece não publicado e o módulo inativo. Nenhuma matrícula foi concedida.

O smoke HTTP concluiu com **PASS**: primeira
página de cada uma das 20 rotas de leitura e os 505 saltos por referência de
capítulo, além de 20 imagens privadas amostradas. Esses saltos são aproximados (`approximate=true`); não representam
validação dos limites ou revisão dos corpos dos capítulos. O teste de mídia
está em execução e compara os bytes e SHA-256 de cada uma das 1.926 imagens HTTP com sua fonte.
Nenhum desses testes concede aprovação médica ou editorial.

## Aceite funcional: evidências publicadas e verificações pendentes

| Item | Situação neste checkpoint |
|---|---|
| Banco Neon por conexão real nesta retomada | PASS de consulta somente leitura: schema 31, dirty=false, 20 leituras, 505 capítulos |
| Secret de conexão de homologação | Versão 1 ENABLED, sem divulgação do valor |
| API de homologação | PASS de deploy: revisão aprova-h22-homolog-api-00001-vhb pronta |
| Firebase de teste | PASS de configuração: aprova-h22-test-20261111, e-mail/senha habilitado |
| Frontend com Firebase isolado | PASS de testes, build e deploy: revisão aprova-h22-homolog-web-00002-2rg pronta |
| Login sintético | PASS de login Firebase por senha para admin e estudante sintéticos |
| 20 rotas de leitura HTTP | PASS: 20/20 primeiras páginas válidas |
| 505 referências de capítulo HTTP | PASS: 505/505 saltos aproximados, sem aprovação editorial dos corpos |
| 1.926 imagens HTTP | 0/1.926 comprovadas |
| Controle de acesso publicado | PASS inicial: sem token 401, não admin 403, fluxo estudante 404 |
| Navegador E2E | Não executado |
| CI do commit final | A confirmar após publicação do commit |

Não foram executados migrations, importadores, publicação de curso, ativação
de módulo ou concessões de acesso aos alunos nesta frente. A execução cloud
deve preservar `aprova-api` e `aprova-web`, além do Firebase e banco de produção.
