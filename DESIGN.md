---
version: alpha
name: "APROVA"
description: "Ambiente de estudo para concursos com linguagem institucional, alta densidade útil e identidade azul."
colors:
  background: "#f5f8fc"
  foreground: "#10233f"
  surface: "#ffffff"
  muted: "#607089"
  line: "#dbe4ef"
  primary: "#0b4f9c"
  primary-strong: "#083d79"
  primary-soft: "#eaf3ff"
  success: "#15803d"
  warning: "#b45309"
  danger: "#b42318"
typography:
  sans:
    fontFamily: "Geist, Arial, sans-serif"
  mono:
    fontFamily: "Geist Mono, ui-monospace, monospace"
rounded:
  sm: "0.5rem"
  DEFAULT: "0.625rem"
  lg: "1rem"
spacing:
  page-max: "87.5rem"
  page-gutter-mobile: "0.75rem"
  page-gutter-desktop: "3rem"
components:
  button: {}
  card: {}
  table: {}
  input: {}
  progress: {}
---

# APROVA Design System

## Overview

### Creative North Star

O APROVA combina a clareza de um caderno de acompanhamento de concurso com a precisão de um painel de desempenho. A interface deve parecer focada, confiável e pronta para consulta rápida, sem assumir o visual genérico de um dashboard corporativo.

### Product context and register

- **Audience and primary job:** candidatos brasileiros a concursos estudam pelo celular; o administrador acompanha conteúdo, acesso e evolução dos alunos.
- **Target market and evidence:** Brasil, conforme conteúdo em português brasileiro, editais municipais e formatação `pt-BR` já implementada.
- **Locale and language policy:** interface e mensagens em `pt-BR`; termos técnicos internos não aparecem para o usuário.
- **Usage scene:** uso diário, prioritariamente móvel, com sessões de estudo e consultas administrativas curtas.
- **Register:** produto; identidade de marca aparece no azul, monograma e barras de progresso, enquanto tarefas administrativas permanecem densas e discretas.
- **Memorable signature:** progresso em azul e dados de estudo visualizados como ritmo contínuo, conectando preparação e constância.
- **Restraint:** tabelas, formulários, estados e ações seguem convenções familiares; movimento é reservado a feedback e transição de estado.
- **Anti-references:** não usar gradientes neon, excesso de cartões decorativos, glassmorphism pesado ou elementos que pareçam uma landing page promocional.
- **Token ownership/runtime mapping:** este arquivo documenta os tokens canônicos implementados em `apps/web/src/app/globals.css`; alterações duráveis devem atualizar ambos no mesmo commit.

## Colors

O azul `primary` identifica navegação, progresso, foco e ações principais. `surface`, `line` e `muted` mantêm a hierarquia de dados em telas densas. Verde, âmbar e vermelho são exclusivamente semânticos. O tema escuro preserva esses papéis por meio dos tokens alternativos em `globals.css`.

## Typography

Geist é a fonte de interface e Geist Mono fica restrita a dados técnicos quando necessário. Títulos usam peso 700–800; corpo e dados usam contraste de tamanho e cor antes de adicionar peso. Números de desempenho devem usar alinhamento e largura estáveis quando comparados em sequência.

## Layout

O conteúdo usa largura máxima de 1400px e gutters fluidos. Grades de quatro colunas reduzem para duas e uma conforme a largura. Tabelas são semânticas no desktop e viram cartões rotulados no celular. O documento continua sendo o proprietário do scroll; somente tabelas realmente largas recebem overflow horizontal local.

## Elevation & Depth

Superfícies usam borda fina e a sombra canônica `0 12px 32px rgba(16,35,63,.08)`. Elevação mais forte fica restrita a menus móveis e identidades de destaque. Não empilhar sombras em painéis aninhados.

## Shapes

Controles usam 8–10px, painéis 13–16px e barras de progresso são cápsulas. Ícones de contexto ficam em quadrados arredondados com fundo `primary-soft`. Formas não substituem rótulos em ações administrativas.

## Components

### Foundational visual states

Todo controle oferece hover, foco visível, estado pressionado e desabilitado. Carregamento mantém a geometria do conteúdo; erros ficam no fluxo com orientação de nova tentativa; vazios explicam o próximo passo. `prefers-reduced-motion` reduz animações globalmente.

### Buttons and actions

`.btn-primary` representa a ação principal e `.btn-secondary` ações neutras. O rótulo permanece estável durante operações assíncronas. Ações perigosas exigem intenção visual e confirmação própria do aplicativo.

### Navigation and data display

O AppShell é o proprietário da navegação autenticada. Listas administrativas têm paginação; busca possui limpeza explícita. Gráficos sempre mantêm um resumo numérico e dados detalhados próximos.

A identidade administrativa usada na navegação, na entrada em `/admin` e na proteção da conta é centralizada em `apps/web/src/lib/admin-email.ts`. O build de homologação usa uma identidade sintética por `NEXT_PUBLIC_ADMIN_EMAIL`, correspondente a `APROVA_ADMIN_EMAIL` na API. A API continua responsável pela autorização com token Firebase; a visibilidade de controles no cliente não concede acesso.

### Forms and overlays

Campos têm rótulos associados, feedback no próprio fluxo e foco azul visível. Formulários controlados pelo produto usam `noValidate`. Diálogos usam o componente acessível do aplicativo, nunca `alert`, `confirm` ou `prompt` do navegador.

### Iconography

Ícones lineares próprios, traço 1.8, normalmente entre 14 e 20px. Ícones decorativos usam `aria-hidden`; ações ambíguas mantêm rótulo textual ou nome acessível.

### Motion

Transições duram aproximadamente 140–220ms e comunicam foco, abertura ou mudança de estado. Não animar dados continuamente nem usar movimento decorativo em tabelas.

### Content and data visualization

Voz direta, em português brasileiro, com verbos claros. Durações são exibidas em horas e minutos; datas usam `pt-BR`. Azul representa atividade/progresso, e nenhuma interpretação depende apenas da cor.

## Do's and Don'ts

- **Do:** priorizar leitura rápida, comparações honestas e rótulos claros.
- **Do:** reutilizar AppShell, painéis, botões, estados e tokens existentes.
- **Don't:** transformar cada métrica em um cartão quando uma tabela ou linha resolve melhor.
- **Don't:** esconder erros, permissões ou ausência de dados atrás de decoração.
