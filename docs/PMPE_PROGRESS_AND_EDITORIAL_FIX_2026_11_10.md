# PMPE — progresso por atividade e limpeza editorial (2026-11-10)

## Causa encontrada

1. **Seção I 100%:** o cálculo de progresso usava apenas aulas concluídas. Como cada seção do Harrison tem 1 aula, concluir a aula marcava a seção como 100% mesmo com 149 questões pendentes. A linha de conclusão existente (`teste@gmail.com`, Seção I, `completed_at=2026-11-10T22:54:54Z`) foi criada pela homologação autorizada anterior (`PUT /api/student/lessons/{id}/complete`), não por regra automática nem por outro aluno. Comprovada a origem, o registro de teste foi removido pelo próprio endpoint da aplicação (`DELETE /api/student/lessons/{id}/complete`); as 7 respostas legítimas foram mantidas.
2. **Textos editoriais:** as três frases estavam gravadas em `lessons.content_markdown` (10 aulas) e a frase "Revisão editorial pendente registrada como informação." também em `courses.description`. O selo vinha de `describeSource()` no carrossel. Nada disso foi apagado do banco.

## Correção realizada

### Backend (`a5908f17`)

- `/api/student/progress` agora retorna, por matéria: `answered_questions` (questões ativas distintas com tentativa), `lessons_percent`, `questions_percent`, `progress_percent` combinado e `completed`.
- Progresso combinado = `(aulas_concluídas + questões_respondidas) / (total_aulas + total_questões)`; `completed` só é verdadeiro quando ambos os tipos de atividade estão completos.
- Questões usam `COUNT(DISTINCT latest.question_id)`: tentativas repetidas contam uma vez; denominador = questões ativas disponíveis.
- `/api/student/dashboard`: `progress_percent` passou a usar o mesmo modelo combinado.
- Nenhum enunciado, alternativa, gabarito, explicação ou metadado foi alterado.

### Frontend (`a5908f17` + `ee4efe93`)

- Accordion do Harrison: barra e percentual combinados; cabeçalho mostra **Aulas x/y (%) · Questões n/m (%)**; a seção nunca aparece 100% com questões pendentes.
- Dashboard do PMPE (`ModuleProgressBar`) usa o modelo combinado apenas para o módulo `pmpe-qom-clinica-geral-2026`; os demais módulos mantêm o comportamento anterior.
- Removidos da interface do aluno: selo "Material de referência adaptado" e as três frases editoriais na aula, na descrição do curso, no card de módulo e em "Meus cursos" — por filtro de renderização (o conteúdo e os metadados permanecem no banco).
- "Resetar questões" mantém a confirmação em diálogo e atualiza os indicadores na hora, porque o estado local e o backend passam a refletir as respostas removidas.

## Estado final verificado em produção

- Seção I: **0/1 aulas, 7/156 questões, 4,46%**, `completed=false`.
- Seção II: 0/95 questões, 0%, não concluída.
- Progresso geral do módulo: **0,54%** (7 de 1.291 atividades), exibido como "0,5%".
- Após responder 1 questão na Seção II: progresso da seção 1% e geral 0,6%; após "Resetar questões" confirmado: volta a 0/95 e 0,5%.
- 7 respostas da Seção I preservadas; imagem I-43 continua servida (HTTP 200, SHA-256 `fa1257a2…e5352`).
- Banco: 129 progressos de aula (a linha de teste removida), 7 tentativas PMPE do aluno de teste, 26 usuários, 30 matrículas, 0 compras/grants. As 2.951 tentativas globais incluem 35 de um aluno real em Técnico de Enfermagem durante a janela — nenhuma alteração nossa fora da conta de teste.

## Testes PASS/FAIL

| Teste | Resultado |
|---|---|
| `go test ./internal/httpserver` | PASS |
| `npm run lint` (0 erros; 2 avisos pré-existentes) | PASS |
| `npm run build` | PASS |
| QA de progresso no canário (`progress-qa-canary-ee4efe93.json`) — 12 verificações, 2 mutações autorizadas (resposta + reset) | PASS |
| QA de progresso no domínio (`progress-qa-domain-ee4efe93.json`) | PASS |
| API em produção (`progress-api-verify.json`) — 10 verificações | PASS |
| Regressão pública (`progress-regression-domain-public-qa.json`) — 23 verificações | PASS |
| Mobile 390/320, navegação vertical, curso ACS com abas | PASS |

Nenhum FAIL.

## Publicação

- API: revisão `aprova-api-00142-buv`, Ready, **100% do tráfego**, imagem `api@sha256:d5b88de70e7e04bc85c0231ef1523b29b1e102e0f47e0a9511f9aefd3e667980`, commit `a5908f17`.
- Web: revisão `aprova-web-00136-feg`, Ready, **100% do tráfego**, imagem `web@sha256:4daf679186420f703d492bbfe3b96877d6a8a4dc6d8e92a25bcf8494d86d962e`, commit `ee4efe93`.
- Domínio `https://oaprovado.com.br` validado (homepage, login, Harrison, mobile, imagens).
- Rollback de tráfego: API `aprova-api-pmpe-5ce14f28`; web `aprova-web-00133-jez`.

## Evidências

`C:\Users\FARMACIA\dev\aprova-production-source\`:

- `progress-api-verify.json`
- `progress-qa-canary-ee4efe93.json`, `progress-qa-domain-ee4efe93.json`
- `progress-regression-domain-public-qa.json`
- `progress-canary-ee4efe93-dashboard.png`, `-section1.png`, `-mobile.png` (e equivalentes de domínio)
- `test-lesson-completion-correction.json`, `after-uncomplete-test-lesson.txt`
- `prod-state-after-progress-fix-20261110.txt`
- `revision-api-00142-buv.json`, `revision-web-00136-feg.json`
