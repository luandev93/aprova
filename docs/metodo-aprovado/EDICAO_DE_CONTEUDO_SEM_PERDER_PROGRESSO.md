# Editar conteúdo sem perder o progresso dos alunos

## Por que mudou

Até aqui, atualizar um curso exigia `content-import -replace`, que **apaga o
curso** e, em cascata, as respostas (`user_question_attempts`) e as aulas
concluídas (`user_lesson_progress`) de todos os alunos. Agora:

- `-replace` **recusa** rodar quando o curso já tem progresso salvo
  (só passa com `-allow-progress-loss`, de propósito e explícito);
- `-sync` atualiza o curso **no lugar**, pela chave estável de cada questão.

## Regras do `-sync`

| Você faz no manifesto | O que acontece no banco | Progresso do aluno |
|---|---|---|
| Corrige enunciado, comentário ou texto de alternativa | atualiza a mesma questão (mesmo id) | mantido |
| Muda o gabarito | atualiza, grava em `question_answer_key_changes` e marca `answer_key_changed_at` | respostas antigas ficam guardadas; no estudo a questão volta **em aberto** para o aluno responder de novo |
| Remove a questão | **arquiva** (`is_active=false`) e audita em `question_rectification_audit`; nada é apagado | histórico preservado; some do estudo e de simulados novos |
| Recoloca a questão (mesma `key`) | reativa a mesma linha | volta como estava |
| Muda a questão de aula ou de ordem | só refaz os vínculos | mantido |
| Acrescenta questão nova | cria | — |
| Acrescenta aula no fim | cria | — |
| Remove aula ou matéria | **recusado** (aulas concluídas apontam para ela) | — |

Regra de ouro: **nunca reutilize uma `key` para outra questão** e nunca troque
a `key` de uma questão existente. Para questão nova, use uma chave nova.

### Primeiro `-sync` de um curso já publicado (questões ainda sem chave)

As questões de aula importadas antes das chaves são "adotadas" uma única vez,
pelo enunciado igual mais as alternativas, nesta ordem de confiança:

1. alternativas idênticas nas mesmas posições;
2. mesmas alternativas (texto e gabarito), só em outra ordem;
3. mesmo texto na alternativa correta (distratores reescritos);
4. enunciado único dos dois lados e na mesma aula.

Enunciado genérico repetido ("Assinale a alternativa correta.") sozinho nunca
adota. Na questão adotada, cada alternativa é casada pelo texto com a linha que
já existe, e a resposta salva do aluno é movida para a nova posição da
alternativa que ele escolheu; o certo continua certo e o errado continua errado.
Se a alternativa correta deixar de ser a mesma linha, conta como troca de
gabarito (fica auditada e a questão volta em aberto).

As questões do canal de desafio/simulado (sem aula e sem chave, carregadas por
`insert-challenge-questions`) não são do manifesto: o `-sync` não as adota nem
arquiva.

Antes do primeiro `-sync` em produção, ensaie numa cópia do backup e só siga
com **0 arquivadas** e todas as respostas em questões ativas.

## Passo a passo (o operador executa; o dono só aprova)

```bash
cd apps/api
# 1. Conferir sem gravar nada (abre transação e desfaz)
go run ./cmd/content-import -file ../../content/acs-trindade-pe-2026-v3.json -sync -dry-run
# 2. Gravar
go run ./cmd/content-import -file ../../content/acs-trindade-pe-2026-v3.json -sync
```

A saída mostra quantas questões foram criadas, atualizadas, adotadas,
arquivadas, reativadas e quantos gabaritos mudaram, com um `run` id para a
auditoria. `is_published` nunca é alterado pelo `-sync`.

## ACS: regerar o banco de questões de provas anteriores

```bash
python3 -I content/tools/aprovado_to_acs.py \
  --aprovado-data ../aprovado/public/data \
  --manifest content/acs-trindade-pe-2026-v3.json \
  --report content/acs-trindade-pe-2026-metodo-aprovado-report.json
```

Pode rodar quantas vezes quiser: o resultado é idêntico e as chaves se mantêm
(`aprovado:<id no APROVADO>`; se o id mudar, a chave antiga é reaproveitada
pelo enunciado). Atenção: `content/tools/build-acs-manifest.mjs` reescreve o
manifesto do zero; se for usado, rode o script acima em seguida.
