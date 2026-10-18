# APROVA — Curso Enfermeiro Trindade/PE 2026

> Estado editorial do workstream paralelo de conteúdo. Nenhum item deste
> documento autoriza importação, publicação ou deploy.

## Repositório e isolamento

- Repositório: `luandev93/aprova`
- Branch editorial: `codex/enfermeiro-trindade-2026-content`
- Branch-base: `claude/aprova-app-structure-build-sjjy5p`
- Currículo: `content/enfermeiro-trindade-pe-2026-curriculum.json`

A branch separada evita conflito com o workstream simultâneo do frontend.

## Guardrails de continuidade e concorrência

Antes de continuar qualquer workstream, verificar o estado remoto completo e a
ancestralidade da branch recebida. Em clone Git, usar:

```bash
git fetch origin
git ls-remote --heads origin
git log --oneline -10 <branch-recebida>
git merge-base --is-ancestor <branch-recebida> origin/claude/aprova-app-structure-build-sjjy5p \
  && echo "está atualizada" \
  || echo "DIVERGIU — não confie só nesta branch"
```

Regras obrigatórias:

- a branch canônica de desenvolvimento é
  `claude/aprova-app-structure-build-sjjy5p`;
- nunca declarar que um recurso não existe antes de verificar todas as branches
  remotas;
- o frontend/carrossel pode evoluir em branch própria, mas sua existência e
  publicação remota precisam ser verificadas a cada retomada;
- esta branch editorial foi verificada em 08/09/2026: estava 2 commits à frente,
  0 atrás da canônica, com merge-base `ebd7a33537c6bfad21b2c1da8cc8b15209fbb1e1`;
- antes de criar migration, consultar novamente a maior numeração na branch-base;
  no snapshot verificado existiam migrations até `000008_content_taxonomy`;
- não reservar antecipadamente `000009`, pois outro workstream pode utilizá-la;
- `content/staging/` contém rascunhos e nunca deve ser importado ou publicado
  automaticamente;
- manter `curriculum_topics`, `question_sources`, `lesson_topics` e
  `question_topics`, com as fontes exatas `OFICIAL_IGEDUC`,
  `OFICIAL_OUTRA_BANCA`, `INEDITA_APROVA_VALIDADA` e
  `LEGADO_NAO_OFICIAL`;
- reler `docs/content-import.md` e validar o importador real antes de qualquer
  carga. No snapshot de 08/09/2026, o documento ainda descrevia schema v2;
- antes de criar documento em `docs/`, listar os nomes existentes. Já existem
  `app-handoff.md`, `content-import.md`,
  `frontend-audit-2026-09-08.md` e `infra-handoff.md` na canônica;
- handoffs e auditorias só podem chamar algo de pronto após conferir os arquivos
  e executar as validações aplicáveis, como `npm run build` e `go test ./...`;
- registrar separadamente: **versionado no GitHub**, **configurado no Google
  Cloud** e **efetivamente publicado em produção**.

## Autoridade editorial

Edital nº 001/2026 do Município de Trindade/PE, Instituto IGEDUC, publicado em
04/09/2026:

- página 50: conhecimentos gerais de nível superior — área Saúde;
- páginas 58–59: conhecimentos profissionais e Saúde Pública de Enfermeiro.

O texto foi extraído e conferido visualmente no PDF oficial fornecido pelo
usuário. Não substituir o edital por curso comercial.

## Cargos atendidos

O edital atribui conteúdo programático e distribuição idênticos a:

1. Enfermeiro — Atenção Básica;
2. Enfermeiro — Atenção Primária à Saúde;
3. Enfermeiro — Plantonista.

Será mantido um curso editorial compartilhado, que poderá ser vinculado a
produtos/módulos comerciais distintos sem triplicar aulas e questões.

## Prova

| Disciplina | Questões | Peso |
|---|---:|---:|
| Língua Portuguesa | 10 | 20% |
| Legislação em Saúde | 10 | 20% |
| Conhecimentos Profissionais — Enfermagem | 15 | 30% |
| Saúde Pública | 15 | 30% |
| **Total** | **50** | **100%** |

## Cobertura real do edital

O progresso é medido pelos **48 tópicos do edital**, não pela quantidade de
arquivos novos.

| Disciplina | Tópicos do edital | Cobertos | Pendentes | Estratégia |
|---|---:|---:|---:|---|
| Língua Portuguesa | 3 | 3 | 0 | reutilização + complemento |
| Legislação em Saúde | 10 | 10 | 0 | base conceitual reutilizada + estudo normativo |
| Conhecimentos Profissionais — Enfermagem | 20 | 20 | 0 | conteúdo específico novo |
| Saúde Pública | 15 | 15 | 0 | reutilização integral do ACS |
| **Total** | **48** | **48** | **0** | — |

### Português

- Interpretação e análise textual: aulas do ACS sobre interpretação, coerência,
  coesão e gêneros, acrescidas do complemento de variedades linguísticas e
  revisão integradora já criado;
- Redação oficial: conteúdo novo já criado porque não existia no ACS;
- Sintaxe: reutilização das aulas de concordância nominal e verbal, crase,
  pontuação e regência nominal e verbal; nenhuma nova aula ampla de Sintaxe deve
  ser criada.

### Legislação em Saúde

Os 10/10 tópicos normativos estão cobertos por aulas específicas e bancos iniciais validados. A auditoria encontrou sobreposição conceitual com Atenção Primária,
Humanização, Participação Social, Redes de Atenção e SUS. Contudo, as aulas do
ACS não substituem a leitura sistemática das normas exigidas. As dez entradas legais possuem agora cobertura normativa própria, preservando o reaproveitamento apenas onde conceitos e questões são realmente compatíveis.

## Ordem de execução corrigida

1. Legislação em Saúde, tópicos 1–10;
2. Conhecimentos Profissionais — Enfermagem, tópicos 1–20;
3. auditoria final dos vínculos compartilhados;
4. geração e dry-run do manifesto compatível com a taxonomia;
5. revisão editorial cruzada.

Não criar Português 3 — Sintaxe: essa cobertura será composta pelas aulas
granulares já existentes.

Cada unidade nova deve possuir banco inicial de dez questões, cinco
alternativas, gabarito único, explicação, dificuldade, tags e fontes. As
disciplinas de 30% recebem prioridade de ampliação. Questões oficiais de
terceiros são catalogadas por metadados sem reprodução integral quando houver
restrição.

## Estado atual

> Cobertura 48/48 significa que todos os tópicos do edital possuem aula e banco inicial em staging ou reutilização integral validada. Não significa conteúdo importado ou publicado.

- currículo oficial criado e validado;
- três cargos mapeados para um curso compartilhado;
- distribuição da prova validada;
- cobertura: 48/48 tópicos do edital;
- pendências de cobertura programática: 0;
- Português: 3/3 tópicos cobertos por reutilização e conteúdo complementar;
- Saúde Pública: 15/15 tópicos cobertos por reutilização;
- Conhecimentos Profissionais — Enfermagem: 20/20 tópicos cobertos com conteúdo novo;
- último conteúdo novo concluído: Conhecimentos Profissionais — Enfermagem 20 — Trabalho multiprofissional na Estratégia Saúde da Família;
- próximo passo: auditoria editorial cruzada, geração do manifesto e dry-run do importador, sem publicação;
- publicação: bloqueada;
- deploy: bloqueado.

## Commits deste workstream

- `539c4589383fa73a3f23908f62a0972357c3636f` — currículo oficial de Enfermeiro;
- `03729d0a1cfe3544bb451e7270ce357d86209dbf` — handoff editorial inicial;
- `eb65334d42d53d461ccd87f9c1b5d86923103f1f` — guardrails entre branches;
- `1a1867d4aeb3343d1466486498a33188c2bd03bc` — Português: interpretação e análise textual;
- `f6c7b9278b3459083abf6d0a5465b41c2a561e75` — Português: redação oficial;
- `902f9ee41e971b3cd56e9a6cfc10381c6cabccf8` — mapa de reutilização e cobertura real;
- `96d01f9eb5e0376fed0d35ef5ace8424d5a9cfa9` — correção da métrica do handoff;
- `84c21b0a3f92821881baaac1c3d251f3b4ec1adc` — sincronização segura com o carrossel;
- `380a03c65526a8d2823bb5850c62d2092a7e66ef` — Legislação 1, Lei nº 8.080/1990;
- `abb64596a0b726e5896eeabee119b4053c5ac276` — atualização da cobertura curricular.

- `3b42922617d258363a74c5bf35c87d59d4c10deb` — Legislação 2, Lei nº 8.142/1990.

- `5be2c73786b47338852498c6df2386c3d32179b3` — Legislação 3, Saúde na Constituição Federal de 1988.

- `c6695e2c1a8743e86b9c93ea26f7e9028ad7e20e` — Legislação 4, Decreto nº 7.508/2011.

- `6d9fbcd9c01b1a916b05e0b598d720fe100465ba` — Legislação 5, Política Nacional de Atenção Básica.

- `263b83ae22c522459417893e24e5b20472b1fde5` — Legislação 6, Política Nacional de Humanização.
- `d8b6370b3a176df37fa207a2e2cead8c4e7ca82a` — sincronização da cobertura curricular em 24/48.
- `8e7557d898b59b49922d42ae990e1df9542b8291` — Legislação 7, direitos e deveres da pessoa usuária da saúde.
- `ae9edaeb9ab54cfb892077f13b21be3b0c3bbf60` — cobertura curricular atualizada para 25/48.
- `5a387e527e980f3d4bf11f9c2614357c25112553` — Legislação 8, direitos da pessoa com TEA.
- `624383054805fcb3015f70329a63809efe602742` — Legislação 9, Lei da Reforma Psiquiátrica.
- `2a4cae255405582fada367f74ae290e19e00f62c` — Legislação 10, planos de saúde.
- `5b4dba5bb8c35e5db6c16058c9ebd598b1a59642` — Legislação concluída e cobertura atualizada para 28/48.
- `04529cd40f11ce1241194317962c24f4a678f5d2` — Profissionais 1, atendimento de enfermagem na Atenção Básica.
- `2f4ca5d3e3595c36beb48b1dfec4560a966f43be` — cobertura curricular atualizada para 29/48.

- `b896c82ea1b5b434b6a03211906b3c2d5a10ae6c` — Profissionais 2, acolhimento, escuta qualificada e classificação das necessidades.
- `da4e4d74d6fe156a56c5c79a7896eadd6a3655d1` — Profissionais 3, consulta de enfermagem e avaliação das condições de saúde.
- `981992459b70ca562baecca7b282b45697cbd5ca` — Profissionais 4, planejamento e execução da assistência na unidade básica.
- `887bc766cc5f62a60916a75443b7992dd59715d1` — cobertura curricular atualizada para 32/48.

- `3c50ae145833bb5c8d14ceaa0693c4c4e0e7628f` — Profissionais 5, procedimentos de enfermagem na Atenção Básica.
- `1bd0b9750463c3b1bdf30aaad9d74030538e2531` — Profissionais 6, administração de medicamentos e respostas ao tratamento.
- `616a5ac6d1309837755128abcbda8e45cdaef7d5` — Profissionais 7, curativos, feridas e evolução.
- `ff6d17054b3ae1f1072f518a95bd913e216e7c6e` — cobertura curricular atualizada para 35/48.

- `98c9e683c7aa6816bacb66c15e10646f41543a5d` — Profissionais 8, coleta de materiais, exames e testes rápidos.
- `17ceb30867dd938e555d94597979691e4051aeec` — Profissionais 9, pré-natal de baixo risco.
- `2ed68dc88acbf1e4c841e9e63351c7cd451a94c5` — Profissionais 10, acompanhamento de crianças.
- `6ac461d2447407b092652d0a30f9453cddb046dc` — cobertura curricular atualizada para 38/48.

- `83e3f719744ce9dfad670722b69b47cafb82b261` — Profissionais 11, hipertensão e diabetes.
- `269fed35771f463f8d679e2243de742cbb2fe4a3` — Profissionais 12, prevenção e controle de agravos.
- `f03932d5d2170998bad31da89624990c36b61e41` — Profissionais 13, vacinação e imunização.
- `c33d6319bfe61da1f8e34f7b34f2edc889a263b0` — cobertura curricular atualizada para 41/48.

- `3eeeb7d97d93b1ddcdf27b5f86582498ecf93714` — Profissionais 14, visitas domiciliares e acompanhamento familiar.
- `ed777abad5a94cfc1713101b513b7c252c9c691b` — cobertura curricular atualizada para 42/48.

- `0d5feaaaf7b49650a01c753c4727e103ed4f3592` — Profissionais 15, educação em saúde.
- `e933aba3fad132a09c54912d97a871e3b921829f` — Profissionais 16, busca ativa.
- `a11fcb9580a4000c5b0edeb6d025320d204ecae2` — Profissionais 17, registros e sistemas de saúde.
- `caa15d5c5275ff742f0ce8aa35a9f3885af76c3d` — cobertura curricular atualizada para 45/48.

- `a58407b73549aac122e546f968ad0a2a35ed783d` — Profissionais 18, organização de prontuários e insumos.
- `00530fde8487f35111bc28caba82ee9db778202a` — Profissionais 19, ações coletivas e promoção da saúde.
- `b22a0e7688ce805bd7d826543ad01fc46551da53` — Profissionais 20, trabalho multiprofissional na ESF.
- `194aee52be18a7f649944d919c312bb8e9faf404` — cobertura curricular concluída em 48/48.

## Auditoria estrutural final dos Conhecimentos Profissionais

Executada diretamente sobre os 20 arquivos de staging em 09/09/2026:

- 20/20 arquivos JSON legíveis;
- 200 questões e 1.000 alternativas;
- exatamente 10 questões por tópico e 5 alternativas por questão;
- exatamente um gabarito por questão;
- 200 IDs únicos, sem colisões;
- explicações e tags presentes em todas as questões;
- dificuldade consolidada: 60 fáceis, 80 médias e 60 difíceis;
- nenhuma falha estrutural encontrada.

Esta auditoria valida a estrutura editorial, mas não substitui a auditoria técnica independente por outra IA nem autoriza importação/publicação.


## Handoff de implementação — curso Enfermeiro (10/09/2026)

### Estado verificado

- Branch editorial: `codex/enfermeiro-trindade-2026-content`.
- Branch canônica da aplicação: `claude/aprova-app-structure-build-sjjy5p`.
- As branches estão divergentes: na verificação de 10/09/2026, a editorial estava 69 commits à frente e 48 atrás da canônica, com merge-base `bf092c6ae967118eb6397e3a5258ea4c34af237b`.
- Não integrar por sobrescrita nem tratar a branch editorial como substituta da canônica. Fazer merge/rebase controlado, revisar conflitos e preservar integralmente as evoluções de frontend/backend da canônica.
- Conteúdo do edital: 48/48 tópicos cobertos; 32 por staging novo e 16 por reaproveitamento integral.
- Artefato importável: `content/enfermeiro-trindade-pe-2026-v3.json`.
- Gerador reproduzível: `content/tools/build-enfermeiro-manifest.mjs`.
- O curso permanece `is_published: false`. Nenhuma importação ou publicação foi executada nesta branch.

### Composição do manifesto v3

| Disciplina | Peso do edital | Tópicos do edital | Aulas | Questões |
|---|---:|---:|---:|---:|
| Língua Portuguesa | 10/50 | 3 | 12 | 120 |
| Legislação em Saúde | 10/50 | 10 | 10 | 100 |
| Conhecimentos Profissionais — Enfermagem | 15/50 | 20 | 20 | 200 |
| Saúde Pública | 15/50 | 15 | 15 | 150 |
| **Total** | **50/50** | **48** | **57** | **570** |

A diferença entre 48 tópicos e 57 aulas é deliberada: os três tópicos amplos de Português são atendidos por doze aulas granulares. O manifesto contém 790 nós de taxonomia ao incluir tags/subtópicos, além de 2.850 alternativas.

### Auditoria estrutural consolidada

Executada sobre as 57 unidades que compõem o manifesto:

- 570 questões e 2.850 alternativas;
- 169 fáceis, 225 médias e 176 difíceis;
- 570 questões autorais marcadas como `INEDITA_APROVA_VALIDADA`;
- nenhum ID duplicado;
- exatamente cinco alternativas e um gabarito por questão;
- explicação, dificuldade e tags presentes;
- 17 referências de questões oficiais IGEDUC catalogadas por metadados, sem reprodução integral;
- 98 referências normativas/editoriais;
- nenhum erro estrutural detectado no manifesto gerado.

Antes da publicação, outra IA deverá executar uma auditoria técnica independente de todas as aulas e questões. A revisão deve confrontar recomendações clínicas, calendários, doses, contraindicações, procedimentos, fluxos e normas com fontes oficiais atuais; registrar arquivo, questão, achado, fonte, correção e resultado; bloquear qualquer item sem confirmação; e repetir as validações estruturais após as correções. A aprovação não pode ser feita apenas por amostragem nem por confiança no conteúdo existente.

### Commits finais desta fase

- `ded3ba04b7bc4f77864ca1ffa070cbdb6e6e4dad` — gerador do manifesto Enfermeiro schema v3;
- `62b02b884476d0c6b36c4567113fdf52e672441c` — manifesto importável com 57 aulas e 570 questões;
- `1631c4bffc32fcf1c546651d25fb1a014680cb7c` — documentação operacional atualizada para schema v3.

### Sequência obrigatória para a IA implementadora

1. Confirmar todas as branches remotas e o ancestral comum antes de integrar.
2. Partir da branch canônica atual, nunca de uma branch histórica.
3. Integrar os commits editoriais em bloco controlado e resolver conflitos sem regredir carrossel, autenticação, simulados, perfil, progresso ou responsividade.
4. Executar `node content/tools/build-enfermeiro-manifest.mjs` e confirmar que não há diff inesperado no manifesto.
5. A partir de `apps/api`, executar:
   ```bash
   go test ./...
   go run ./cmd/content-import -file ../../content/enfermeiro-trindade-pe-2026-v3.json -dry-run
   ```
   Saída esperada do dry-run: 4 disciplinas, 57 aulas, 570 questões e 2.850 alternativas.
6. Executar `npm run lint` e `npm run build` em `apps/web`, além da auditoria antirregressão das rotas principais.
7. Antes de qualquer importação real, verificar o maior número de migration existente na branch canônica e o estado real de `schema_migrations`; não criar número duplicado.
8. Garantir que exista um módulo ativo com slug `enfermeiro`. O importador falhará de forma segura se o slug não existir.
9. Configurar os pesos das disciplinas conforme 10/10/15/15 sem alterar os pesos do ACS; se isso exigir migration, numerá-la somente após verificar a branch-base atual.
10. Importar primeiro como não publicado e validar curso, disciplinas, aulas, taxonomia, questões e acessos em ambiente controlado.
11. Publicação e release dependem de autorização expressa. Não reativar trigger, não executar deploy automático e não expor segredos.

### Critérios de aceite antes de publicar

- auditoria técnica independente por outra IA concluída e registrada, com confronto integral contra fontes oficiais atuais;
- manifesto regenerável e dry-run real aprovado pelo importador Go;
- testes Go, lint e build do frontend aprovados;
- módulo `enfermeiro` e pesos 10/10/15/15 validados;
- curso visível apenas a usuários com entitlement correspondente;
- navegação módulo → curso → disciplina → aula → questões sem etapas redundantes;
- questões puladas preservadas como estado distinto de erro;
- simulados respeitando peso do edital;
- nenhum conteúdo marcado como oficial sem proveniência confirmada;
- nenhuma regressão nas funções existentes;
- autorização explícita do usuário para importação/publicação/release.
