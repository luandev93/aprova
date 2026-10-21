# Produção e revisão progressiva

Ordem do usuário em 21/10/2026: avançar automaticamente na pesquisa e elaboração; checkpoint a cada100 questões e revisão a cada20% da meta, mantendo os critérios de qualidade.

Meta atual:2.200, distribuída em LP500/HP100/GS500/SP100/CE1000. O ciclo inicia com144 questões já estruturadas/comentadas; o primeiro lote novo fecha244. O próximo checkpoint de produção fecha344. 062 preservou12,063mais23,064mais25e065mais40: ciclo100 fechado em344. Próximo checkpoint444; parar após96 em440 para revisão acumulada antes das4 restantes. Checkpoints técnicos menores podem preservar trabalho, sem inflar contagens.

| Marco acumulado | Percentual | Revisão necessária antes de prosseguir |
|---|---:|---|
| 440 | 20% | Todas as440 questões elaboradas |
| 880 | 40% | Todas as880, com novo confronto de conteúdo e alterações |
| 1.320 | 60% | Todas as1.320 |
| 1.760 | 80% | Todas as1.760 |
| 2.200 | 100% | Todas as2.200 e revisão final dos gates de publicação |

Se um lote atravessar um marco, fracionar: após344, elaborar até440, revisar, depois continuar. Não produzir até444 e deixar a revisão para depois. Questões retidas, descartadas ou duplicadas não podem ser usadas para simular aprovação. Referências localizadas, textos estruturados, comentários e itens aprovados têm contagens distintas.

Cada revisão acumulada registra, por questão: transcrição/contexto/figuras, gabarito histórico e versão, vínculo ao edital, atualidade clínica, atualidade normativa/corte temporal, fundamento do comentário, alternativas, unicidade/ambiguidades, reuso e semelhanças, dificuldade, direitos e distribuição de respostas no conjunto. Cada item tem identificação e hash do conteúdo; mudança de texto exige nova inspeção.

O relatório JSON deve ser referenciado em `incremental_workflow.completed_reviews` com revisor e data. Cada critério recebe disposição REVIEWED, HOLD ou NOT_APPLICABLE. HOLD exige motivo e mantém o item bloqueado; não se trata de aprovação por ausência de achados. O controle automatizado rejeita relatório vazio, item estranho, conteúdo alterado e marco sem revisão registrada.

Essa inspeção editorial acumulada não substitui revisão médica/normativa independente, permissão de uso, confirmação do programa ou autorização de publicação. Não marcar esses gates comoPASS por haver um relatório. Inéditas continuam condicionadas ao marco1; a nova divisão anteriores/inéditas permanece pendente após a mudança do total.

Ao fechar cada lote de100, informar: produzidas no lote, totais por disciplina, itens em revisão/retidos, aprovadas/meta/faltam e distância do próximo marco. Salvar STATUS, HANDOFF, status.json, indicadores e conteúdo no mesmo commit; verificar CI peloSHA e preservar a árvore remota. A execução é a da sessão ativa, sem supor trabalho em segundo plano após o encerramento.
