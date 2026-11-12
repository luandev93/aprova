---
version: alpha
name: APROVA
description: Preparação para concursos com estudo orientado, prática e progresso.
colors:
  primary: "#0b4f9c"
  primary-strong: "#083d79"
  primary-soft: "#eaf3ff"
  background: "#f5f8fc"
  foreground: "#10233f"
  surface: "#ffffff"
  muted: "#607089"
  line: "#dbe4ef"
  success: "#15803d"
  warning: "#b45309"
  danger: "#b42318"
typography:
  sans:
    fontFamily: "Geist, Arial, sans-serif"
  mono:
    fontFamily: "Geist Mono, monospace"
rounded:
  control: "10px"
  panel: "16px"
  hero: "20px"
spacing:
  page-max: "1400px"
  panel: "16px"
  grid-gap: "14px"
components:
  button:
    height: "44px"
  panel:
    rounded: "{rounded.panel}"
---

# APROVA — identidade e interface

## Homepage pública — revisão de 10/11/2026

Preservar a composição PMPE de `feat/aula-ptbr-ava-aaa`: banner e raposa, quatro informações do edital, cards de Soldado e Oficial Médico, trilhas, EBSERH/HU Brasil, plataforma, demonstração, catálogo, detalhes dos cargos, atendimento e rodapé. Manter lockup, Geist, azul, imagens e breakpoints existentes. Atualizar apenas informações verificadas e condições comerciais; não substituir essa composição por uma homepage genérica. Oficial Médico abre o preparatório PMPE e só anuncia disponibilidade após oferta válida da API. Harrison continua inativo até aprovação editorial e direitos de distribuição. O encerramento comercial de Exu não altera o acesso e o histórico dos alunos.

Os selects existentes usam o controle nativo do sistema operacional; a geometria do popup pertence ao navegador. A decisão está registrada em `apps/web/premium-ui.json`.

## Overview

O painel deve funcionar como uma mesa de estudo: o aluno encontra o próximo conteúdo, lê seu avanço e volta à prática sem procurar controles. Público brasileiro de concursos, com uso recorrente no celular e desktop. Idioma pt-BR.

Registro híbrido: home pública, ajuda e demonstração apresentam a plataforma; áreas autenticadas priorizam operação e densidade. A assinatura visual é a raposa azul, reservada à identidade, ao avatar e à progressão. Questões usam feedback direto, sem animação que atrase respostas.

Não transformar dados de estudo em números promocionais, nem usar a estética de landing em formulários administrativos. Preservar o monograma oficial e ícones lineares existentes.

Fonte canônica dos tokens: `apps/web/src/app/globals.css`. Este documento espelha os valores aceitos; não gera CSS. Mapeamento: `:root` e `[data-theme]` → variáveis semânticas → componentes compartilhados; `@theme inline` fornece os adaptadores Tailwind. Geist/Geist Mono são carregadas em `apps/web/src/app/layout.tsx`.

## Colors

Azul indica ação e seleção; superfícies claras e bordas delimitam conteúdos. Verde, âmbar e vermelho mantêm sentido semântico e sempre recebem texto. No tema escuro, o CSS remapeia fundo, superfície, texto, linhas e azul preservando a hierarquia. As páginas públicas mantêm sua apresentação clara, mesmo quando a conta prefere tema escuro; isso é intencional e documentado.

A home pública segue a referência enviada pelo usuário em 2026-10-06: azul #0055ed, texto #081c55, fundo fotográfico claro e lockup público de três faixas em degradê azul com subtítulo. O CSS da home vive em public-home.css. Ajuda e demonstração preservam azul #145fb4 e texto #112643 em seus shells. Novos blocos da demonstração seguem a mesma superfície clara e usam contraste de texto explícito.

## Typography

Geist para leitura e controles; Geist Mono para dados quando pertinente. Títulos principais 26–34px no produto; texto de instrução 13–14px, com altura de linha suficiente. Números tabulares nas estatísticas. Quebrar nomes longos sem esconder a informação essencial. Não substituir o conjunto tipográfico numa alteração de página.

## Layout

Área autenticada com máximo de 1400px, sidebar existente, quatro estatísticas em desktop e duas em telas menores. Breakpoints existentes: 1000px para densidade, 650px para menu móvel. Navegação pública tem disclosure móvel até 900px. A home do aluno prioriza próximo passo, módulo selecionado e progresso antes do catálogo completo.

Carregamento, falha e ausência de conteúdo devem ter regiões próprias; não anunciar zero enquanto uma requisição está em andamento. Controles de ação com mínimo de 44px. Tabelas administrativas podem rolar horizontalmente em contêiner identificado.

## Elevation & Depth

Bordas e superfícies organizam o conteúdo; sombra existente de painel: `--shadow`. Não criar múltiplas camadas de cartões vazios. Elevação maior somente em menus e sobreposições.

## Shapes

Controles de 10px, painéis de 16px e hero de 20px; páginas públicas preservam raios maiores já implementados. Ícones lineares no componente `icons.tsx`, normalmente entre 18 e 24px.

## Components

`AppShell` é o dono da navegação autenticada. `PublicNavigation` é o dono do menu público desktop/móvel. `PageHeading` mantém título, descrição e ajuda contextual. `ResourceState` distingue consulta, erro com nova tentativa e ausência de acesso. `useResource` isola consultas por conta/módulo.

Botões têm foco visível, estado ocupado textual e dimensões estáveis. Feedback crítico permanece junto ao formulário; sucesso é anunciado em região de status. Exclusão usa `ConfirmDialog`, com Cancelar antes da ação destrutiva.

A demonstração usa dados ilustrativos explícitos e não simula compras ou autorização. A ajuda explica os controles presentes e mantém um índice; imagens reais continuam no backlog.

Animações existentes respeitam `prefers-reduced-motion`. Scrollbars são globais, visíveis e estáveis, com fallback para cores forçadas. Estado e progresso nunca dependem só da cor.

## Do's and Don'ts

- Manter o módulo visível ao lado do progresso.
- Preferir verbos que descrevem a ação real.
- Não usar respostas de outra conta/módulo em estados de transição.
- Não mostrar promessas comerciais ou pagamentos concluídos sem confirmação do backend.
- Não declarar uma tela profissionalmente validada apenas por leitura de código.

Referências recebidas de raposa são a fonte da geometria, sem redesenho. FoxArtwork mantém os PNG originais e altera apenas a cor de apresentação via filtro SVG; detalhes em docs/brand-reference-assets.md. PublicBrand usa degradês com IDs únicos por instância.

O anúncio EBSERH/HU Brasil usa o mesmo PublicContestCard da PMPE: banner fotográfico azul, título branco, recorte à esquerda e seta circular. O asset médico é ilustrativo e não representa vínculo com a instituição. A prévia separa planejamento, fonte jornalística e publicação oficial; contato via WhatsApp não simula inscrição ou compra. Favicon e atalhos reutilizam a geometria do PublicBrand em public/brand/aprova-mark.svg.

A navegação Harrison 22E reutiliza AppShell e side-link: label acessível em modo recolhido, estado aria-current e mesmo drawer móvel. A identidade administrativa é centralizada em lib/admin-email.ts e configurável apenas para homologação; a API decide acesso.

No leitor Harrison 22E, três composições conhecidas usam janelas SVG presas ao
SHA-256 da fonte para mostrar somente a figura identificada. Preservar nome
acessível e proporção; nunca usar geração de imagem para preencher conteúdo
clínico ausente. Os originais privados permanecem inalterados.
