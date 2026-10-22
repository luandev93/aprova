# Handoff — Aula PT-BR / AVA

Data: 22/10/2026

## Retomada rápida

Repositório: `luandev93/aprova`

Branch: `feat/aula-ptbr-ava-aaa`

Base: `hotfix/fox-on-current-prod` (`8e540845bd4a08b6a541e5a067d7ffed14215141`)

A feature ainda **não foi publicada em produção**.

## Pedido do proprietário

Criar uma feature nova e comum a todos os usuários do APROVA: **Aula de PT-BR**, com experiência de AVA de alto padrão, usando o material `BECHARA_37.md` como base e preservando a produção ativa com usuários reais.

## Arquitetura adotada

### Rota

`apps/web/src/app/aula-ptbr/page.tsx`

Rota autenticada: `/aula-ptbr`.

### Workspace

`apps/web/src/components/ptbr-learning-workspace.tsx`

Responsável por:

- carregar o usuário autenticado;
- selecionar aula;
- filtrar currículo;
- salvar conclusão local por UID;
- exibir progresso;
- controlar tamanho do texto;
- executar checagens rápidas;
- gerenciar foco ao trocar de aula;
- navegar entre aulas.

### Estilos

`apps/web/src/components/ptbr-learning-workspace.module.css`

Layout responsivo com currículo lateral em desktop e fluxo empilhado no celular. Reutiliza os tokens visuais do APROVA e não redesenha a marca.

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

### Navegação

`apps/web/src/components/app-shell.tsx`

Novo item global:

`Aula PT-BR` → `/aula-ptbr`

Isso torna a feature visível para todo usuário autenticado sem atrelar a experiência a um curso específico.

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

## Acessibilidade e UX implementadas

- semântica de `nav`, `article`, `fieldset`, `legend`, `progress`;
- `aria-current` na aula ativa;
- `aria-live` no feedback da checagem;
- foco no título da nova aula;
- controles de texto A−/A+;
- alvos de controle de 44 px;
- layout legível com linha curta;
- `prefers-reduced-motion` respeitado também no scroll programático;
- `forced-colors` contemplado;
- estado não depende apenas de cor;
- mobile responsivo.

A implementação é orientada a alta acessibilidade, mas **não declarar conformidade WCAG AAA sem auditoria manual e automatizada em browser real**.

## Produção

Não fazer merge/deploy por inferência.

Antes de produção:

1. obter lint/build verde;
2. revisar o conteúdo em amostra;
3. criar revisão Cloud Run sem tráfego;
4. smoke autenticado;
5. verificar alunos/cursos atuais;
6. promover somente após aprovação explícita do proprietário.

## CI

`Validate Web` só dispara automaticamente em `push` para `feat/mascote-raposa-visual-refresh`. Para esta branch, usar pull request ou `workflow_dispatch` antes de declarar CI aprovado.

## Próximas decisões

1. Quanto do material-fonte deve virar aula detalhada, em vez de resumo didático?
2. O progresso PT-BR deve sincronizar entre dispositivos via backend?
3. As checagens rápidas devem contar para desempenho ou ser apenas formativas?
4. A trilha terá questões reais de concursos por tópico?
5. Haverá revisão espaçada/adaptativa integrada ao Intensivão?

## Regra de continuidade

Continuar na mesma `feat/aula-ptbr-ava-aaa`. Atualizar este handoff e o status a cada lote significativo. Não criar outra branch por conveniência enquanto esta frente estiver ativa.
