# Aula PT-BR — status da feature

Atualizado em: 22/10/2026

## Estado

**IMPLEMENTAÇÃO INICIAL NA BRANCH / NÃO PUBLICADA**

Branch: `feat/aula-ptbr-ava-aaa`

Base escolhida: `hotfix/fox-on-current-prod` em `8e540845bd4a08b6a541e5a067d7ffed14215141`, para partir do hotfix mais recente conhecido sem alterar a linha de produção.

## Objetivo

Adicionar ao APROVA uma experiência compartilhada de estudo de Língua Portuguesa em formato de AVA, disponível no menu autenticado para todos os alunos, independentemente do preparatório em que estejam matriculados.

## Entregue neste lote

- rota autenticada `/aula-ptbr`;
- item global `Aula PT-BR` no `AppShell`;
- currículo organizado em 7 módulos e 20 aulas;
- conteúdo-base adaptado do arquivo `BECHARA_37.md` fornecido pelo proprietário;
- mapa lateral de conteúdo por módulos;
- busca por aula, módulo e objetivos;
- objetivos explícitos por aula;
- leitura guiada com largura controlada;
- ajuste de tamanho do texto;
- checagem rápida de compreensão em cada aula;
- feedback acessível após resposta;
- conclusão/desconclusão de aula;
- navegação anterior/próxima;
- botão `Continuar estudando`;
- barra e percentual de progresso;
- progresso local isolado pelo UID do usuário;
- foco programático no título ao trocar de aula;
- suporte a `prefers-reduced-motion`;
- suporte a `forced-colors`;
- controles principais com alvo mínimo de 44 px;
- layout responsivo para desktop, tablet e celular.

## Limite editorial deste lote

O material-fonte é extenso. Este primeiro lote transforma sua estrutura e seus principais eixos em uma trilha didática condensada. **Não representa ainda a transposição integral, linha a linha, de todo o arquivo-fonte.**

A organização inicial cobre:

1. língua, linguagem e história;
2. fonética, fonologia e ortografia;
3. classes de palavras e morfologia;
4. sintaxe;
5. pontuação;
6. estilística;
7. versificação.

## Segurança de produção

Este lote é deliberadamente aditivo.

Não foram executados:

- deploy;
- merge na branch de produção;
- migration;
- escrita no PostgreSQL de produção;
- importação de conteúdo no banco;
- mudança de permissões;
- alteração de progresso dos cursos existentes;
- alteração de respostas/questões existentes;
- promoção de tráfego Cloud Run.

O progresso desta primeira versão usa `localStorage`, com chave por UID. Isso evita migration durante a construção e mantém a feature desacoplada do progresso oficial dos cursos.

## Compatibilidade

`LessonMarkdown` ganhou apenas a propriedade opcional `fontScale`, com valor padrão `1`. As aulas atuais continuam chamando o componente sem a propriedade e, portanto, preservam o comportamento anterior.

## Validação necessária antes de produção

A branch precisa passar, no mínimo, por:

1. lint do frontend;
2. build Next.js;
3. revisão desktop e mobile;
4. navegação completa por teclado;
5. inspeção de contraste e zoom;
6. teste com `prefers-reduced-motion`;
7. teste de modo de alto contraste/forced colors;
8. smoke autenticado em revisão canário;
9. validação editorial amostral das aulas;
10. confirmação de que o item global deve ser liberado para 100% dos alunos.

O workflow `Validate Web` atualmente dispara em `push` somente na branch `feat/mascote-raposa-visual-refresh`; portanto, um push nesta branch isolada não constitui evidência automática de lint/build aprovados. Pull request ou execução manual do workflow deve ser usado para obter essa evidência antes de release.

## Próximo lote recomendado

- ampliar a transposição editorial do material-fonte, sem copiar conteúdo desnecessário;
- adicionar exercícios de concurso e revisão espaçada por tópico;
- decidir se o progresso PT-BR passará a ser sincronizado no backend entre dispositivos;
- incluir telemetria de conclusão sem misturar com progresso dos preparatórios;
- auditoria visual e acessibilidade em browser real;
- canário sem tráfego e smoke autenticado antes de qualquer promoção.
