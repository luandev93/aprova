# Deploy — Agente de Trânsito — Trindade/PE 2026

Estado: **pacote homologado em ensaio isolado, curso com `is_published: false`**. A execução em produção cabe ao DSH.

## Identificação do pacote

| Item | Valor |
| --- | --- |
| Branch | `content/agente-transito-trindade-2026` |
| SHA do conteúdo testado | `d979d9a327ac65514b85610ec5cba522c4f8c50e` |
| Manifesto | `content/agente-transito-trindade-2026/manifest/agente-transito-trindade-pe-2026.json` |
| SHA-256 do manifesto | `82f42fb1652ce428bf19e8e4a5fa62f28c0228626209300496633ca799162360` |
| Importador e migrations 000001–000028 | `content/auxiliar-administrativo-trindade-2026` @ `7d52026ec554431ae6a9b7525129ce04c5f96b6a` |
| Migration do curso | `apps/api/db/migrations/000029_agente_transito_module.up.sql` (desta branch) |
| Log do ensaio | [`validacao/ensaio-importacao.log`](validacao/ensaio-importacao.log), resumo em `validacao/ensaio-importacao.json` |

Os commits posteriores ao SHA testado só acrescentam documentação e o log. Antes de importar, confirme com `sha256sum` que o manifesto tem o hash acima; se for diferente, repita o ensaio.

## Resultado do ensaio (13/11/2026, PostgreSQL 16.15 isolado)

- Migrations 000001 a 000029 aplicadas sem erro.
- Dry-run e importação: 1 curso, 4 disciplinas, 88 aulas, 1.010 questões, 5.050 alternativas.
- 88 aulas com carrossel (6 a 28 questões), 0 questões sem resposta única, 0 sem aula, 0 sem tópico.
- Enunciado e alternativa correta das 1.010 questões no banco idênticos aos do manifesto.
- Curso com `is_published = false` e ligado ao módulo `agente-transito`.
- Pesos 20/20/30/30: simulado completo de 50 questões sai 10/10/15/15.
- Migration 000029 reaplicada depois da importação sem erro.
- Segunda importação sem `-replace`: recusada (`course slug ... already exists; refusing non-additive import`), contagens inalteradas, sem duplicatas.

## Situação da branch em relação à base de destino

Esta branch foi criada sobre uma base antiga: tem só as migrations `000001`, `000002` e `000029`, sem o comando `content-import`. O ensaio usou o importador e as migrations `000003`–`000028` do release do Auxiliar Administrativo (`7d52026`). Antes de executar em produção, confira o SHA da aplicação implantada, a versão em `schema_migrations` e se `000029` está livre nessa linhagem. Em caso de colisão, renumere a migration do curso.

## Passos de deploy

1. Confira o SHA do conteúdo, o SHA-256 do manifesto, a versão das migrations e se o slug `agente-transito-trindade-pe-2026` já existe. Leve `000029_agente_transito_module.up.sql` para o diretório de migrations da base de destino, logo após a `000028`.
2. Aplique a migration:
   ```bash
   make migrate-up   # migrate -path db/migrations -database "$DATABASE_URL" up
   ```
   Ela é idempotente (`INSERT ... ON CONFLICT (slug) DO NOTHING` e `UPDATE` restrito ao slug do curso).
3. Valide sem gravar:
   ```bash
   content-import -dry-run -file content/agente-transito-trindade-2026/manifest/agente-transito-trindade-pe-2026.json
   ```
   Esperado: `Manifest valid: 4 subject(s), 88 lesson(s), 1010 question(s), 5050 option(s)`.
4. Importe:
   ```bash
   content-import -file content/agente-transito-trindade-2026/manifest/agente-transito-trindade-pe-2026.json
   ```
   O curso entra com `is_published: false`.
5. Repita as verificações abaixo e só então libere pelo admin, conforme a autorização do proprietário.

## Verificações que o DSH deve repetir em produção

Depois da importação, antes de publicar:

```sql
-- 1 | 4 | 88 | 1010 | 5050 para o curso
SELECT (SELECT count(*) FROM subjects s WHERE s.course_id = c.id),
       (SELECT count(*) FROM lessons l JOIN subjects s ON s.id = l.subject_id WHERE s.course_id = c.id),
       (SELECT count(DISTINCT lq.question_id) FROM lesson_questions lq JOIN lessons l ON l.id = lq.lesson_id JOIN subjects s ON s.id = l.subject_id WHERE s.course_id = c.id),
       c.is_published, (SELECT slug FROM modules m WHERE m.id = c.module_id)
FROM courses c WHERE c.slug = 'agente-transito-trindade-pe-2026';
-- esperado: 4 | 88 | 1010 | f | agente-transito

-- pesos: 20 / 20 / 30 / 30
SELECT s.title, s.exam_weight_percent FROM subjects s JOIN courses c ON c.id = s.course_id
WHERE c.slug = 'agente-transito-trindade-pe-2026' ORDER BY s.position;

-- nenhuma questão do curso sem exatamente uma correta e cinco alternativas (esperado: 0)
SELECT count(*) FROM (
  SELECT qo.question_id FROM question_options qo
  JOIN questions q ON q.id = qo.question_id JOIN subjects s ON s.id = q.subject_id
  JOIN courses c ON c.id = s.course_id AND c.slug = 'agente-transito-trindade-pe-2026'
  GROUP BY qo.question_id HAVING sum(qo.is_correct::int) <> 1 OR count(*) <> 5) x;
```

Também confira que as contagens dos outros cursos e as tabelas `users`, `user_modules`, `user_question_attempts` e `mock_exams` não mudaram com a importação.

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

- **Pesos alterados em relação ao que o GPT validou.** `exam_weight_percent` define a distribuição de questões do simulado completo (`mock_exams.go`). Com 20/14/40,5/25,5 o simulado sairia 10/7/20/13; manifesto e migration usam agora 20/20/30/30, como o Auxiliar Administrativo. O script `aceitacao_offline.py` da branch de QA ainda afirma os pesos antigos e precisa dessa atualização.
- **Os quatro cadernos em `simulados/` não são importados.** O importador não tem estrutura para simulados fixos; no aplicativo o simulado é sorteado por aluno. Os cadernos servem como material editorial e para conferência offline. A pontuação do edital (2,0/1,4/2,7/1,7 por acerto, mínimo de 50 pontos) só existe em `ferramentas/corrigir_simulado.py`; confirme em homologação como o aplicativo pontua.
- **Teste da aplicação de referência falhando.** `TestMockExamAnswerAndSubmit` (`internal/httpserver/mock_exams_test.go:398`) falha de forma determinística em `7d52026`, aqui e no CI do GPT: um simulado tradicional não concluído expõe `correct_count`. Não depende do conteúdo deste curso; os outros 27 testes do pacote passam.
- **Migration sem `.down.sql`.** A `000029` é forward-only. Para conter um incidente de acesso, despublique o curso pelo admin e preserve os registros.
- **Reimportação.** Sem `-replace` o importador recusa e preserva a árvore. Depois de publicado, qualquer ajuste deve preservar as referências usadas pelo histórico dos alunos.

## Segurança

- A migration `000029` cria o módulo `agente-transito` e ajusta `module_id` e `exam_weight_percent` só do curso `agente-transito-trindade-pe-2026`.
- A importação é aditiva: escreve em `courses`, `subjects`, `curriculum_topics`, `lessons`, `lesson_topics`, `questions`, `lesson_questions`, `question_topics`, `question_options` e `question_sources`. Não altera usuários, assinaturas, tempo de estudo, progresso ou tentativas de simulado.
