# Deploy — Agente de Trânsito — Trindade/PE 2026

Estado: **pacote pronto para o schema do release vivo, ensaiado em banco isolado; nada foi escrito em produção**. Curso com `is_published: false`. A execução cabe ao harness de produção, com as autorizações listadas no fim.

## Identificação do pacote

| Item | Valor |
| --- | --- |
| Branch | `content/agente-transito-trindade-2026` |
| SHA do conteúdo testado | `5e179e066d72d77afb0fa584a2024ee9277302d1` |
| **Manifesto a importar** | `manifest/agente-transito-trindade-pe-2026.producao.json`, SHA-256 `75de7f4ceeb3bb5004c6d8f668f1e6c8de9276817ab902bf94d812021db90f6d` |
| Manifesto completo (referência, não importar no release vivo) | `manifest/agente-transito-trindade-pe-2026.json`, SHA-256 `82f42fb1652ce428bf19e8e4a5fa62f28c0228626209300496633ca799162360` |
| Release vivo usado como base | `da5b0de9` (migrations 000001–000035) |
| Importador | compilar `apps/api/cmd/content-import` **do release vivo** (`da5b0de9`), Go 1.25. Não usar o de `7d52026`: é de outra linhagem |
| Migration do curso | `apps/api/db/migrations/000036_agente_transito_module.up.sql` (renumerada; a `000029` já é `billing_legal_access`) |
| Passo pós-importação | `ferramentas/pos_importacao_pesos.sql` |
| Logs do ensaio | `validacao/ensaio-schema-vivo.log` e `validacao/ensaio-acesso-schema-vivo.log` |

Confirme com `sha256sum` que o manifesto tem o hash acima antes de importar. Os commits depois do SHA testado só acrescentam documentação e logs.

## Três diferenças entre o release vivo e o que foi ensaiado antes

Foram achadas ao rodar o ensaio no schema vivo, e cada uma teria dado problema em produção:

1. **Numeração.** A `000029` está ocupada no release vivo. A migration do curso é a `000036` (confirme que continua livre no momento de aplicar).
2. **O importador vivo rejeita o manifesto completo.** Ele usa `DisallowUnknownFields` e não conhece `exam_weight_percent`: `invalid manifest: ... unknown field "exam_weight_percent"`. Por isso existe o manifesto `.producao.json`, idêntico ao completo, sem os pesos. A falha é segura (nada é gravado), mas não é um caminho de produção.
3. **Os pesos precisam ser gravados depois da importação.** Sem eles, o simulado completo de 50 questões divide por igual entre as quatro disciplinas (12/13/12/13) em vez de 10/10/15/15. A migration `000036` roda antes do curso existir e, para os pesos, não faz nada; por isso `pos_importacao_pesos.sql` roda **depois** da importação (idempotente, restrito ao slug do curso, desfaz tudo se os pesos não ficarem 20/20/30/30).

## Resultado do ensaio no schema vivo (13/11/2026, PostgreSQL 16, banco isolado)

- Migrations 000001–000036 aplicadas sem erro.
- Importação (importador vivo): 1 curso, 4 disciplinas, 88 aulas, 1.010 questões, 5.050 alternativas; 0 questões sem exatamente uma correta e cinco alternativas.
- Antes do passo de pesos os pesos estavam `NULL`; depois, 20/20/30/30 e o simulado de 50 sai 10/10/15/15.
- Curso despublicado e ligado ao módulo `agente-transito`.
- **Impressão digital das 21 tabelas fora da importação** (alunos, acessos, tentativas, progresso, tempo de estudo, preferências, cobrança, aceites legais, quiz etc.), com um aluno de teste semeado: **idêntica antes e depois**.
- Segunda importação sem `--replace`: recusada (`course slug ... already exists; rerun with --replace to replace it`; código de saída 1), sem duplicata. A mensagem sugere `--replace`: **nunca usar**.
- Acesso em nível de banco: sem módulo liberado ou despublicado, o curso fica invisível; com módulo e publicação, aparecem 88 aulas e 1.010 questões com gabarito e comentário. No schema vivo, `user_modules` é uma view sobre `user_module_access`; concede-se em `user_module_access`.

## Ordem de execução em produção

Tudo com `lock_timeout` e `statement_timeout` curtos, em janela de baixo tráfego. Qualquer critério de aborto interrompe antes de escrever.

1. **Somente leitura.** Estado real da infraestrutura (Cloud Run, banco, versões); `schema_migrations` deve estar em 35, e `000036` livre; slug `agente-transito-trindade-pe-2026` ausente; hash do manifesto conferido.
2. **Preflight de compatibilidade (somente leitura).** Comparar o schema real com o ensaiado (`pg_dump -s` contra o schema do release vivo, sem dados). Qualquer diferença nas tabelas que a importação escreve interrompe.
3. **Ensaio na cópia.** Rodar `ferramentas/ensaio_schema_vivo.sh` sobre a cópia do schema de produção, se disponível, e exigir `PASS`.
4. **Impressão digital antes:** `ferramentas/snapshot_tabelas.sh` no banco de produção, guardada.
5. **Migration 000036** (módulo `agente-transito`; os UPDATEs de pesos são no-op sem o curso).
6. **`content-import -dry-run`** com o importador vivo e o manifesto de produção: `Manifest valid: 4 subject(s), 88 lesson(s), 1010 question(s), 5050 option(s)`.
7. **`content-import`** (sem `--replace`). O curso entra despublicado.
8. **`ferramentas/pos_importacao_pesos.sql`.**
9. **Verificações** (consultas abaixo) e **impressão digital depois**: tem de ser idêntica à de antes. Se qualquer tabela fora da importação mudou, parar e investigar.
10. **Parar com o curso despublicado.**

Critérios de aborto: manifesto com hash diferente; `000036` ocupada; `schema_migrations` diferente de 35; slug já existente; preflight de schema divergente; lock não obtido no prazo; `dry-run` diferente do esperado; impressão digital diferente.

## Verificações (repetir em produção, depois de importar)

```sql
-- esperado: 4 | 88 | 1010 | f | agente-transito
SELECT (SELECT count(*) FROM subjects s WHERE s.course_id = c.id),
       (SELECT count(*) FROM lessons l JOIN subjects s ON s.id = l.subject_id WHERE s.course_id = c.id),
       (SELECT count(DISTINCT lq.question_id) FROM lesson_questions lq JOIN lessons l ON l.id = lq.lesson_id JOIN subjects s ON s.id = l.subject_id WHERE s.course_id = c.id),
       c.is_published, (SELECT slug FROM modules m WHERE m.id = c.module_id)
FROM courses c WHERE c.slug = 'agente-transito-trindade-pe-2026';

-- esperado: 20 / 20 / 30 / 30
SELECT s.title, s.exam_weight_percent FROM subjects s JOIN courses c ON c.id = s.course_id
WHERE c.slug = 'agente-transito-trindade-pe-2026' ORDER BY s.position;

-- esperado: 0
SELECT count(*) FROM (
  SELECT qo.question_id FROM question_options qo
  JOIN questions q ON q.id = qo.question_id JOIN subjects s ON s.id = q.subject_id
  JOIN courses c ON c.id = s.course_id AND c.slug = 'agente-transito-trindade-pe-2026'
  GROUP BY qo.question_id HAVING sum(qo.is_correct::int) <> 1 OR count(*) <> 5) x;
```

Contagens dos outros cursos devem permanecer iguais (`courses`, `questions` por curso).

## Acesso do harness de produção (ainda não concedido)

- `roles/iam.serviceAccountTokenCreator` na service account `aprova-deploy` para o proprietário, ou token por arquivo.
- `roles/iap.tunnelResourceAccessor` e `roles/compute.viewer` para `aprova-deploy` (IAP), e `roles/secretmanager.secretAccessor` no secret `DATABASE_URL` (temporário).
- **Caminho até o banco.** O `docs/infra-handoff.md` (01/09) descreve o firewall liberando apenas a subnet interna e SSH (tcp:22) vindo do IAP. Se isso continuar valendo, um túnel IAP direto para a porta 5432 não passa. Verifique antes e escolha: `gcloud compute ssh aprova-db --tunnel-through-iap -- -L 5432:localhost:5432` (exige também papéis de OS Login) ou um job dentro da VPC. Alterar o firewall é mudança de infraestrutura e precisa de autorização própria.

## Autorizações do proprietário (13/11/2026)

- Aplicar a migration (renumerada e reensaiada) no banco de produção: **sim**.
- Importar o curso, despublicado: **sim**.
- Ciente de: pesos 20/20/30/30; ausência de testes ponta a ponta em homologação; teste `TestMockExamAnswerAndSubmit` falhando em `7d52026` (já não se aplica ao release vivo): **sim**.
- Home: publicar `a5bc80c`, a versão testada: **sim**.
- **Publicar o curso e liberar o módulo a alunos: não autorizado.** Exige autorização separada.

## Home pública

Publicar `a5bc80c` como revisão nova do frontend, com tráfego em canário, sem tocar em dados de alunos. Validar `/`, `/login` e uma chamada de API; rollback = devolver o tráfego à revisão anterior (`aprova-web-00151-kic`, segundo o registro do harness de produção). A branch `feat/public-home-motion` está em `3dc4b0c` (uma linha de CSS à frente); o proprietário escolheu `a5bc80c`.

## Aceitação funcional: o que tem evidência e o que falta

Evidência existente:

| Fluxo | Evidência | Onde |
| --- | --- | --- |
| Pacote, cadernos e correção | Script offline do GPT (`aceitacao_offline.py`) passa neste pacote depois de ajustar a asserção de pesos para 20/20/30/30 | branch `qa/aceitacao-agente-transito-2026-11-13` |
| Importação e recusa de reimportação | CI do GPT (execução 3) passou nessas etapas sobre o SHA `946df96`; este ensaio repetiu no SHA atual | Actions `43488638050`; `validacao/ensaio-importacao.log` |
| Liberação e acesso (nível de banco) | Curso invisível sem módulo liberado ou despublicado; visível com módulo e publicação; 88 aulas e 1.010 questões com gabarito e comentário | `ferramentas/ensaio_acesso.sql`, resultado no log |
| Simulado completo | Pesos produzem 10/10/15/15; 200/140/415/255 questões ativas por disciplina | log do ensaio |

Sem evidência de ponta a ponta. Não há acesso a homologação nesta entrega; os testes abaixo precisam ser executados lá, com uma conta de admin e uma de aluno de teste:

1. **Liberação pelo admin**: publicar o curso e liberar o módulo `agente-transito` ao aluno de teste; confirmar que um aluno sem o módulo não vê o curso.
2. **Acesso do aluno**: o curso aparece com 4 disciplinas e 88 aulas; abrir uma aula de cada disciplina (por exemplo POR-02, INF-03, CTB-28 e CON-16) e conferir o texto.
3. **Carrossel**: na aula CTB-28, responder `AT-CTB-314`; a correta é a que permite ao pedestre cruzar pistas em viadutos, pontes ou túneis. Responder uma errada e uma certa.
4. **Comentário**: após responder, o comentário aparece e corresponde à questão.
5. **Progresso**: as respostas contam no progresso da aula e do curso e persistem após novo login.
6. **Simulados**: criar um simulado completo de 50 questões e conferir 10 de Português, 10 de Informática, 15 de CTB e 15 de CONTRAN; concluir e conferir o resultado.

## Pontos de atenção

- **Pesos alterados em relação ao que o GPT validou.** `exam_weight_percent` define a distribuição de questões do simulado completo (`mock_exams.go`). Com 20/14/40,5/25,5 o simulado sairia 10/7/20/13; manifesto e migration usam agora 20/20/30/30, como o Auxiliar Administrativo. O script `aceitacao_offline.py` da branch de QA afirmava os pesos antigos e precisa dessa atualização.
- **Os quatro cadernos em `simulados/` não são importados.** O importador não tem estrutura para simulados fixos; no aplicativo o simulado é sorteado por aluno. Os cadernos servem como material editorial e para conferência offline. A pontuação do edital (2,0/1,4/2,7/1,7 por acerto, mínimo de 50 pontos) só existe em `ferramentas/corrigir_simulado.py`; confirme em homologação como o aplicativo pontua.
- **Testes da aplicação no release vivo.** `go test ./internal/contentimport ./internal/httpserver` (`da5b0de9`) passa por inteiro em banco migrado até a `000036`, inclusive `TestMockExamAnswerAndSubmit`. A falha desse teste existia só em `7d52026`, que não é a linhagem de produção.
- **Migration sem `.down.sql`.** A `000036` é forward-only. Para conter um incidente de acesso, despublique o curso pelo admin e preserve os registros.
- **Reimportação.** Sem `-replace` o importador recusa e preserva a árvore. Depois de publicado, qualquer ajuste deve preservar as referências usadas pelo histórico dos alunos.

## Segurança

- A migration `000036` cria o módulo `agente-transito` e ajusta `module_id` e `exam_weight_percent` só do curso `agente-transito-trindade-pe-2026`.
- A importação é aditiva: escreve em `courses`, `subjects`, `curriculum_topics`, `lessons`, `lesson_topics`, `questions`, `lesson_questions`, `question_topics`, `question_options` e `question_sources`. Não altera usuários, assinaturas, tempo de estudo, progresso ou tentativas de simulado.
