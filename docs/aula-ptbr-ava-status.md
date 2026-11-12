# Aula PT-BR — status da feature

Atualizado em: 24/10/2026

## Ajuste de nomenclatura e navegação (24/10/2026)

- Nome apresentado aos alunos: **Gramática Essencial: O Guia Prático**.
- Identificação da trilha: **Curso de português do APROVA**.
- Removida a navegação/tela **Material-base**; permanecem Início, Módulos e Progresso.
- Preservados a rota `/aula-ptbr`, os IDs das aulas e a chave local de progresso `aprova:ptbr-ava:v1:<firebase-uid>`.

## Estado

**IMPLEMENTAÇÃO NA BRANCH / NÃO PUBLICADA**

Branch: `feat/aula-ptbr-ava-aaa`

Base escolhida: `hotfix/fox-on-current-prod` em `8e540845bd4a08b6a541e5a067d7ffed14215141`, para partir do hotfix mais recente conhecido sem alterar a linha de produção.

## Direção de frontend — Canvas LMS

Por orientação do proprietário em 22/10/2026, o ambiente novo de **Aula PT-BR** deve seguir o padrão de frontend e a arquitetura de informação do Canvas LMS, sem copiar marca, logotipo ou identidade proprietária.

A referência funcional adotada é:

- navegação global do APROVA permanece como shell do produto;
- navegação específica do curso na coluna esquerda;
- breadcrumbs no topo do curso;
- área central como proprietária do conteúdo;
- sidebar dinâmica à direita para progresso e próximo passo;
- módulos expansíveis como fluxo linear principal;
- páginas internas de Início, Módulos e Progresso;
- aulas abertas como páginas do curso, em vez de cartões expansíveis no mesmo painel;
- visual sóbrio, denso e operacional, com bordas simples e menor dependência de cards decorativos.

A identidade visual continua sendo a do APROVA: tokens, azul, tipografia e componentes próprios. Canvas é referência de organização e interação, não de branding.

## Objetivo

Adicionar ao APROVA uma experiência compartilhada de estudo de Língua Portuguesa em formato de AVA, disponível no menu autenticado para todos os alunos, independentemente do preparatório em que estejam matriculados.

## Entregue neste lote

- rota autenticada `/aula-ptbr`;
- item global `Aula PT-BR` no `AppShell`;
- currículo organizado em 7 módulos e 20 aulas;
- conteúdo-base adaptado do arquivo `BECHARA_37.md` fornecido pelo proprietário;
- frontend reorganizado no padrão de curso inspirado no Canvas LMS;
- navegação de curso: Início, Módulos e Progresso;
- breadcrumbs de curso/aula;
- módulos expansíveis com estado de conclusão;
- busca por aula, módulo e objetivos;
- sidebar de curso com progresso e próximo passo;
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

Antes de release ainda são necessários:

1. CI verde no HEAD com lint e build Next.js;
2. revisão desktop e mobile em browser real;
3. navegação completa por teclado;
4. inspeção de contraste e zoom;
5. teste com `prefers-reduced-motion`;
6. teste de modo de alto contraste/forced colors;
7. smoke autenticado em revisão canário;
8. validação editorial amostral das aulas;
9. confirmação de liberação para 100% dos alunos.

## Próximo lote recomendado

- auditoria visual comparativa da experiência de curso em desktop e celular;
- ampliar a transposição editorial do material-fonte;
- adicionar exercícios de concurso e revisão espaçada por tópico;
- decidir se o progresso PT-BR passará a ser sincronizado no backend entre dispositivos;
- incluir telemetria de conclusão sem misturar com progresso dos preparatórios;
- canário sem tráfego e smoke autenticado antes de qualquer promoção.
