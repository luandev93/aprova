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

Questões importadas antes das chaves são "adotadas" uma única vez, no primeiro
`-sync`, quando enunciado **e** alternativas são idênticos (enunciados genéricos
como "Assinale a alternativa correta." não bastam sozinhos). Por isso o
primeiro `-sync` de cada curso deve ser feito com o conteúdo como está em
produção mais as chaves, antes de editar texto dessas questões.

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
