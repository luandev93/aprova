# APROVA
### Não perca tempo procurando material. Ganhe tempo estudando.

Plataforma de preparação para concursos, com aulas, questões comentadas, simulados e acompanhamento de progresso. Backend **Go**, frontend **Next.js** e infraestrutura **Google Cloud**.

---

## Frente ativa · PMPE QOM — Clínica Geral

![Progresso: banco aprovado e coleta por tópico](docs/pmpe-qom-clinica-geral-2026/progress.svg)

A barra de coleta mede pesquisa provisória; a barra de aprovação mede a meta mínima de 3.000 questões.

Curso para **2º Tenente · cargo 402 · Instituto AOCP · 2026/2027**. Esta branch organiza pesquisa e produção editorial com evidência, revisão e continuidade entre sessões.

| Objetivo | Estado |
|---|---|
| Percurso de aproximadamente 140h | Proposta pedagógica provisória |
| ≥3.000 questões líquidas | 0 aprovadas; **faltam3.000** |
| ≥2.000 questões anteriores verificadas/publicáveis | 410 referências localizadas; 0 aprovadas |
| ≥1.000 inéditas aprovadas | Autoria aguarda marco 1 |
| Prova prevista em 21/02/2027 | Extraída do cronograma enviado; retificações pendentes |
| Publicação | Bloqueada |

**Conteúdo já estruturado: 135 questões completas e 675 alternativas; 135 comentadas em primeira autoria.** [PMGO:37 questões](content/pmpe-qom-clinica-geral-2026/staging/pmgo-2022.json) · [PMRN:60 questões](content/pmpe-qom-clinica-geral-2026/staging/pmrn-2022.json) · [IBFC:38 questões](content/pmpe-qom-clinica-geral-2026/staging/ibfc-2023.json). Gabaritos históricos conciliados e vínculos ao edital registrados; todos os itens em revisão e sem publicação. [Comentários PMGO em primeira autoria](docs/pmpe-qom-clinica-geral-2026/CLINICAL_REVIEW_BATCH_004.md) · [14 novos comentários PMRN](docs/pmpe-qom-clinica-geral-2026/PUBLIC_HEALTH_REVIEW_BATCH_001.md) · [10 novos comentários clínicos PMRN](docs/pmpe-qom-clinica-geral-2026/CLINICAL_REVIEW_PMRN_BATCH_001.md) · [Ampliação de bancas](docs/pmpe-qom-clinica-geral-2026/EXPANDED_BOARDS_RESEARCH.md).

**Checkpoint057:** 135 estruturadas e comentadas; primeira redação do lote concluída, revisão independente pendente. [Saldo atualizado da meta](docs/pmpe-qom-clinica-geral-2026/GOAL_PROGRESS.md) · [38 questões IBFC completas](docs/pmpe-qom-clinica-geral-2026/IBFC_STAGING.md).

[**Abrir painel do curso →**](docs/pmpe-qom-clinica-geral-2026/README.md)

[Status](docs/STATUS.md) · [Handoff](docs/HANDOFF.md) · [Especificação](docs/pmpe-qom-clinica-geral-2026/SPEC.md) · [Matriz do edital](docs/pmpe-qom-clinica-geral-2026/EDITAL_MATRIX.md)

> Branch: `content/pmpe-qom-clinica-geral-2026`. Matriz extraída, ainda não congelada. Português aguarda confirmação oficial. Pesquisa e curso publicado têm estados distintos.

## Continuar de onde paramos

1. Ler este README, STATUS, HANDOFF e SPEC.
2. Seguir o primeiro item pendente e registrar evidências no documento correspondente.
3. Atualizar STATUS, status.json e HANDOFF no mesmo commit de toda alteração significativa.
4. Regerar os indicadores com `python3 scripts/pmpe_progress.py --write` e executar `python3 scripts/pmpe_checkpoint.py --check` antes de registrar o checkpoint.

A validação documental no GitHub verifica essa rotina e confere as contagens contra o catálogo individual. A suíte de integridade inclui 54 testes; aprovação dos tópicos médicos exige revisão clínica atual; CE-20 (legislação) exige revisão normativa atual. Toda aprovação exige proveniência de revisão válida. Cada sessão deve deixar alterações versionadas e um próximo passo concreto, sem depender da memória do chat.

## Estrutura da plataforma

| Caminho | Responsabilidade |
|---|---|
| [apps/api](apps/api/) | API Go · chi · pgx/sqlc · Firebase Auth |
| [apps/web](apps/web/) | Next.js · TypeScript · Tailwind · PWA |
| [content](content/) | Matrizes, autoria, ferramentas e manifestos schema v3 |
| [docs](docs/) | Decisões, auditorias e continuidade |
| [infra/terraform](infra/terraform/) | Infraestrutura Google Cloud |

```mermaid
flowchart TD
  Web["Next.js · Cloud Run"] --> API["Go API · Cloud Run"]
  API --> DB["PostgreSQL · VM privada"]
  Auth["Firebase Auth"] --> Web
  API --> Assets["Cloud Storage"]
```

Arquitetura preservada: projeto `aprova-33`, região `us-central1`, PostgreSQL privado. Referências operacionais detalhadas em [infra-handoff](docs/infra-handoff.md) e [app-handoff](docs/app-handoff.md). Não interpretar documentação histórica como consulta ao estado atual de produção.

## Qualidade e release

Conteúdo novo precisa de edital confirmado, fonte rastreável, direito de uso, atualização clínica/normativa, revisão editorial, anti-reuso e auditoria de gabaritos. Schema válido e quantidade suficiente são apenas parte dos gates.

[cloudbuild.yaml](cloudbuild.yaml) é validação/build. [cloudbuild-release.yaml](cloudbuild-release.yaml) é release deliberado. Importação exige dry-run e backup validado; curso novo entra unpublished. Publicação depende de ordem expressa. Credenciais nunca entram no repositório.

## Documentação anterior

O [README anterior preservado](docs/APROVA_LEGACY_README.md) reúne histórico das demais frentes, decisões de custos e operação. A referência médica de Exu está na [branch integrada de conteúdo](https://github.com/luandev93/aprova/tree/codex/integracao-medico-exu-final); orienta qualidade sem autorizar cópia ou integração automática.

[Mapa de lacunas por tópico](docs/pmpe-qom-clinica-geral-2026/TOPIC_COVERAGE.md): pesquisa provisória derivada do corpus; 62/62 tópicos com candidatas provisórias; CE-11 com candidata ampla ainda sem gabarito; nenhum com itens publicáveis.
