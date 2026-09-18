# Retificação segura — GCM Trindade/PE 2026

## Objetivo

Ocultar variantes editoriais exatas do banco em produção sem excluir perguntas, opções, tentativas ou progresso. O comando usa o curso `guarda-civil-municipal-trindade-pe-2026`, executa em transação e é *dry-run* por padrão.

## Ordem obrigatória

1. Fazer backup verificável do PostgreSQL.
2. Executar os testes do backend: `cd apps/api && go test ./...`.
3. Aplicar a migration `000021_question_active.up.sql`.
4. Publicar a API com os filtros `q.is_active=true`. Nesse ponto todas as questões continuam ativas.
5. Executar o comando sem `-apply` e salvar a saída:
   `go run ./cmd/rectify-gcm-questions -database-url "$DATABASE_URL"`
6. Conferir totais geral e por matéria. O dry-run encerra com rollback.
7. Somente após a conferência, executar:
   `go run ./cmd/rectify-gcm-questions -database-url "$DATABASE_URL" -apply`
8. Registrar o `run_id` emitido e validar aulas, questões e novos simulados.

Nunca usar `content-import --replace` nesta retificação.

## Critério conservador

Uma questão só é desativada quando, dentro da mesma matéria, explicação, alternativas normalizadas e marcador da resposta correta são idênticos, independentemente da ordem das alternativas. Em cada grupo permanece ativa a questão com mais tentativas; no empate, a mais antiga.

## Rollback de uma execução

Substituir `<RUN_ID>` pelo identificador registrado:

```sql
BEGIN;

UPDATE questions q
SET is_active = a.previous_is_active,
    review_status = a.previous_review_status,
    updated_at = now()
FROM question_rectification_audit a
WHERE a.run_id = '<RUN_ID>'::uuid
  AND a.question_id = q.id;

COMMIT;
```

A trilha de auditoria não deve ser apagada após o rollback.
