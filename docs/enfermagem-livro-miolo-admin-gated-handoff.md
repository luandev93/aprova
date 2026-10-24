# Handoff — Livro de Enfermagem (miolo) com liberação manual pelo Admin

Data: 24/10/2026

## Retomada rápida

- Repositório: `luandev93/aprova`
- Branch nova: `content/enfermagem-miolo-admin-gated`
- Base exata: commit `cee976017d7d11d5a5e615df9e2869cda458eafe`
- Estado: branch criada e handoff versionado; o livro-fonte ainda precisa ser anexado.
- Deploy, importação de conteúdo e alteração de banco: **não executados**.

A branch parte do commit usado para compilar o frontend do release da Gramática Essencial, preservando o estado de código que foi publicado. Não usar a branch padrão do repositório como base por inferência; ela aponta para uma linha de trabalho de infraestrutura diferente.

## Pedido do proprietário

Preparar o miolo/conteúdo de um livro de Enfermagem para o APROVA, em uma branch isolada. O material deve permanecer inacessível aos alunos até o proprietário autorizar sua publicação no painel administrativo.

### Escopo editorial

- Trabalhar somente o miolo/conteúdo didático do livro.
- Não criar capa, contracapa, material promocional, landing page ou arte editorial como parte deste trabalho.
- Preservar a organização original do livro: partes, capítulos, seções, subtítulos, quadros, tabelas e referências pertinentes ao conteúdo.
- O objetivo inicial é disponibilizar o conteúdo do livro em formato de estudo dentro do APROVA, não resumir ou reescrever livremente a obra.
- Não inventar trechos ausentes, dados clínicos, doses, condutas, referências ou recomendações.
- Não gerar questões de concurso, simulados ou flashcards por iniciativa própria. Isso só entra no escopo se o proprietário solicitar separadamente.
- Preservar a terminologia do material-fonte. Se for pedida atualização técnica ou conferência de diretrizes, separar explicitamente o texto-fonte das verificações externas e registrar as fontes atuais.
- Antes de publicar uma reprodução extensa, confirmar que o proprietário tem os direitos ou a autorização necessária para disponibilizar o material aos usuários do APROVA.

## Fonte pendente

O arquivo do livro não estava anexado no momento da criação deste handoff. Não inferir título, autor, edição, paginação, sumário ou conteúdo.

Próxima ação: o proprietário deve anexar o PDF/DOCX ou os arquivos de capítulos. Depois:
1. identificar título, autoria, edição e paginação a partir do próprio arquivo;
2. verificar se o texto foi extraído corretamente;
3. inspecionar páginas com tabelas, imagens, esquemas ou texto escaneado quando a extração não for confiável;
4. mapear a hierarquia original antes de transformar o conteúdo;
5. reportar o escopo e as contagens reais antes da importação.

## Arquitetura de conteúdo APROVA

O repositório tem um importador transacional de conteúdo em schema v3. A forma de dados documentada é:

`curso → disciplinas/seções → tópicos → aulas/conteúdo Markdown → questões opcionais`

Referência: `docs/content-import.md`.

Para este trabalho:
- usar um manifesto próprio, com slug exclusivo;
- representar os capítulos/seções em disciplinas e aulas de forma consistente com o sumário do livro;
- colocar o texto do miolo em `content_markdown`, preservando títulos, listas, tabelas e referências;
- manter `course.is_published = false` no manifesto e na importação inicial;
- associar a um módulo existente apenas após confirmar qual módulo representa o público-alvo. Não presumir que o livro pertence ao curso de Enfermeiro, Técnico de Enfermagem ou a outro cargo;
- validar com o CLI em modo dry-run antes de qualquer importação real;
- não usar `--replace`; não substituir nem reescrever cursos existentes;
- manter a carga aditiva e isolada por slug, sem alterar questões, aulas, progresso ou IDs de outros cursos.

Comando de referência (adaptar ao nome real do manifesto após receber o livro):

```bash
cd apps/api
go run ./cmd/content-import -file ../../content/<manifesto-do-livro>.json -dry-run
```

O caminho acima é um modelo, não um comando pronto para executar antes de criar e validar o manifesto.

## Liberação exclusivamente pelo painel Admin

### Controle existente a verificar/reutilizar

No código-base desta branch, o painel `/admin/courses/[courseId]` já possui a caixa **Publicado**, salva em `courses.is_published`. A API de administração está protegida pelo middleware `adminOnly`, que valida o e-mail do administrador no backend.

Os endpoints de estudo já filtram cursos por `c.is_published = true`:
- listagem de cursos acessíveis;
- leitura do curso por ID;
- leitura de conteúdo da disciplina.

A listagem de módulos do aluno também inclui apenas cursos publicados. Portanto, a primeira opção é reutilizar esse controle existente, evitando criar uma segunda flag e uma migration desnecessária.

### Regra obrigatória

1. O curso do livro nasce e permanece como rascunho: `is_published = false`.
2. A importação nunca pode publicar automaticamente o curso.
3. Enquanto estiver despublicado, o livro não deve aparecer para alunos e a API não deve entregar seu conteúdo nem por acesso direto à URL/ID.
4. Somente o proprietário, autenticado como administrador, poderá marcar **Publicado** no painel e salvar para liberar o conteúdo.
5. Desmarcar **Publicado** deve revogar a disponibilidade para novas requisições, sem apagar o livro nem o progresso dos alunos.
6. Testar explicitamente a negação quando despublicado e a autorização quando publicado. Esconder um link no frontend, sozinho, não é controle de acesso suficiente.
7. Se o modelo de acesso atual não cobrir o caso de livro ou se o proprietário quiser um interruptor separado do estado de publicação do curso, propor e implementar um controle dedicado no Admin, com persistência e validação no backend. Não improvisar uma variável local ou configuração somente de frontend.

## Proteção da produção

- Todas as alterações desta tarefa ficam em `content/enfermagem-miolo-admin-gated`.
- Não fazer merge, importação real, migration, alteração de configuração do Cloud Run ou deploy sem autorização explícita.
- Não executar o pipeline `cloudbuild-release.yaml` como atalho: ele compila e publica API e Web, além de alterar tráfego.
- Não alterar a branch de produção nem publicar automaticamente ao terminar a autoria.
- Antes de uma importação real, conferir a versão de migrations em produção e `dirty = false`, confirmar o slug exclusivo e fazer backup conforme o procedimento operacional.
- Antes do release, exigir CI verde, dry-run aprovado, validação do conteúdo e teste do gate administrativo.
- Fazer build/deploy manual deliberado. Criar revisão sem tráfego, verificar o conteúdo como admin e a negação como aluno enquanto despublicado; só promover após autorização do proprietário.
- Não tocar em progresso ou dados de cursos existentes. Não reutilizar IDs de cursos/aulas existentes e não executar substituição destrutiva.

## Critérios de aceite

- [ ] Fonte e edição identificadas a partir do arquivo recebido.
- [ ] Texto do miolo transcrito/estruturado com fidelidade e hierarquia preservada.
- [ ] Tabelas, figuras e trechos escaneados revisados visualmente quando necessário.
- [ ] Nenhum conteúdo clínico foi inventado; dúvidas e trechos ilegíveis estão sinalizados.
- [ ] Manifesto schema v3 válido e com slug novo.
- [ ] Importador passa em dry-run; contagem de capítulos/seções/aulas registrada.
- [ ] Curso importado como rascunho, sem publicação automática.
- [ ] Backend nega conteúdo não publicado mesmo com URL/ID direto.
- [ ] O controle **Publicado** do Admin libera/revoga o acesso sem apagar conteúdo ou progresso.
- [ ] Testes de API, autorização Admin, listagem de cursos e build do frontend aprovados.
- [ ] Nenhuma migration ou deploy executado sem autorização expressa.
- [ ] Handoff e status atualizados com commit, contagens, testes e pendências.

## Estado de produção observado no último release

No fechamento do trabalho anterior:
- Web: revisão `aprova-web-ptbrrel20261024183246`, 100% do tráfego, com HTTP 200 na página inicial e em `/aula-ptbr`.
- API: revisão `aprova-api-legalfix4c95`, 100% do tráfego.
- A limpeza da tag temporária do release anterior falhou por autenticação do gcloud, mas isso não impediu a promoção. Não repetir a promoção nem alterar tráfego como parte da preparação editorial.
- Este workstream ainda não modificou infraestrutura ou produção.

## Próxima etapa

Receber o livro-fonte. Após a leitura inicial, devolver um mapa do sumário e uma proposta de divisão em seções/aulas para aprovação, antes de criar o manifesto completo.