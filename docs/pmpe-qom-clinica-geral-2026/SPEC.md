# Especificação — PMPE QOM · Clínica Geral

> Documento controlador da frente. Requisitos de origem: [SPEC_SOURCE.txt](SPEC_SOURCE.txt), fornecido pelo usuário em 04/10/2026. A revisão explícita do usuário no checkpoint 060 substitui as metas quantitativas anteriores; os demais requisitos permanecem.

## Produto e aceite

Curso para o cargo 402, 2º Tenente QOM — Clínica Geral, edital 001/2026, AOCP. Prova prevista em 21/02/2027. Projeto pedagógico de 140h, banco líquido mínimo de **2.200 itens**, distribuídos conforme tabela revisada pelo usuário em 21/10/2026. A nova divisão entre anteriores e inéditas não foi especificada; fica pendente, sem manter a soma incompatível de 2.000 + 1.000. Corpus de pesquisa e banco do aluno são conjuntos diferentes.

| Disciplina | Prova | Banco inicial |
|---|---:|---:|
| Língua Portuguesa | 15 | 500 |
| História de Pernambuco | 5 | 100 |
| Gestão de Saúde | 15 | 500 |
| Saúde Pública | 5 | 100 |
| Conhecimentos Específicos | 30 | 1.000 |
| Total | 70 | 2.200 |

Redação: 30 pontos; módulo próprio e treinos rotulados como hipótese, nunca previsão garantida. Pelo menos 10 simulados de 70 itens, com pool final protegido. Questões reutilizadas em simulados não acrescentam itens à contagem líquida.

## Segurança e limites

Frente isolada, sem alterações em cursos publicados, API, web, autenticação, histórico ou migrations. Importação real exige candidate auditado, dry-run e backup com restauração verificada. Curso inicialmente unpublished. Publicação exclusivamente após ordem expressa do usuário. Produção depende de zero defeitos críticos/altos conhecidos e verificação integral dos itens críticos; contagem/schema nunca substituem revisão.

## Sequência de trabalho

0 auditoria do repositório → 1 SDD → 2 matriz do edital → 3 retificações → 4 Português → 5 corpus AOCP → 6 âncoras → 7 catálogo → 8 corpus bruto → 9 blueprint → 10 currículo → 11 aulas → 12 inéditas → 13 revisão histórico → 14 revisão inéditas → 15 anti-reuso → 16 anti-padrão → 17 red team → 18 candidate → 19 dry-run → 20 backup → 21 import unpublished → 22 smoke → 23 aguardar publicação.

Até o marco 1 (matriz, ambiguidades, retificações, âncoras, quantidades verificáveis, blueprint, currículo e capacidade de obter o volume de anteriores que for definido), **não escrever inéditas**. Não produzir em massa sem corpus calibrador AOCP relevante.

## Governança

Cada alteração significativa inclui STATUS.md e HANDOFF.md no mesmo commit; quando muda evidência, atualizar também o ledger pertinente. Estado estruturado: status.json; relatórios sem evidência ficam NOT_RUN/PENDING/BLOCKED, nunca PASS por ausência de registros. Não validar no mesmo passo de autoria. Usar EVIDENCE, INFERENCE e EDITORIAL_HYPOTHESIS.

Legislação: corte de **29/09/2026** (item 1.4.2). Diretrizes clínicas respeitam referências delimitadas no edital e conflitos ficam bloqueados. Português permanece BLOCKED_PENDING_OFFICIAL_CONFIRMATION até documento oficial suficiente.

## Revisão de meta — checkpoint 060

Ordem explícita do usuário: LP 500, História PE 100, Gestão 500, Saúde Pública 100 e Clínica Geral 1.000; total 2.200. Essa distribuição substitui a anterior e é aproximada ao peso da prova, sem exigir proporcionalidade exata. SPEC_SOURCE.txt preserva o pedido original como histórico. Divisão por origem a redefinir; isso não autoriza inéditas antes do marco 1.

## Produção e revisão incremental — ordem061

Checkpoint após cada100 questões elaboradas; revisão acumulada obrigatória em440/880/1320/1760/2200. Fracionar lotes nos marcos para revisar antes de continuar. [Critérios e evidência por item](INCREMENTAL_WORKFLOW.md). Essa revisão não substitui os gates independentes e não libera inéditas antes do marco1.

## Reuso autorizado — ordem066

O usuário autorizou verificar e adaptar Português do próprio módulo Médico Exu disponível no GitHub. O escopo permite rascunhos rastreáveis de adaptação de conteúdo já existente, conservando origem e sem alegar novas inéditas. Não muda o bloqueio para autoria de questões novas antes do marco1, nem confirma programa PMPE, calibragem AOCP ou direitos de trechos de terceiros. Adaptações ficam em quarentena fora do staging até resolver esses critérios; aprovação e produção permanecem separadas. Ver reuse-exu/README.md.


## Prioridade vigente — ordem068

Checkpoint068 —22/10/2026. Ordem vigente: trabalhar somente em aulas/questões de especialidade médica. Entregues10 aulas focais escritas e caderno de21 questões médicas já existentes com comentários dirigidos e acompanhamento documental. Não são21 questões novas. CE permanece160/1000 em preparação (faltam840);0/1000 aprovadas. Total344/2200 em preparação;0/2200 aprovadas. Revisão acumulada obrigatória em440, a96 novas questões. CI06739764611866 success; CI068 pendente até sincronização.

Ver medical-068/README.md e medical-068/sources.json. A ordem altera o foco de execução; preserva critérios de qualidade, rastreabilidade e revisão. As dez aulas escritas ainda não equivalem a aulas validadas.
