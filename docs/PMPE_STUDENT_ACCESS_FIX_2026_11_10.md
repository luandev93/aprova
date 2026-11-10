# PMPE — correção do acesso do aluno às matérias (2026-11-10)

## Sintoma e causa raiz

O aluno matriculado via o módulo `pmpe-qom-clinica-geral-2026` em "Meus cursos", mas o painel e a página inicial mostravam "Nenhuma matéria disponível" / "Progresso ainda indisponível", e o painel administrativo exibia o curso como **Rascunho**.

Causa: o curso estava com `courses.is_published = false` (estado em que ficou após a despublicação de homologação às 21:27:17Z) e **não houve nova publicação administrativa depois disso**. Todas as consultas do aluno filtram `c.is_published = true` e `q.is_active = true`; com o curso em rascunho, `/api/student/progress` retornava `[]` e `/api/courses` omitia o PMPE, embora a matrícula do aluno de teste já existisse.

Não havia divergência de estrutura: 10 matérias, 10 aulas e 1.281 questões continuavam vinculadas. Também não havia bug de código a corrigir.

## Correção aplicada

Publicação feita pelo endpoint real do painel (`PUT /api/admin/courses/{id}`, o mesmo `updateCourse` de `apps/web/src/lib/admin-api.ts`), autenticado como administrador:

- `is_published: false → true` em `2026-11-10T22:54:06Z` (timestamp do banco), HTTP 200.
- 1.281 questões passaram a `ADMIN_RELEASED`/`is_active=true`; `review_status` permaneceu `PENDENTE` (nenhuma revisão clínica declarada).
- Matrícula do aluno de teste (`teste@gmail.com`) já existia (1 vínculo PMPE) e **não foi alterada**; nenhuma matrícula, grant ou oferta foi criada para outros usuários.
- Painel administrativo passa a exibir `(pmpe-qom-clinica-geral-2026, publicado)`.

## Homologação real do aluno (produção)

Sessão real no domínio `https://oaprovado.com.br` como `teste@gmail.com` (token Firebase do próprio projeto; **nenhuma senha foi alterada**):

| Verificação | Resultado |
|---|---|
| Login Firebase do aluno | OK, UID `Gx4188qBv1gFL6KpdONDlzZ10en1` |
| Dashboard "Progresso de Oficial Médico" | 10 matérias (Seções I–X) |
| "Meus cursos" | lista Oficial Médico PMPE + ACS |
| Sala de estudo | 10 abas de matérias, aula aberta |
| Responder questão | HTTP 200, retorno `correct: true`, UI "Você acertou." |
| Imagem associada | figura I-77 carregada do bucket privado via API, `naturalWidth=700`, renderizada no navegador |
| Progresso após resposta | 1 aula concluída, 7 questões respondidas, 7 acertos |

Antes da correção (reprodução): `/api/student/modules` listava o módulo, `/api/student/progress` retornava 0 matérias e `/api/courses` não listava o PMPE. Depois: 10 matérias, PMPE em `/api/courses`, aula e questões acessíveis.

## Dados preservados

- Antes: 26 usuários, 30 matrículas, 129 progressos, 2.911 tentativas, 0 compras, 0 grants.
- Depois: 26 usuários, 30 matrículas, 130 progressos, 2.918 tentativas, 0 compras, 0 grants.
- As 7 tentativas e 1 progresso adicionais são exclusivamente do aluno de teste (`teste@gmail.com`), todas em questões PMPE; nenhum outro usuário foi tocado.
- Nenhum curso/questão foi recriado ou duplicado; nenhum registro foi apagado; nenhum downgrade ou migração destrutiva.

## Artefatos

Diretório `C:\Users\FARMACIA\dev\aprova-production-source\`:

- `student-before-publish-20261110.json` — reprodução do sintoma.
- `student-after-publish-20261110.json` — 10 matérias após a publicação.
- `student-journey-20261110.json` — resposta e imagem via API autenticada.
- `student-browser-journey-20261110.json` + screenshots — jornada completa no navegador.
- `admin-panel-state-20261110.json` + screenshot — painel exibindo "publicado".
- `prod-final-state-after-fix-20261110.txt` — estado do banco após a correção.

Revisões Cloud Run inalteradas (API `aprova-api-pmpe-5ce14f28`, web `aprova-web-pmpe-5ce14f28`, 100% do tráfego); a correção foi exclusivamente de estado de publicação no banco, coberta pelo mecanismo administrativo existente.
