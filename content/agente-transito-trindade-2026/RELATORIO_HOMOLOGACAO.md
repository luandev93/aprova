# Relatório de homologação — Agente de Trânsito de Trindade/PE

Data: 13/11/2026. Ponto de partida: `c53851c`. SHA do conteúdo testado: `d979d9a327ac65514b85610ec5cba522c4f8c50e`. SHA-256 do manifesto: `82f42fb1652ce428bf19e8e4a5fa62f28c0228626209300496633ca799162360`.

O histórico da revisão editorial está em `RELATORIO_FRENTE_EDITORIAL.md`; o roteiro de produção, em `DEPLOY.md`.

## 1. Cobertura aula–carrossel

Os 27 alertas de `validacao/vinculos.json` somam 52 itens. Todos estão adjudicados em `vinculos/adjudicacoes.json`, e o conferidor passou a anexar a decisão a cada item: **0 em aberto**.

### Aulas complementadas (6)

| Aula | Dispositivo | O que faltava |
| --- | --- | --- |
| CTB-14 | CTB, art. 77-E | As três sanções, inclusive a advertência por escrito (inciso I), e os §§ 1º e 2º |
| CTB-14 | CTB, art. 78, parágrafo único | Destinação do repasse |
| CTB-19 | CTB, art. 115, § 7º | Finalidade, autorização específica e fundamentada, competência ou atribuição criminal |
| CTB-33 | CTB, art. 289, parágrafo único | A regra vale só para penalidade imposta pela União (inciso I) |
| CTB-37 | CTB, art. 181, § 1º | Quem aplica a penalidade é a autoridade de trânsito |
| CON-11 | Res. 918/2022, art. 32, §§ 2º e 3º | Validade das notificações enviadas ao proprietário atual |
| CON-25 | Res. 969/2022, art. 53, § 1º | Finalidade do ofício e responsável pelo gerenciamento do gravame |

### Questão ajustada (1)

- **AT-POR-002**: o comando passou a cobrar a relação lógica entre os fatos, ensinada em POR-02, e não o valor do conectivo "como", que a aula não exemplifica. Gabarito e alternativas inalterados; a aula reaproveitada não foi tocada.

### Alertas explicados

| Grupo | Itens | Resultado |
| --- | ---: | --- |
| CTB e CONTRAN: ponto coberto por questão | 12 | A aula ensina e há questão; baixa sobreposição de vocabulário |
| CTB: art. 92 | 1 | Dispositivo vetado, sem regra a cobrar |
| CTB e CONTRAN: ponto coberto em parte | 6 | A questão cobra parte do ponto; o restante está na aula |
| CTB e CONTRAN: ponto ensinado e não cobrado | 19 | A aula ensina mais do que o carrossel cobra |
| Português e Informática: regra ensinada | 10 | Vínculo correto |
| Português e Informática: ensinada em parte | 4 | Vínculo mantido; aula e questão reaproveitadas não foram alteradas |

Os 25 pontos cobertos em parte ou não cobrados foram aceitos como estão: toda questão do carrossel tem a regra na aula, e fechá-los exigiria questões novas, fora das 1.010.

As quatro reaproveitadas ensinadas só em parte são `APROVA-AUX-POR-COER-002`, `APROVA-AUX-POR-COES-012`, `APROVA-AUX-POR-CR-003` e `APROVA-AUX-INF-WIN-012`. A aula traz o conceito geral, não o caso específico; o registro detalha o que falta em cada uma.

### Como foi conferido

Três agentes foram disparados em paralelo. O de Português e Informática concluiu. O de CTB gravou a conferência dos 13 pontos antes de ser interrompido por limite de uso. O de CONTRAN foi interrompido sem gravar resultado; os 25 pontos de CONTRAN foram conferidos diretamente contra o texto das resoluções, sem a segunda leitura independente.

## 2. Pacote e ensaio

Pacote regenerado pelo fluxo oficial (`ferramentas/fechar_entrega.sh`):

- 4 disciplinas, 88 aulas com carrossel, 1.010 questões únicas, 5.050 alternativas, uma correta por questão.
- Quatro simulados com 200 IDs distintos, cada um 10/10/15/15, cobrindo os 88 tópicos; enunciados, alternativas, gabaritos e comentários idênticos aos do banco.
- As 24 aulas e as 334 questões reaproveitadas estão idênticas às de `c53851c`.

Ensaio com o importador oficial (`7d52026`) em PostgreSQL 16.15 isolado, log em `validacao/ensaio-importacao.log`:

- Migrations 000001 a 000029, dry-run e importação sem erro: 1 curso, 4 disciplinas, 88 aulas, 1.010 questões, 5.050 alternativas.
- Conteúdo importado idêntico ao manifesto nas 1.010 questões.
- Curso despublicado (`is_published = false`), ligado ao módulo `agente-transito`.
- Segunda importação recusada, contagens inalteradas, sem duplicatas.
- Acesso em nível de banco: curso invisível sem módulo liberado ou despublicado; visível com os dois.

### Defeito encontrado pelo ensaio e corrigido

O aplicativo usa `exam_weight_percent` para distribuir as questões do simulado completo. Com os pesos de pontuação do edital (20/14/40,5/25,5), um simulado de 50 questões sairia 10/7/20/13. Manifesto e migration `000029` passaram a 20/20/30/30, como no Auxiliar Administrativo, e o ensaio agora falha se a distribuição não for 10/10/15/15.

## 3. Passagem para produção

`DEPLOY.md` traz o SHA testado, o hash do manifesto, o resultado do ensaio, as consultas que o DSH deve repetir e os seis testes de ponta a ponta que ainda faltam.

Evidências do GPT (branch `qa/aceitacao-agente-transito-2026-11-13`):

- São offline e de CI; o próprio script declara que não é teste de API nem de interface.
- Foram feitas sobre o SHA `946df96`, anterior a esta entrega.
- As três execuções do CI terminaram em falha. Na última, importação e recusa de reimportação passaram; a falha foi nos testes Go da aplicação.
- O script offline passa neste pacote depois de ajustar a asserção de pesos para 20/20/30/30.

## 4. Pendências concretas

1. **Testes de ponta a ponta em homologação.** Não há evidência nem acesso para liberação pelo admin, acesso do aluno, carrossel, comentário, progresso e simulados na interface. Os seis testes exatos estão em `DEPLOY.md`.
2. **Asserção de pesos na branch de QA.** `aceitacao_offline.py` ainda espera 20/14/40,5/25,5.
3. **Teste da aplicação falhando.** `TestMockExamAnswerAndSubmit` falha em `7d52026`, aqui e no CI do GPT: simulado tradicional não concluído expõe `correct_count`. É da aplicação, não do conteúdo.
4. **Cadernos fixos e pontuação do edital.** Os quatro cadernos de `simulados/` não têm caminho de importação; no aplicativo o simulado é sorteado. A pontuação 2,0/1,4/2,7/1,7 só existe na correção offline.
5. **Numeração da migration.** Confirmar que `000029` está livre na base de destino.
6. **Segunda leitura de CONTRAN.** A conferência independente dos 25 pontos de CONTRAN não foi concluída pelo agente.
