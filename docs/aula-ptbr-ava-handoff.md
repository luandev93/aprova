# Handoff — Aula PT-BR / AVA

Data: 22/10/2026

## Retomada rápida

Repositório: `luandev93/aprova`

Branch: `feat/aula-ptbr-ava-aaa`

Base: `hotfix/fox-on-current-prod` (`8e540845bd4a08b6a541e5a067d7ffed14215141`)

A feature passou por canário funcional; a revisão retificada permanece isolada até a nova validação e promoção manual.

## Pedido do proprietário

Criar uma feature nova e comum a todos os usuários do APROVA: **Gramática Essencial: O Guia Prático**, usando o material `BECHARA_37.md` como base, preservando a produção ativa com usuários reais.

Em 22/10/2026 o proprietário definiu explicitamente que **este novo ambiente deve seguir o padrão de frontend do Canvas LMS**.

## Direção de UX obrigatória

Canvas LMS é referência de arquitetura de informação e interação, não de branding.

Preservar:

- marca APROVA;
- azul e tokens atuais;
- Geist e componentes próprios;
- AppShell como navegação global do produto.

Seguir no ambiente PT-BR:

- navegação específica do curso na coluna esquerda;
- breadcrumbs no topo;
- área central de conteúdo;
- sidebar contextual à direita;
- módulos expansíveis e ordenados;
- aula aberta como página própria do curso;
- Início, Módulos e Progresso como destinos funcionais;
- densidade visual maior e menos cartões decorativos;
- fluxo linear claro de estudo.

## Arquitetura adotada

### Rota

`apps/web/src/app/aula-ptbr/page.tsx`

Rota autenticada: `/aula-ptbr`.

### Workspace

`apps/web/src/components/ptbr-learning-workspace.tsx`

Responsável por:

- carregar o usuário autenticado;
- controlar a seção atual do curso;
- selecionar aula;
- filtrar módulos;
- expandir/recolher módulos;
- salvar conclusão local por UID;
- exibir progresso;
- controlar tamanho do texto;
- executar checagens rápidas;
- gerenciar foco ao trocar de aula;
- navegar entre aulas.

### Estilos

`apps/web/src/components/ptbr-learning-workspace.module.css`

Layout Canvas-inspired com três regiões no desktop:

1. navegação do curso;
2. conteúdo;
3. sidebar contextual.

No tablet, a sidebar desce sob o conteúdo. No celular, a navegação do curso vira uma faixa horizontal rolável e o restante fica em coluna única.

### Conteúdo

`apps/web/src/content/ptbr/course.ts`

Fonte de dados tipada e desacoplada da interface. Estrutura atual:

- 7 módulos;
- 20 aulas;
- objetivos por aula;
- conteúdo Markdown reduzido/adaptado;
- checagem rápida por aula.

A estrutura segue os grandes blocos do material recebido: fundamentos linguísticos, fonética/fonologia/ortografia, morfologia, sintaxe, pontuação, estilística e versificação.

### Renderer existente

`apps/web/src/components/lesson-markdown.tsx`

Foi ampliado com `fontScale?: number`, padrão `1`. O comportamento existente permanece inalterado para as telas que não passam essa propriedade.

### Navegação global

`apps/web/src/components/app-shell.tsx`

Novo item global:

`Gramática Essencial` → `/aula-ptbr`

O AppShell funciona como a camada global do APROVA; a nova navegação interna da Aula PT-BR funciona como a Navegação do Curso no Canvas.

## Persistência atual

Chave:

`aprova:ptbr-ava:v1:<firebase-uid>`

Persistido:

- IDs de aulas concluídas;
- última aula selecionada;
- escala de leitura.

Não persistido:

- respostas das checagens rápidas;
- histórico de tentativas;
- métricas no backend.

Essa escolha é temporária e deliberada para evitar migration e escrita em produção durante a construção.

## Acessibilidade e UX

- semântica de navegação, conteúdo, fieldset, legend e progress;
- breadcrumbs navegáveis;
- estado ativo da Navegação do Curso;
- módulos com `aria-expanded`;
- `aria-live` no feedback da checagem;
- foco no título da nova aula;
- controles de texto A−/A+;
- `prefers-reduced-motion` respeitado no scroll programático;
- `forced-colors` contemplado;
- estado não depende apenas de cor;
- mobile responsivo.

Não declarar WCAG AAA sem auditoria real.

## Produção

Não fazer merge/deploy por inferência.

Antes de produção:

1. obter CI verde no HEAD;
2. revisar o conteúdo em amostra;
3. revisar visual desktop/mobile em browser real;
4. criar revisão Cloud Run sem tráfego;
5. smoke autenticado;
6. verificar alunos/cursos atuais;
7. promover somente após aprovação explícita do proprietário.

## Próximas decisões

1. Quanto do material-fonte deve virar aula detalhada, em vez de resumo didático?
2. O progresso PT-BR deve sincronizar entre dispositivos via backend?
3. As checagens rápidas devem contar para desempenho ou ser apenas formativas?
4. A trilha terá questões reais de concursos por tópico?
5. Haverá revisão espaçada/adaptativa integrada ao Intensivão?

## Regra de continuidade

Continuar na mesma `feat/aula-ptbr-ava-aaa`. Atualizar este handoff e o status a cada lote significativo. Não criar outra branch por conveniência enquanto esta frente estiver ativa.
