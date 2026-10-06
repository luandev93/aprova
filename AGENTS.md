# APROVA — continuidade de trabalho

## Orientação do proprietário — 06/10/2026

Manter a branch atualizada a cada alteração significativa e a cada tarefa solicitada. Preservar o trabalho concluído; não reiniciar o planejamento ou criar outra branch por conveniência. A frente ativa deste handoff usa `feat/mascote-raposa-visual-refresh` no repositório `luandev93/aprova`.

Antes de continuar esta frente, ler nesta ordem:

1. Seção de continuidade ativa do `README.md`.
2. `docs/visual-refresh-handoff.md`.
3. `docs/visual-refresh-tasks.md`.
4. `docs/visual-refresh-release-status.md` e o status específico da área a alterar.
5. `DESIGN.md`, `UX-CONTRACT.md` e os `AGENTS.md` das pastas afetadas.
6. HEAD e commits recentes da branch no GitHub.

## Fechamento de cada tarefa

- Registrar o pedido e seu estado no quadro de tarefas; preservar pendências, decisões e limitações.
- Fazer a implementação autorizada e as verificações adequadas.
- Atualizar README, status e handoff quando houver mudança significativa, com resultado real dos checks e próximo passo.
- Criar e enviar um commit à mesma branch antes de encerrar a entrega, quando houver alteração concluída. Em tarefas longas, usar checkpoints coerentes e revisáveis.
- Confirmar o HEAD remoto e consultar CI; não declarar alterações salvas ou checks aprovados sem evidência. Se algo bloquear a gravação, informar o bloqueio e o que falta.
- Não guardar segredos, dados pessoais de alunos ou credenciais nos registros.

## Produção e limites

Commit/push não equivale a deploy. A frente atual não foi publicada em produção. Preservar a linha de produção e a política de canário, smoke test e promoção gradual. Atualização de documentação não autoriza migration, importação, merge ou promoção de tráfego.

Minuta de termos não é documento completo nem aceite registrado. Dados ilustrativos da demonstração não são dados reais. Relatório de CI web não prova fluxo autenticado, instalação em dispositivo ou integração Asaas.

Instruções específicas posteriores do proprietário têm precedência sobre estas preferências de continuidade.
