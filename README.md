# APROVA

Plataforma SaaS de preparação para concursos. Monorepo com backend Go, frontend Next.js e infraestrutura Google Cloud, com foco em desenvolvimento enxuto, controle de custos e deploy de produção deliberado.

## Continuidade da frente ativa — 06/10/2026

**Branch:** `feat/mascote-raposa-visual-refresh`. **Último commit funcional:** `88506ddada0f9b380d3618b1f8996f178c9dcca0`, com [CI web #118 SUCCESS](https://github.com/luandev93/aprova/actions/runs/37521917864). Commits apenas de documentação podem ser posteriores; confira o HEAD remoto.

Para continuar sem reiniciar trabalho, leia [AGENTS.md](AGENTS.md), o [handoff completo](docs/visual-refresh-handoff.md), o [quadro de tarefas](docs/visual-refresh-tasks.md) e o [status de release](docs/visual-refresh-release-status.md). Para pagamentos/aceites, consulte [billing/legal](docs/billing-legal-status.md).

Entregue nesta branch: home com marca/raposas da referência, catálogo de 10 preparatórios e detalhes, demonstração, ajuda, tutorial de instalação, favicon/atalhos novos e prévia EBSERH/HU Brasil. O card HU mantém a identidade PMPE e usa outra profissional de jaleco branco, conforme aprovação do proprietário. A minuta dos termos contém conta pessoal e uma sessão de login ativa por vez.

Pendentes: integração Asaas/pedido/webhook/liberação, termos completos e aceites versionados, capturas reais do tutorial, testes browser/aparelhos e canário. Parceiros fora do escopo. **Este lote não foi publicado em produção e nenhuma migration foi aplicada.** Antes de integrar, reconciliar migrations e controle de sessões com a linha atual de produção.

Orientação do proprietário: atualizar a mesma branch, o quadro/status e o handoff a cada alteração significativa ou tarefa. Não depender do histórico do chat para retomar.

Os registros das demais frentes abaixo foram preservados; não representam, por si só, uma consulta atual ao banco ou ao tráfego de produção.

## Conteúdo

- [`apps/api/`](apps/api/) — backend Go (`chi`, `pgx`/`sqlc`, `golang-migrate`, verificação de Firebase ID token). API pública e operações administrativas no mesmo serviço.
- [`apps/web/`](apps/web/) — frontend Next.js (App Router, TypeScript, Tailwind, PWA), incluindo a seção `/admin`.
- [`docs/infra-handoff.md`](docs/infra-handoff.md) — estado e decisões da infraestrutura Google Cloud.
- [`docs/app-handoff.md`](docs/app-handoff.md) — decisões e estado do workstream de aplicação.
- [`docs/frontend-audit-2026-09-08.md`](docs/frontend-audit-2026-09-08.md) — achados, correções e gate antirregressão do frontend.
- [`docs/guarda-civil-municipal-handoff.md`](docs/guarda-civil-municipal-handoff.md) — handoff de autoria do 8º módulo (Guarda Civil Municipal), em redação na branch `content/guarda-civil-municipal-trindade-2026`.
- [`infra/terraform/`](infra/terraform/) — Infrastructure as Code para o projeto `aprova-33`.
- [`cloudbuild.yaml`](cloudbuild.yaml) — pipeline de **validação/build**, sem push e sem deploy.
- [`cloudbuild-release.yaml`](cloudbuild-release.yaml) — pipeline de **release**, com build, push para Artifact Registry e deploy no Cloud Run.

## Estado atual

O APROVA está hospedado no Google Cloud e com os serviços principais operacionais em `us-central1`.

### Produção

- **API:** `aprova-api`  
  https://aprova-api-681658596417.us-central1.run.app
- **WEB:** `aprova-web`  
  https://aprova-web-681658596417.us-central1.run.app
- **Projeto GCP:** `aprova-33`
- **Região:** `us-central1`
- **Banco:** PostgreSQL 16 em Compute Engine (`aprova-db`, `e2-micro`), sem IP público.

### Conteúdo editorial

- Currículo oficial do curso `acs-trindade-pe-2026` organizado por disciplina e tópico do edital.
- Os 14 tópicos de Língua Portuguesa do edital estão concluídos em `content/staging/`, com 14 aulas e um banco inicial de 140 questões autorais.
- Conhecimentos Profissionais — ACS concluiu os 20 tópicos programáticos em staging, com 20 aulas e 200 questões na primeira camada robusta.

#### Cobertura de Conhecimentos Profissionais — ACS

| Bloco | Tópicos concluídos | Cobertura |
|---|---:|---|
| Território e cadastro | 1–3 | visitas domiciliares, identificação de famílias e atualização cadastral |
| Acompanhamento e risco | 4–7 | condições de saúde, acesso à unidade, vulnerabilidades e comunicação à equipe |
| Ciclos de vida | 8–9 | gestação/pré-natal e acompanhamento infantil |
| Condições e prevenção | 10–12 | condições crônicas, busca ativa vacinal, prevenção e hábitos saudáveis |
| Comunicação e vigilância | 13–15 | campanhas, seguimento após consultas/exames e comunicação de doenças e agravos |
| Educação, informação e equipe | 16–20 | atividades coletivas, registros, sistemas de informação, planejamento e atuação integrada |

Cada tópico possui aula própria, dez questões autorais validadas, cinco alternativas, gabarito único, explicação, dificuldade e tags. A conclusão dos 20 tópicos representa a primeira camada integral da disciplina; a ampliação do banco e a revisão editorial cruzada continuam necessárias antes de o módulo ACS ser considerado pronto.

Saúde Pública concluiu os quinze tópicos da primeira camada, com 15 aulas e 150 questões. O bloco cobre APS, determinantes sociais, epidemiologia, educação, humanização, modelos de atenção, controle social, políticas públicas, prevenção e promoção, programas, Redes de Atenção, SUS e as vigilâncias ambiental, epidemiológica e sanitária. Com Português, Conhecimentos Profissionais e Saúde Pública, o staging agora soma 64 aulas e 640 questões. Informática possui 15 de 15 tópicos na primeira camada, com os 15 tópicos concluídos, incluindo periféricos, gerenciamento de arquivos e vírus/malware.
- Questões oficiais são registradas por metadados, fonte e gabarito confirmado, sem reprodução integral; questões autorais possuem cinco alternativas, explicação, dificuldade e tags.
- O staging não está publicado. O importador schema v3 já persiste taxonomia, proveniência, dificuldade e status de revisão; a importação definitiva permanece bloqueada até a conclusão editorial do módulo, validação da migration e autorização explícita.
- O manifesto gerado de Português está em `content/generated/acs-trindade-pe-2026-portugues.schema-v3.json`; ele mantém o curso como rascunho e pode ser reproduzido por `node content/tools/build-portuguese-manifest.mjs`.

### Curso Enfermeiro — Trindade/PE 2026

O curso editorial compartilhado atende aos cargos de Enfermeiro da Atenção Básica, Enfermeiro da Atenção Primária à Saúde e Enfermeiro Plantonista, que possuem conteúdo programático e distribuição de questões idênticos no Edital nº 001/2026.

| Disciplina | Peso na prova | Tópicos do edital | Aulas no manifesto | Questões |
|---|---:|---:|---:|---:|
| Língua Portuguesa | 10/50 | 3 | 12 | 120 |
| Legislação em Saúde | 10/50 | 10 | 10 | 100 |
| Conhecimentos Profissionais — Enfermagem | 15/50 | 20 | 20 | 200 |
| Saúde Pública | 15/50 | 15 | 15 | 150 |
| **Total** | **50/50** | **48** | **57** | **570** |

Estado editorial verificado:

- 48/48 tópicos do edital cobertos;
- 32 tópicos atendidos por staging novo e 16 por reaproveitamento integral;
- 57 aulas, 570 questões e 2.850 alternativas no manifesto schema v3;
- 790 nós de taxonomia, incluindo subtópicos derivados das tags;
- dificuldades consolidadas: 169 fáceis, 225 médias e 176 difíceis;
- curso mantido como rascunho, com `is_published: false`;
- nenhuma importação ou publicação realizada nesta fase.

Arquivos principais:

- `content/enfermeiro-trindade-pe-2026-curriculum.json` — matriz oficial e política de reaproveitamento;
- `content/enfermeiro-trindade-pe-2026-v3.json` — manifesto importável;
- `content/tools/build-enfermeiro-manifest.mjs` — gerador reproduzível;
- `docs/enfermeiro-content-handoff.md` — auditoria, integração e critérios de aceite.

Antes da publicação ainda são obrigatórios: auditoria técnica independente por outra IA, com conferência integral das aulas e questões contra fontes oficiais atuais e registro dos achados; dry-run real do importador Go após integração na branch canônica; testes de backend e frontend; criação/validação do módulo `enfermeiro`; pesos 10/10/15/15; e autorização expressa.

### Curso Técnico de Enfermagem — Trindade/PE 2026

| Disciplina | Peso na prova | Tópicos do edital | Cobertos |
|---|---:|---:|---:|
| Língua Portuguesa | 10/50 | 9 | 9 |
| Informática | 10/50 | 15 | 15 |
| Conhecimentos Profissionais — Técnico de Enfermagem | 15/50 | 20 | 20 |
| Saúde Pública | 15/50 | 15 | 15 |
| **Total** | **50/50** | **59** | **59** |

Estado editorial verificado:

- 59/59 tópicos do edital cobertos, todos com aula e banco inicial de dez questões autorais em `content/staging/`;
- Português (9) e Informática (15) reaproveitam, com IDs próprios, o conteúdo idêntico já escrito para a branch do Agente de Combate às Endemias — não existiam no ACS, fonte originalmente prevista para reúso;
- Saúde Pública (15) referencia diretamente os arquivos compartilhados `content/staging/saude-publica-XX-*.json`, sem cópia;
- Conhecimentos Profissionais — Técnico de Enfermagem (20) tem conteúdo próprio integral: 10 tópicos já existiam de um workstream anterior, os 10 restantes foram concluídos nesta fase;
- branch editorial: `codex/tecnico-enfermagem-trindade-2026-content`;
- currículo: `content/tecnico-enfermagem-trindade-pe-2026-curriculum.json`;
- ainda não existe manifesto schema v3 nem gerador reproduzível para este curso — é o próximo passo antes de qualquer dry-run;
- nenhuma importação ou publicação realizada.

### Curso Farmacêutico — Trindade/PE 2026

| Disciplina | Peso na prova | Tópicos do edital | Cobertos |
|---|---:|---:|---:|
| Língua Portuguesa | 10/50 | 3 | 3 |
| Legislação em Saúde | 10/50 | 10 | 10 |
| Conhecimentos Profissionais — Farmácia | 15/50 | 20 | 20 |
| Saúde Pública | 15/50 | 15 | 15 |
| **Total** | **50/50** | **48** | **48** |

Estado editorial verificado:

- 48/48 tópicos do edital cobertos;
- Legislação em Saúde (9 de 10) e Português (2 de 3) reaproveitam, com IDs próprios, aulas já publicadas no manifesto do curso Enfermeiro; o tópico restante de cada disciplina (Decreto nº 7.508/2011 e Sintaxe, respectivamente) é conteúdo novo por não existir em nenhuma branch;
- Saúde Pública (15) referencia diretamente os arquivos compartilhados `content/staging/saude-publica-XX-*.json`;
- Conhecimentos Profissionais — Farmácia (20) é conteúdo novo integral;
- branch editorial: `codex/farmaceutico-trindade-2026-content`;
- currículo: `content/farmaceutico-trindade-pe-2026-curriculum.json`;
- ainda não existe manifesto schema v3 nem gerador reproduzível para este curso;
- nenhuma importação ou publicação realizada.

### Curso Agente de Combate às Endemias — Trindade/PE 2026

| Disciplina | Peso na prova | Tópicos do edital | Cobertos |
|---|---:|---:|---:|
| Língua Portuguesa | 10/50 | 14 | 14 |
| Informática | 10/50 | 15 | 15 |
| Conhecimentos Profissionais — Agente de Combate às Endemias | 15/50 | 20 | 20 |
| Saúde Pública | 15/50 | 15 | 15 |
| **Total** | **50/50** | **64** | **64** |

Estado editorial verificado:

- 64/64 tópicos do edital cobertos;
- o curso trazia `status: EDITORIAL_COMPLETE_PENDING_AI_AUDIT` de um workstream anterior, mas a auditoria encontrou Português, Informática e Saúde Pública (44 dos 64 tópicos) marcados como reaproveitamento do ACS sem que o ACS tivesse qualquer aula escrita para essas disciplinas;
- Saúde Pública (15) foi corrigida referenciando os arquivos compartilhados `content/staging/saude-publica-XX-*.json`, já existentes no repositório antes desta branch;
- Português (14) e Informática (15) não existiam em nenhuma branch e foram escritos do zero nesta fase;
- Conhecimentos Profissionais — Agente de Combate às Endemias (20) já era conteúdo novo genuíno de um workstream anterior, confirmado por auditoria;
- branch editorial: `codex/agente-endemias-trindade-2026-content`;
- currículo: `content/agente-endemias-trindade-pe-2026-curriculum.json`;
- ainda não existe manifesto schema v3 nem gerador reproduzível para este curso;
- nenhuma importação ou publicação realizada.

### Curso Professor I dos Anos Iniciais (1º ao 5º Ano) — Trindade/PE 2026

| Disciplina | Peso na prova | Tópicos do edital | Aulas no manifesto | Questões |
|---|---:|---:|---:|---:|
| Língua Portuguesa | 10/50 | 15 | 15 | 150 |
| Legislação para Professores | 10/50 | 11 | 11 | 110 |
| Conhecimentos Profissionais | 15/50 | 20 | 20 | 200 |
| Conhecimentos Pedagógicos | 15/50 | 20 | 20 | 200 |
| **Total** | **50/50** | **66** | **66** | **660** |

Estado editorial verificado (branch mais madura das quatro em desenvolvimento — já possui manifesto gerado, scripts próprios de build/auditoria/sanitização e validação em CI):

- 66/66 tópicos do edital cobertos, todos com arquivo real em `content/staging/`;
- manifesto schema v3 já gerado e estruturalmente validado: 660 questões, cinco alternativas e um gabarito único cada, sem IDs duplicados, sem título/status ausente;
- 100% das questões marcadas `INEDITA_APROVA_VALIDADA` — nenhum texto de prova de terceiros foi reproduzido;
- 51 dos 66 tópicos possuem citação de calibração editorial (`official_igeduc_evidence`) referenciando um edital real da mesma banca (IGEDUC) aplicado em Pão de Açúcar/AL para o mesmo cargo — apenas número da questão e gabarito, nunca o enunciado;
- essas citações ficam restritas ao `curriculum.json`; um script próprio (`content/tools/sanitize-professor-i-public-references.mjs`) remove ativamente qualquer referência residual do nome do município de origem ou de blocos de "evidências de cobrança" que tenham vazado para o `content_markdown` das aulas, garantindo que o aluno nunca veja a fonte de calibração;
- curso mantido como rascunho, com `is_published: false`, `module_slug: professor-i-anos-iniciais`;
- branch: `feat/professor-i-anos-iniciais-trindade-2026`;
- arquivos principais: `content/professor-i-anos-iniciais-trindade-pe-2026-curriculum.json` (matriz oficial), `content/professor-i-anos-iniciais-trindade-pe-2026-v3.json` (manifesto importável), `content/tools/build-professor-i-anos-iniciais-manifest.mjs` (gerador), `content/tools/audit-professor-i-editorial.mjs` (auditoria estrutural), `content/tools/sanitize-professor-i-public-references.mjs` (proteção contra vazamento de referência);
- nenhuma importação ou publicação realizada.

### Etapas até a produção (Técnico de Enfermagem, Farmacêutico, ACE e Professor I)

Nenhum dos quatro cursos acima foi importado nem publicado. Professor I já tem manifesto gerado e validado estruturalmente, adiantando os passos 1–2 abaixo; os outros três ainda precisam do gerador de manifesto. Faltam, nesta ordem:

1. escrever o gerador de manifesto schema v3 de cada curso que ainda não tem um (`content/tools/build-<curso>-manifest.mjs`), seguindo o padrão de `build-enfermeiro-manifest.mjs`/`build-professor-i-anos-iniciais-manifest.mjs`;
2. `go test ./...` e dry-run do importador (`content-import -dry-run`) para cada manifesto gerado;
3. auditoria técnica independente do conteúdo (como feito para o Enfermeiro) e correção dos achados;
4. merge/integração de cada branch editorial na branch canônica;
5. backup do banco de produção;
6. importação real (sem `-replace`, por serem cursos novos) mediante autorização expressa;
7. restauração manual de `exam_weight_percent` por disciplina, já que não faz parte do schema de import;
8. concessão de entitlement de acesso aos cursos conforme o plano/assinatura;
9. deploy do app somente se houver mudança de código (a plataforma já é agnóstica de curso);
10. teste de fumaça em produção antes de considerar o curso disponível a alunos reais.

### Critério de conclusão do módulo ACS

O módulo **não é considerado pronto** apenas porque uma disciplina ou um manifesto foi concluído. A conclusão exige:

1. todos os tópicos do conteúdo programático oficial mapeados na taxonomia;
2. uma aula robusta por tópico, cobrindo conceito, regras, exceções, pegadinhas, padrão da banca, exemplos e estratégia de resolução;
3. questões oficiais catalogadas por metadados e questões autorais revisadas, com cinco alternativas, gabarito único, explicação, dificuldade e múltiplas tags quando aplicável;
4. banco maior que a camada editorial inicial de dez questões por aula, suficiente para troca, revisão, randomização e simulados;
5. validação estrutural pelo schema v3 e revisão editorial cruzada;
6. importação e publicação somente após autorização expressa.

| Disciplina | Peso na prova | Estado editorial |
|---|---:|---|
| Língua Portuguesa | 10/50 | 14 tópicos, 14 aulas e 140 questões na primeira camada robusta; ampliação do banco ainda prevista |
| Informática | 10/50 | 15/15 tópicos, 15 aulas e 150 questões na primeira camada robusta; ampliação e revisão ainda previstas |
| Conhecimentos Profissionais — ACS | 15/50 | 20/20 tópicos, 20 aulas e 200 questões na primeira camada robusta; ampliação e revisão ainda previstas |
| Saúde Pública | 15/50 | 15/15 tópicos, 15 aulas e 150 questões na primeira camada robusta; ampliação e revisão ainda previstas |

Portanto, o módulo ACS permanece **em desenvolvimento** e não deve ser publicado.

### Aplicação

- Modelo de domínio com `plans`, `subscriptions`, `courses`, `subjects`, `questions` e `question_options`.
- CRUD administrativo de cursos, disciplinas, questões, alternativas e planos.
- Entitlement por usuário com uma assinatura ativa por usuário.
- Catálogo público separado do admin em `/api/courses`, consumindo somente cursos publicados.
- Autenticação Firebase no cliente e verificação de ID token na API.
- Autorização administrativa ainda baseada temporariamente no e-mail privilegiado; a migração obrigatória para `users.role = admin` permanece pendente no backend.
- PWA instalável.
- No celular, o menu lateral abre como drawer expandido, com identificação do aluno e rótulos completos; a preferência de recolhimento continua exclusiva do desktop.
- Testes de integração Go contra PostgreSQL real via `docker-compose.yml`.

### Infraestrutura

- VPC `aprova-vpc` e subnet `aprova-subnet` (`10.10.0.0/24`).
- VM `aprova-db` com disco persistente de **30 GB** e sem IP público.
- **Cloud NAT não utilizado**, preservando o desenho de baixo custo.
- Artifact Registry em `us-central1`, repositório `aprova`, com pacotes `api` e `web`.
- Cloud Storage para assets e arquivos de origem dos builds.
- Secret Manager e IAM provisionados conforme a arquitetura do projeto.

### Controle de versões e custos

O projeto passou por saneamento de uma acumulação anterior de imagens/revisões causada por builds e deploys repetidos.

Estado atual:

- **Cloud Run:** 5 revisões preservadas para `aprova-api` e 5 para `aprova-web`.
- **Artifact Registry:** 5 versões de `api` e 5 de `web`.
- Política de limpeza do Artifact Registry:
  - mantém as **5 versões mais recentes** de cada pacote;
  - remove versões com mais de **1 dia**, respeitando a retenção das 5 mais recentes.
- Vulnerability scanning automático do Artifact Analysis está desativado neste projeto.
- O bucket `gs://aprova-33_cloudbuild` possui lifecycle para exclusão de objetos após **3 dias**.
- O bucket de assets `gs://aprova-assets-919c4371` foi verificado e estava vazio no momento da auditoria.
- O Soft Delete dos buckets permanece configurado em **7 dias**.

## CI/CD

### Validação

`cloudbuild.yaml` executa somente a construção das imagens de API e WEB. Ele **não publica imagens no Artifact Registry e não cria revisões no Cloud Run**.

Uso:

```bash
gcloud builds submit \
  --project=aprova-33 \
  --region=us-central1 \
  --config=cloudbuild.yaml \
  .
```

### Release

`cloudbuild-release.yaml` é reservado para publicação em produção. Ele executa build, push e deploy da API e do WEB.

Uso:

```bash
gcloud builds submit \
  --project=aprova-33 \
  --region=us-central1 \
  --config=cloudbuild-release.yaml \
  --substitutions="_FIREBASE_API_KEY=${FIREBASE_API_KEY},_FIREBASE_APP_ID=${FIREBASE_APP_ID}" \
  .
```

As configurações públicas do Firebase utilizadas no build do frontend são fornecidas no momento do release, em vez de ficarem duplicadas nos arquivos de pipeline.

> ⚠️ **`_FIREBASE_API_KEY` e `_FIREBASE_APP_ID` nunca podem vir de um exemplo, de um
> comando colado de outra conversa/chat, nem de um template com `...`/placeholder.**
> Sempre do Firebase Console (⚙️ Configurações do projeto → Geral → Seus apps → app Web
> → Config do SDK). Em 2026-09-17 um valor com o formato certo mas o conteúdo errado
> passou pela checagem do pipeline, foi parar em produção e derrubou o login para todo
> mundo até um rollback manual de revisão. O pipeline agora também valida a chave ao
> vivo contra o Firebase (`verify-firebase-key-live` em `cloudbuild-release.yaml`), mas
> isso é uma segunda trava — não substitui usar o valor real desde o início. Detalhes em
> `docs/infra-handoff.md`, seção "Incidente de chave Firebase inválida em produção".

### GitHub Trigger

O trigger `aprova-deploy`, associado à branch `claude/aprova-app-structure-build-sjjy5p`, está **desativado**. O objetivo é evitar consumo automático de Cloud Build durante o desenvolvimento e deixar o release de produção explícito.

## Arquitetura

```text
GitHub (luandev93/aprova)
        │
        ├── cloudbuild.yaml
        │       └── validação/build
        │
        └── cloudbuild-release.yaml
                └── build → push → deploy
                              │
                              ▼
                       Artifact Registry
                              │
                              ▼
                          Cloud Run
                        ┌─────┴─────┐
                        │           │
                      WEB          API
                                    │
                                    ▼
                         PostgreSQL / aprova-db
                         Compute Engine e2-micro
                         sem IP público

Cloud Storage → assets / fontes de build
Firebase Auth → autenticação de usuários
```

## Regras operacionais

1. **Não usar `cloudbuild.yaml` como pipeline de produção.** Ele é somente validação/build.
2. **Produção somente via `cloudbuild-release.yaml`.**
3. Não executar múltiplos releases para a mesma alteração sem necessidade.
4. Preservar a restrição de custo baixo/Always Free sempre que compatível com a arquitetura.
5. Não reativar automações de deploy sem revisar o fluxo de publicação e retenção.
6. Alterações de infraestrutura devem ser refletidas nos handoffs e, quando apropriado, em Terraform.
7. Nunca registrar credenciais ou segredos reais no README ou no repositório.
8. `_FIREBASE_API_KEY`/`_FIREBASE_APP_ID` do release sempre do Firebase Console, nunca de exemplo/template/outro chat — ver aviso na seção Release e `docs/infra-handoff.md`.

## Próximos passos

### Conteúdo

- Língua Portuguesa possui a primeira camada robusta concluída em staging.
- Conhecimentos Profissionais — ACS possui a primeira camada integral concluída. Saúde Pública concluiu os 15 tópicos da primeira camada, encerrando com vigilância ambiental, epidemiológica e sanitária. Informática possui 15 de 15 tópicos concluídos; o próximo marco editorial é ampliar os bancos além das dez questões iniciais e executar revisão cruzada das quatro disciplinas. As duas disciplinas representam 30 das 50 questões da prova.
- Completar Informática e ampliar os bancos de todas as matérias além da camada inicial de dez questões por aula.
- Fazer revisão editorial cruzada antes de considerar o módulo ACS concluído.
- Técnico de Enfermagem (59/59), Farmacêutico (48/48), Agente de Combate às Endemias (64/64) e Professor I dos Anos Iniciais (66/66) têm manifesto schema v3 gerado e validado com `go test ./...` + `content-import -dry-run`, além de auditoria técnica independente (contagem de questões/alternativas, gabarito único, `topic_keys` referenciando tópicos declarados, ausência de conteúdo vazio). Os quatro branches editoriais foram mergeados nesta branch canônica, e os seis cursos já foram importados e publicados em produção.
- Durante a auditoria de ACE, um gerador que varria `content/staging/` por prefixo (`portugues-`, `informatica-`) foi descartado: ele capturava silenciosamente os arquivos genéricos do ACS (`APROVA-PORT-*`, curso `acs-trindade-pe-2026`) em vez do conteúdo próprio de ACE (`APROVA-ACE-PORT-*`, arquivos `ace-portugues-*`/`ace-informatica-*`) apontado pelo `staging_file` de cada tópico no curriculum.json. O gerador canônico dos três módulos adicionados é `content/tools/build-added-module-manifests.mjs`, que lê `staging_file` do curriculum e ainda valida que disciplina e tópico do staging conferem com a matriz oficial.
- A expansão de questões difíceis (`feat/expand-hard-questions-30pct`) acrescentou 1.080 questões `DIFICIL` de autoria curada aos seis cursos, em política estritamente aditiva: a baseline de cada curso permanece integralmente preservada (651, 640, 574, 480, 660 e 590 questões verificadas enunciado por enunciado). A camada autoral fica em `content/question-expansion-authored/` e só entra nos manifests via `content/tools/apply-authored-question-expansion.mjs`, executado **depois** dos geradores. Regenerar manifests sem esse passo descarta as 1.080 questões sem emitir erro.
- O bloco compartilhado de Saúde Pública (`content/staging/saude-publica-XX-*.json`), que serve ACS, ACE, Enfermeiro e Técnico de Enfermagem ao mesmo tempo, recebeu camada aditiva de 192 questões no padrão descrito pelo item 3.1.7 do edital (enunciado completo com comando de prova, distratores plausíveis, situações-problema), em 12 das 15 aulas. Faltam políticas públicas, programas de saúde pública e vigilância ambiental.
- Cinco provas reais do Instituto IGEDUC (260 questões) foram medidas para calibrar a redação de questão nova: a banca escreve enunciado com média de 648 caracteres, 78% acima de 300, e usa formato multi-item em 23% da prova — contra média de 157 caracteres e 0% acima de 300 na camada autoral original. A especificação está em `docs/igeduc-question-calibration.md`, com incidência por tema extraída das mesmas provas. Enfermeiro e Professor I receberam os dois primeiros lotes calibrados (64 questões cada, média 461 e 455 caracteres), somando 128 questões `DIFICIL` novas, todas aditivas.
- O canal `content/question-expansion-authored/` foi verificado como o único que alcança os **seis** cursos: por gravar direto no manifesto, ele contorna o congelamento de ACE, Farmacêutico e Técnico. O congelamento continua bloqueando apenas teoria de aula (`content_markdown`), não questão nova.
- Defeito encontrado no primeiro lote calibrado: 97% (Enfermeiro) e 100% (Professor I) das questões novas tinham gabarito na letra B, porque o formato multi-item foi escrito sempre com a mesma combinação correta. A distribuição desse lote foi rebalanceada para 13/13/13/13/12 entre A e E, e a conferência do gabarito passou a integrar os alvos de aceite de lote — mas a correção ficou restrita àquelas duas aulas.
- **Auditoria de vício de gabarito em toda a base (todos os módulos) e correção geral.** Medido nas ~5.187 questões dos 6 manifestos: o vício descrito acima não era um caso isolado — cada um dos 6 cursos tinha ao menos uma disciplina com o gabarito concentrado em uma única letra (pior caso: Informática do Agente de Combate às Endemias e do Técnico de Enfermagem, 95–97%; várias disciplinas de Saúde Pública entre 70–82%; algumas aulas de Informática em 100%), tanto na baseline legada quanto no restante da camada `[EXPANSAO_DIFICIL_30]`. Um segundo vício, independente: em 5 dos 6 cursos a alternativa correta tinha em média 28–37 caracteres a mais que as erradas. Corrigido o primeiro por `content/tools/rebalance-answer-key.mjs`, que reordena as 5 alternativas de cada questão (sem tocar enunciado, explicação ou corpo de alternativa) até a concentração máxima de letra cair para 20–21% em todas as 24 disciplinas dos 6 cursos — novo passo obrigatório e final da ordem de regeneração, guardado por `content/tools/audit-answer-key-balance.mjs`. O vício de comprimento foi então tratado por decisão editorial explícita do dono do produto (reescrever alternativa de questão existente é vedado por padrão pela política aditiva, mas essa correção específica foi autorizada): das 5.187 questões, 780 (15%) tinham a correta com mais de 2,5× o tamanho médio das erradas — o recorte mais explorável. Em cada uma, reescreveu-se só a alternativa errada mais curta (não as outras 3, nem o enunciado, nem a correta) para virar um distrator "quase certo" — mesma estrutura da correta, 70–110% do seu tamanho, com um fato/conceito-chave trocado para continuar inequivocamente errada. Escrito por 6 agentes em paralelo (um por curso) e conferido item a item (comprimento, ausência de duplicata, coerência com a explicação) antes de aplicar. Resultado: razão >2,5× caiu de 780 para 37 questões (0,7%); razão média da base caiu de 1,74 para 1,57. As ~2.100 questões na faixa 1,5×–2,5× continuam pendentes — fica dimensionado, não escondido (seção 11 do handoff). De brinde, o processo achou e corrigiu um bug pré-existente não relacionado (duas alternativas idênticas na mesma questão de ACS). Como efeito colateral do vício de gabarito, o fingerprint que a trava de baseline usa para provar que nada foi removido (`content/question-expansion-baseline.json`) passou a ignorar a ordem das alternativas — migrado uma única vez, com correspondência 1:1 verificada nos 6 cursos (651/574/660/640/480/590 fingerprints, zero sem par); a correção de comprimento, por alterar texto de verdade, exigiu uma segunda migração pontual dos fingerprints das ~706 questões da baseline congelada que ela tocou. Detalhes em `docs/igeduc-question-calibration.md` e `docs/content-authoring-handoff.md` (seções 4, 8 e 11).
- **Canal desafio (`content/desafio-simulado/`): 1.000 questões inéditas `DIFICIL` só nos simulados, sem reimportar curso.** `content-import` só sabe criar curso do zero ou `-replace` (que apaga histórico do aluno via `ON DELETE CASCADE`); não havia como acrescentar questão a um curso já publicado sem esse risco. Novo caminho aditivo — `apps/api/internal/contentimport/challenge.go` + `cmd/insert-challenge-questions` — só executa `INSERT` em `questions`/`question_options` de disciplinas já existentes, nunca `DELETE`, nunca cria vínculo em `lesson_questions`: a questão fica invisível na aula (`course_study.go` exige esse vínculo) e só é sorteada pelo simulado (`mock_exams.go` seleciona por `subject_id`). Testado de ponta a ponta num Postgres local com as 18 migrations reais, os 6 manifestos importados e um aluno com resposta registrada: histórico intacto, zero vínculo de aula nas 1.000 novas, presentes no pool do simulado, reexecução idempotente (skip por enunciado duplicado). Conteúdo escrito por 6 agentes em paralelo, gabarito pré-sorteado e balanceado por disciplina antes da redação (não corrigido depois) e as 5 alternativas de cada questão já nascendo com comprimento comparável — os dois vícios das linhas acima simplesmente não existem neste lote. Resultado por curso: ACS 1039→1129, Agente de Combate às Endemias 832→1022, Enfermeiro 1003→1093, Farmacêutico 624→884, Professor I 922→1052, Técnico de Enfermagem 767→1007. Verificado nas 1.000: 0 erros de schema, gabarito A=202/B=203/C=197/D=199/E=199, enunciado médio 439 caracteres (92% acima de 300, dentro do padrão IGEDUC). A distribuição inicial seguiu peso proporcional entre cursos, não o déficit de cada um até 1.000, e deixou o Farmacêutico 116 questões abaixo da marca — corrigido no mesmo dia com um segundo lote (mesmo processo, mesmas travas, deduplicado contra as 884 já existentes), fechando o curso em **1.000 exatas**. Total geral do canal desafio: **1.116 questões**, todos os 6 cursos acima de 1.000. Detalhes, formato do arquivo e comando de produção em `docs/content-authoring-handoff.md`, seção 14.
- Auditoria contra o Anexo II do edital: a cobertura do conteúdo programático é integral nos quatro cursos novos, sem nenhuma lacuna. Duas pendências conhecidas: ACE e ACS têm 14 tópicos de Língua Portuguesa onde a seção II.F (nível médio/técnico) lista 9 — os 5 excedentes pertencem à seção II.A (magistério) e deveriam ser marcados como `COMPLEMENTAR` em `curriculum_topics.priority`; e `subjects.exam_weight_percent` guarda a proporção de questões (20/20/30/30), não o peso real na nota definido pelo item 3.1.5 (Língua Portuguesa 20%, demais gerais 14%, Conhecimentos Profissionais 40,5%, demais específicos 25,5%).

### Aplicação

- Executar a suíte Go do importador schema v3 em ambiente com toolchain e PostgreSQL.
- Implementar autorização administrativa por `users.role` no backend.
- Manter a auditoria de regressão do frontend antes de cada release.

### Infraestrutura

- Validar funcionalmente o ambiente de produção: login, frontend, API e persistência no PostgreSQL.
- Acompanhar o custo real após o saneamento e verificar a redução física do armazenamento do Artifact Registry após a coleta interna.
- Evoluir o fluxo de CI/CD quando houver necessidade de automação, mantendo separação clara entre validação e release.
- Manter o deploy bloqueado até autorização expressa.
- Manter [`docs/infra-handoff.md`](docs/infra-handoff.md) e [`docs/app-handoff.md`](docs/app-handoff.md) como documentos de continuidade detalhada.


### Diagnóstico de desempenho e simulados

- O perfil separa acertos e erros em gráficos por tópico principal do edital,
  considerando somente a tentativa mais recente de cada questão.
- Cada questão conta uma única vez; vínculos filhos da taxonomia são
  consolidados no tópico-pai para orientar a revisão sem duplicar resultados.
- O resultado do simulado pode ser compartilhado pelo recurso nativo do
  dispositivo ou copiado como texto, sem dados pessoais e com detalhamento
  por disciplina.
- O próximo passo adaptativo é usar esse diagnóstico para priorizar
  automaticamente aulas e questões dos tópicos com maior dificuldade.

Essas capacidades estão versionadas no GitHub e não devem ser confundidas
com o estado efetivamente publicado no Google Cloud.
