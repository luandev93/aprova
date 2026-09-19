# Intensivão APROVA — Progresso horizontal

> Decisão de produto registrada em 19/09/2026. Estado: especificação; componente ainda não implementado.

## Regra central

O Intensivão apresentará progresso por barras horizontais, em vez de tabelas numéricas como representação principal. Números permanecem disponíveis como texto auxiliar e para leitores de tela, mas a leitura visual prioritária será uma barra contínua e compacta.

A barra nunca misturará estados diferentes. “Redigido” não significa “validado”; “validado” não significa “publicado”; “publicado” não significa “dominado pelo aluno”.

## Progresso atual do projeto

**Currículo planejado**

████████████████████████ 100% — 216 missões estruturadas

**Autoria inicial**

█░░░░░░░░░░░░░░░░░░░░░░░ 3,7% — 8 de 216 missões redigidas

**Validação editorial**

░░░░░░░░░░░░░░░░░░░░░░░░ 0% — nenhuma missão validada

**Publicação**

░░░░░░░░░░░░░░░░░░░░░░░░ 0% — nenhuma missão publicada

As contagens são derivadas de status.json. A barra de autoria usa missões completas, não atividades soltas. Arredondamento visual não pode antecipar a conclusão de um segmento.

## Padrão visual no produto

A assinatura será uma faixa horizontal semelhante a uma linha de domínio, integrada à identidade atual do APROVA:

- trilho: superfície neutra #e5edf7 no tema claro e token equivalente no escuro;
- progresso em andamento: azul APROVA #0b4f9c;
- domínio validado: verde semântico existente #15803d;
- revisão vencida: marcador âmbar com ícone e texto, nunca apenas cor;
- altura confortável para leitura móvel, sem transformar a barra em botão;
- percentual dentro da barra apenas quando houver largura e contraste suficientes;
- em largura estreita, percentual e nome ficam abaixo, sem truncar informação essencial;
- transição curta somente quando o valor muda após confirmação do servidor;
- prefers-reduced-motion remove a animação;
- a geometria é reservada durante carregamento para evitar salto de layout.

A barra será implementada como componente compartilhado — nome proposto: ProgressRail — e não como estilos repetidos em cada tela.

## Estados do componente

- **Carregando:** trilho estável com indicador não determinístico somente quando o total ainda não é conhecido.
- **Sem início:** trilho vazio e texto “Ainda não iniciado”.
- **Em andamento:** valor confirmado, etapa atual e próxima ação.
- **Concluído:** preenchimento total, check de conclusão e texto “Concluído”.
- **Revisão pendente:** progresso preservado; marcador separado informa revisão sem apagar a conclusão.
- **Sem dados suficientes:** texto “Em avaliação”; não inventar percentual.
- **Erro:** último valor confirmado permanece visível e a atualização pode ser refeita.
- **Sem acesso:** não exibir progresso nem metadados do conteúdo protegido.

## Aplicações

### Página do Intensivão

Uma barra por trilha: Português, Matemática geral e Raciocínio Lógico dentro de Matemática. A barra representa missões concluídas sobre missões publicadas e liberadas para o aluno. Conteúdo futuro ou ainda não publicado não reduz artificialmente o percentual do estudante.

### Página da trilha

Uma barra geral da trilha e barras menores por unidade. O mapa vertical continua responsável por indicar a próxima missão; a barra resume avanço, não substitui a navegação.

### Sessão

Barra baseada em itens confirmados pelo servidor. Resposta pendente de sincronização não avança definitivamente o preenchimento.

### Progresso do aluno

Barras separadas para conclusão, acerto independente e retenção em revisão. Não criar uma única nota de domínio enquanto o critério não estiver calibrado e versionado.

### Administração editorial

Barras separadas para estruturado, redigido, revisado, validado e publicado. O administrador pode abrir o detalhe numérico, mas a visão principal permanece horizontal.

## Semântica e acessibilidade

Usar elemento semântico de progresso quando houver valor determinável, com nome, valor atual e máximo. O texto visível deve transmitir a mesma informação. Estados não determinísticos não recebem percentual falso. Cor nunca é o único sinal: rótulo, ícone e texto acompanham cada estado.

Exemplo conceitual: ProgressRail com label Português, current 18, max 72, status in_progress e detalhe 18 de 72 missões.

O componente só será codificado depois de inspecionar o checkout completo, os tokens em globals.css, componentes compartilhados, DESIGN.md ou equivalente e uma tela irmã. Esta especificação não autoriza implementação isolada nem deploy.

## Fonte de verdade e cálculo

- Projeto editorial: docs/intensivao/status.json.
- Aluno: progresso autoritativo calculado pelo servidor.
- Numerador: unidades reais do estado exibido.
- Denominador: conteúdo publicado e acessível naquela versão.
- Atualização: após resposta idempotente confirmada.
- Retentativa idêntica não duplica progresso.
- Mudança de versão não reduz silenciosamente o histórico; regras de migração serão definidas antes da publicação.

## Critérios de aceite futuros

1. mesma aparência e semântica em hub, trilha, sessão, progresso e admin;
2. tema claro/escuro e contraste WCAG 2.2 AA;
3. teclado e leitor de tela recebem rótulo, valor e estado;
4. responsividade sem corte do nome ou percentual;
5. carregamento, vazio, erro, offline e revisão pendente testados;
6. nenhum avanço otimista irreversível antes da confirmação do servidor;
7. componente compartilhado, sem duplicação de regras;
8. teste visual e de acessibilidade antes do release.
