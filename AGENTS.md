# O APROVADO — instruções para agentes e colaboradores

Vale para qualquer assistente ou pessoa que mexa neste repositório. Instruções
posteriores do proprietário (LUAN) têm precedência. Leia também os `AGENTS.md`
das pastas que for alterar (ex.: `apps/web/AGENTS.md`).

## Produto

- **Nome nas telas: O APROVADO** (domínio `oaprovado.com.br`). O repositório,
  os serviços e parte dos documentos legais ainda se chamam APROVA; não renomeie
  serviços, buckets ou projetos do Google Cloud.
- **Método APROVADO** (`courses.teaching_method = QUESTOES_PRIMEIRO`, hoje no ACS):
  matéria → assunto → banco de questões de provas anteriores. O aluno escolhe a
  alternativa, confirma e recebe embaixo o **comentário em formato de aula**:
  a regra (por que é assim), a análise de cada alternativa e macete/dicas quando
  houver. Não há aula prévia antes do carrossel; o resumo fica recolhido.
  Detalhes: `docs/metodo-aprovado/ACS_METODO_APROVADO.md`.
- **Trilha de aprendizado:** assuntos na ordem do básico ao avançado, com selo
  **"Mais cobrado"** (25% com mais questões de provas oficiais) e escolha livre.
  Ordem em `apps/web/src/data/trilha-aprendizado.ts`; regras em
  `docs/trilha-aprendizado.md`.
- **Cursos nomeados por cargo + banca, nunca pela cidade.** Ex.: "Preparação ACS —
  Banca Instituto IGEDUC". A comunicação diz que a preparação é focada no cargo.
- **Frontend e identidade visual** (paleta, raposa, componentes) são mantidos;
  mudança de método não é redesenho. Veja `DESIGN.md` e `UX-CONTRACT.md`.
- **Landing e materiais públicos:** nunca citar, linkar ou copiar cursinhos
  concorrentes (Estratégia, Qconcursos etc.); eles servem só de referência interna.
  Link só para fonte oficial: edital, diário oficial, órgão, prefeitura, câmara,
  governo ou banca, incluindo notícia oficial de previsão. Sem fonte oficial, sem
  link. Dados dos concursos: `apps/web/src/data/concursos-2027.ts`.

## Ramos e Git

- **Base de produção: `fix/harrison-frontend-polish-2026-11-14`.** Não há `main`.
  Trabalhe em ramo próprio a partir dela e abra PR em rascunho contra ela.
- Sem force-push, rebase ou amend em ramo de outra pessoa; atualize com merge.
- Commit/push e merge não são deploy. Nenhum workflow do GitHub chama o gcloud.
- Não guarde segredos, `DATABASE_URL`, chaves ou dados de alunos no repositório,
  em notas ou em logs.

## Publicar (Cloud Run, projeto `aprova-33`)

Use `scripts/publicar.sh` (manual em `docs/PUBLICAR.md`). Ele compara o que está
no ar com o HEAD da base e refaz só o que mudou:

```bash
scripts/publicar.sh --dry-run      # plano, só leitura
scripts/publicar.sh                # build + prévia sem tráfego (tag pub-<sha>) + checagens
scripts/publicar.sh --promover     # 100% para as revisões novas, por nome
```

- Publicar em produção (deploy, migração, carga, limpeza) só com GO do
  proprietário, passo a passo, com o custo dito antes.
- **Migração** nunca vai pelo script: tem passo próprio, com backup e GO. Não use
  `down` como rollback rotineiro; prefira voltar o tráfego e corrigir para frente.
- **Prévias:** a API no ar precisa aceitar a origem das prévias do web (CORS),
  senão a prévia abre sem dados. `publicar.sh` confere e libera com
  `--liberar-cors-previa` (ver `docs/PUBLICAR.md`).
- **Tráfego:** promova sempre por nome de revisão
  (`update-traffic --to-revisions=<revisão>=100`). Nunca `--to-latest`.
  Guarde a revisão anterior para rollback.

## Conteúdo e banco

- Atualize curso existente com `content-import -sync` (chave estável por questão).
  `-replace` apaga progresso e é recusado quando há alunos; não use.
  Regras: `docs/metodo-aprovado/EDICAO_DE_CONTEUDO_SEM_PERDER_PROGRESSO.md`.
- Carga só de curso pedido explicitamente (`publicar.sh --conteudo <slug>`).
  Curso que nunca teve `-sync` exige ensaio numa cópia do backup antes
  (`--primeiro-sync-ensaiado`).
- Sempre backup lógico (`pg_dump -Fc`) antes de escrever no banco, e ensaio
  `-sync -dry-run` antes da gravação. **Pare se o ensaio arquivar questões ou
  trocar gabarito**, e depois confira que uma segunda passada não muda nada.
- Troca só de título: `publicar.sh --titulos` (não mexe em questões).
- Nunca reutilize nem troque a `key` de uma questão.
- O banco de produção é PostgreSQL 16 na VM privada `aprova-db` (acesso por IAP);
  carga em massa roda como Cloud Run Job na `aprova-vpc`, não pelo túnel.

## Custo

- Avise o custo antes de qualquer ação que possa gastar no Google Cloud, no
  GitHub ou no Neon. Prefira fazer o trabalho no ambiente do assistente.
- Cloud Build só com `machineType: E2_STANDARD_2` (franquia gratuita). O
  `cloudbuild-candidate.yaml` usa `E2_HIGHCPU_8`, que é pago: não use para
  publicar. O `publicar.sh` confere a franquia e para se o build fosse cobrado.
- Cloud Run com mínimo zero; nada de instâncias sempre ligadas sem pedido.

## Fechamento de cada tarefa

- Rode as verificações do que mudou (lint, typecheck, testes, `bash -n`/`shellcheck`
  em scripts) e informe o resultado real, sem declarar sucesso sem evidência.
- Atualize README, status e handoff quando houver mudança significativa.
- Registre decisões e pendências para que outra sessão continue sem o histórico
  da conversa.
