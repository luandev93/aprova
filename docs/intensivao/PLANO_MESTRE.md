# APROVA Intensivão — plano mestre de execução

> Atualizado em 19/09/2026. Estado: planejamento concluído; implementação não iniciada.
> Branch: `feat/intensivao-adaptativo`. Base: `cf961c2702ba4cf40ba85758d454b32ea1b6b039`, da branch `claude/aprova-app-structure-build-sjjy5p`.
> Entrada para outro chat: [CONTINUAR_AQUI.md](CONTINUAR_AQUI.md). Progresso operacional: [status.json](status.json). Evidências: [ANALISE_REPOSITORIO.md](ANALISE_REPOSITORIO.md). Blueprint editorial consolidado: [INCORPORACAO_RELATORIO_2015_2025.md](INCORPORACAO_RELATORIO_2015_2025.md).

## 1. Objetivo e limites desta entrega

Criar dentro do APROVA um intensivão de Português e Matemática, com liberação por aluno, aprendizado em pequenas etapas, prática ativa, revisão espaçada e acompanhamento de evolução. As duas trilhas começam do zero. Português e o núcleo matemático avançam até o nível intermediário exigido com maior frequência em concursos; **Raciocínio Lógico**, dentro de Matemática, terá percurso próprio do zero ao avançado. A inspiração em Duolingo é o hábito de estudar e avançar; a identidade, os exercícios e o percurso serão próprios, voltados a adultos que se preparam para concursos.

O pedido desta sessão é analisar, criar branch e entregar um plano durável com status. Esta entrega altera somente documentação. Não representa feature implementada, conteúdo escrito, migração aplicada ou autorização de deploy. O desenvolvimento começa pela fase F1 na próxima execução.

Decisões explícitas do usuário: integrado ao APROVA; acesso mediante liberação; Português e Matemática geral do nível zero ao intermediário; Raciocínio Lógico do zero ao avançado dentro de Matemática; foco no núcleo de maior recorrência em concursos; experiência própria, bastante próxima da dinâmica progressiva do Duolingo sem reprodução visual ou funcional integral; preservar continuidade entre chats.

As escolhas abaixo são propostas técnicas de execução, registradas para revisão e implementação. Preço, venda por matéria, validade de acesso e promessa de cobertura de edital não foram definidos: não implementar cobrança nem expiração presumida.

O relatório interno de frequência 2015–2025 fornecido pelo responsável foi incorporado integralmente por roteamento: núcleo, extensão por edital, calibração de banca ou fila de validação. Suas estrelas, percentuais, tendências e volumes não são tratados como dados oficiais enquanto não houver corpus reproduzível. A cobertura temática consolidada e todos os contrastes estão documentados no blueprint editorial citado acima.

## 2. Produto e experiência

**Nome de trabalho:** Intensivão APROVA. **Proposta:** aprender uma habilidade por vez, entender os erros e praticar novamente até ganhar autonomia.

O ciclo de uma missão será: objetivo claro → explicação curta → exemplo resolvido → prática guiada → desafio sem ajuda → devolutiva → próxima revisão. Sessões planejadas para aproximadamente 5–10 minutos, sem cronômetro obrigatório ou promessa de duração real.

### Escopo de proficiência

O produto terá uma fronteira pedagógica deliberada: construir base sólida, avançar até o intermediário e treinar aplicação em questões de concurso. “Intermediário” não significará somente quantidade de aulas; cada habilidade deverá demonstrar compreensão, execução sem ajuda e retenção posterior.

- **Português:** alfabetização gramatical funcional para adultos, leitura e interpretação, ortografia, morfologia aplicada, sintaxe, concordância, regência, crase, pontuação, coesão, coerência, semântica, reescritura e gêneros textuais. A aplicação chega a DP-4; Redação Oficial é extensão condicionada ao edital.
- **Matemática:** núcleo do zero ao intermediário com números, operações, divisibilidade, potências/raízes, frações, decimais, razão, proporção, regra de três simples/composta, porcentagem, financeira essencial, álgebra, funções essenciais, PA/PG aplicadas, medidas, geometria, contagem, probabilidade, gráficos e estatística. Tópicos fiscais, bancários, militares e de engenharia permanecem no catálogo de extensões por edital.
- **Raciocínio Lógico — trilha interna de Matemática:** do zero ao avançado, incluindo atenção a condições, padrões, proposições, tabelas-verdade, equivalências, argumentos, conjuntos, diagramas, ordenação e associação, quantificadores, primeira ordem, contagem, probabilidade, problemas matriciais e desafios multirrestrição. Matriz detalhada em [`MATRIZ_RACIOCINIO_LOGICO.md`](MATRIZ_RACIOCINIO_LOGICO.md).
- **Fora do núcleo inicial:** gramática acadêmica de alta especialização, literatura/história literária, cálculo avançado, trigonometria aprofundada, matrizes, logaritmos e outros tópicos que não pertençam ao recorte majoritário definido.
- **Cobertura por edital:** o intensivão será uma base transversal robusta. Nenhum nível, isoladamente, garante aprovação em “qualquer concurso”; editais com tópicos avançados ou específicos poderão exigir extensões posteriores claramente identificadas.

O percurso começará com um diagnóstico opcional. Quem errar fundamentos inicia do começo; quem demonstrar domínio poderá avançar, mas continuará recebendo revisões. O aluno sempre poderá estudar desde a primeira unidade.

| Elemento | Primeira entrega funcional | Evolução posterior |
|---|---|---|
| Entrada | Escolher Português ou Matemática, fazer diagnóstico opcional e continuar a última missão | Recomendações mais finas conforme evidências |
| Aprendizado | Microaula, exemplo e exercício com explicação | Sequências adaptadas por habilidade |
| Exercícios | Múltipla escolha A–E e resposta numérica | Lacunas e ordenação/classificação acessíveis |
| Revisão | Erros e revisões vencidas | Intercalação por retenção e dificuldade |
| Motivação | Meta diária, pontos de prática e marcos pessoais | Conquistas e desafios semanais |
| Acompanhamento | Progresso por trilha e habilidade | Visão administrativa integrada ao monitoramento |

Não haverá bloqueio por perda de vidas, competição pública, compra de energia, cópia de mascote/interface ou chatbot corretor no MVP. A aprendizagem não deve ser interrompida por erro. Repetição produz prática, mas não deve inflar domínio ou pontos indefinidamente.

### Organização no front-end

Adicionar **Intensivão** ao AppShell, entre Matérias e Simulados, preservando os demais destinos. Exibir o item para contas liberadas enquanto o recurso estiver habilitado. Acesso direto sem permissão mostra indisponibilidade, sem entregar conteúdo. A entrada da Página Inicial será uma seção de prática guiada separada dos módulos de concurso.

| Área | Função e separação |
|---|---|
| Cursos | Preparação organizada por cargo e edital, como hoje |
| Matérias | Estudo livre das disciplinas dos cursos liberados, como hoje |
| Intensivão | Aprendizado progressivo de fundamentos e aplicação, com percurso próprio |
| Simulados | Avaliação em formato de prova, como hoje |

Rotas propostas:

- `/intensivao`: continuar de onde parou, meta do dia, Português e Matemática, revisões pendentes.
- `/intensivao/[trilha]`: mapa vertical de unidades, habilidades e missões; destaque da próxima ação.
- `/intensivao/sessoes/[sessionId]`: execução com uma atividade por vez, retomável pelo servidor.
- `/intensivao/revisao`: revisões vencidas e reforço dos erros, com filtros por matéria.
- `/intensivao/progresso`: conclusão, acerto sem ajuda, prática e retenção separados.
- `/admin/intensivao`: estado editorial/publicação e visão de adoção; acesso dos alunos permanece em `/admin/access`.

No hub, duas trilhas lado a lado no desktop e empilhadas no celular. Dentro da trilha, navegação local **Trilha / Revisão / Progresso**, preservada por URL. A sessão usa o mesmo shell e uma coluna de leitura focada, evitando menus administrativos ou gráficos competindo com o exercício.

Assinatura visual: mapa vertical de domínio com marcos nomeados — “Aprender”, “Praticar”, “Aplicar” e “Revisar” — e próximo passo claramente destacado. Preferir lista semântica de unidades a um caminho sinuoso meramente decorativo. Exibir percentual dentro das barras quando houver contraste e espaço, sempre acompanhado do nome e ícone da matéria.

Preservar tokens de `globals.css`: azul `#0b4f9c`, azul escuro `#083d79`, superfície `#ffffff`, fundo `#f5f8fc`, texto `#10233f`, verde semântico `#15803d`; o tema escuro usa os tokens existentes. Manter Geist para títulos/corpo e Geist Mono apenas onde facilitar dados. Não adicionar fontes, tema paralelo ou biblioteca de UI completa.

Reutilizar AppShell, AuthProvider, LoadingScreen, ConfirmDialog, ícones, tratamento de erros e `apiFetch`. O QuestionCarousel serve de referência para alternativas, feedback e “pular ≠ errar”; não impor novos tipos de exercício ao seu contrato antes de testar aulas e simulados. Criar renderizadores próprios em `components/intensivao/`, extraindo controles compartilhados somente quando houver necessidade real.

Estados obrigatórios: carregando, sem liberação, sem conteúdo publicado, primeira sessão, em andamento, respondendo, corrigida, pulada, concluída, sem revisões, erro recuperável, sessão expirada e conexão perdida. Manter seleção ao falhar; não avançar automaticamente após correção. Teclado e leitor de tela precisam completar todas as atividades; arrastar nunca será a única interação. Respeitar movimento reduzido e temas claro/escuro/automático.

## 3. Arquitetura proposta

Manter Next.js + Go/chi + PostgreSQL + Firebase Auth e os serviços atuais no Cloud Run. Sem microserviço, Redis, fila ou chamadas pagas de IA por resposta. O servidor é a autoridade de acesso, correção, desbloqueios, revisão e pontos.

### Acesso e separação de domínio

Reutilizar `modules` e `user_modules`: um módulo de acesso `intensivao` engloba as duas trilhas. Assim, o administrador libera o produto na tela já existente; acesso a ACS/Farmácia/outro cargo não libera o intensivão automaticamente, e liberar o intensivão não concede nenhum curso tradicional.

Propor uma classificação explícita em `modules`, por exemplo `experience_kind` com valores `PREPARATORIO` e `INTENSIVAO`, preenchendo todos os existentes com `PREPARATORIO`. Não identificar modalidades pelo texto do nome. A migration deve ser aditiva e compatível com o app anterior.

O endpoint de módulos passa a informar a modalidade e o destino; a interface separa cartões e seletores. Dashboard de concurso, Matérias, Cursos e Simulados devem continuar recebendo apenas módulos preparatórios. Preservar o formato e comportamento atuais por padrão; novos filtros são opt-in. Testar usuário com somente intensivão, somente curso e ambos. Não inserir cursos vazios apenas para satisfazer joins legados.

Cada endpoint novo valida token, usuário interno, concessão, módulo ativo e publicação. Não basta ocultar o menu. Administrador usa `adminOnly` existente (`luandev93@gmail.com`); eventual migração para roles é outro trabalho. Definir preview administrativo explicitamente, sem conceder a todos os administradores direitos de aluno por acidente. Revogação bloqueia novas leituras/escritas, preservando o histórico para uma futura nova liberação.

### Modelo de dados — nomes propostos, ainda sem SQL

| Entidade | Responsabilidade e invariantes |
|---|---|
| `intensive_tracks` | Português/Matemática; vinculadas ao módulo e a uma versão de publicação |
| `intensive_units`, `intensive_skills` | Ordem, pré-requisitos e habilidades com chaves estáveis; rejeitar ciclos |
| `intensive_missions` | Objetivo, habilidade, etapas e critérios de conclusão |
| `intensive_activities` | Tipo, enunciado, explicação, rubrica e versão; gabarito somente no servidor |
| `intensive_sessions`, `intensive_session_items` | Dono, versão, sequência/permutação persistida e estado da sessão |
| `intensive_attempts` | Resposta, uso de ajuda, resultado e chave idempotente; histórico imutável |
| `intensive_skill_progress` | Evidência recente, estágio e conclusão; derivação versionada, sem nota de aprovação presumida |
| `intensive_review_schedule` | Próxima revisão por usuário/habilidade e estágio do intervalo |
| `intensive_reward_events` | Eventos únicos de pontos/marcos; evita premiação repetida por retry |
| `intensive_user_goals` | Meta diária e fuso usados para contar dias de estudo |

Pré-requisitos ficam dentro da trilha; referência opcional a `curriculum_topics` serve para rastreabilidade, sem herdar acesso nem progresso de cursos. Tentativas do intensivão não entram em `user_question_attempts` e não alteram estatísticas de simulados. O namespace editorial terá chaves próprias, sem duplicar literalmente questões de outros cursos.

Respostas numéricas: validar no Go, aceitar vírgula decimal pt-BR, definir unidade e tolerância por atividade; preferir decimal exato/racional. Frações equivalentes precisam de regra documentada. Não usar `eval` nem igualdade ingênua de ponto flutuante. Lacunas futuras não devem remover acentos indiscriminadamente em exercícios de Português.

### API e processamento

Contratos iniciais propostos em `/api/student/intensivao`:

- `GET /tracks`, `GET /tracks/{slug}`: catálogo liberado e mapa com progresso resumido.
- `POST /sessions`: iniciar/retomar missão ou revisão com chave idempotente.
- `GET /sessions/{id}`: obter estado autoritativo; confirmar propriedade da sessão.
- `POST /sessions/{id}/answers`: responder item por ID estável, corrigir e persistir atomicamente.
- `POST /sessions/{id}/skip`: registrar pulo separado de erro; não gerar domínio/pontos.
- `POST /sessions/{id}/complete`: conclusão idempotente com validação dos itens no servidor.
- `GET /reviews`, `GET /progress`, `PUT /goals`: revisão, evolução e meta.

Respostas e conclusão usam chave de idempotência, transação e restrições únicas. Retry idêntico retorna o mesmo resultado; chave igual com conteúdo diferente gera conflito. Duas abas não podem duplicar pontos, revisão ou conclusão. Sessões fixam versão do conteúdo e ordem das alternativas, respondendo por ID de opção, não pela letra exibida. Os GETs anteriores à correção não enviam gabarito, rubrica privada ou explicação que o revele. Contratos devem especificar 401/403/404/409/422 e erros transitórios antes da implementação.

Liberar a próxima missão somente após as evidências exigidas; pular não equivale a concluir. Oferecer explicação e nova tentativa com outro exemplo quando faltarem evidências. Diagnóstico opcional poderá recomendar pular fundamentos, mas não deve fabricar domínio consolidado.

### Revisão e adaptação

Começar por regras determinísticas, versionadas e testáveis. Candidato inicial de espaçamento: 1, 3, 7, 14 e 30 dias. Esses intervalos são proposta de produto, sem alegação de ótima eficácia. Erro ou ajuda exige reforço próximo e uma nova atividade; repetição imediata após ver o gabarito não conta como retenção.

Separar quatro indicadores: conteúdo concluído; acerto independente; retenção em revisão posterior; constância. Pontos expressam prática, não probabilidade de aprovação. Inicialmente, concluir uma missão elegível conta para a meta diária; revisões contam por lote concluído. Valores de XP, critérios de domínio e limiares serão calibrados no piloto e registrados, antes de publicar.

Escolher próxima atividade por pré-requisitos, revisões vencidas, lacunas observadas e diversidade. Sem evidência suficiente, mostrar “em avaliação”, sem percentuais artificiais. Registrar motivo da recomendação para depurar decisões.

### Tempo de estudo, fuso e PWA

Já existe um único StudyTimeTracker global com heartbeat a cada 30s. Não montar um segundo no intensivão. No MVP, o total global continua como estimativa e as sessões exibem atividades/resultado; não atribuir minutos à matéria a partir desse total.

Uma evolução de duração por sessão deve ampliar o contrato existente com contexto e deduplicação, limitar sobreposição entre abas e preservar o total global. Não somar tempo de sessão e total como se fossem períodos distintos. O fuso de metas/constância será explícito, com proposta inicial `America/Recife`, sem alterar silenciosamente as datas históricas gravadas com `CURRENT_DATE`.

MVP online com recuperação: confirmação só depois do servidor; se a rede cair, manter resposta pendente na sessão da página, reconsultar estado e repetir com a mesma chave. Nenhuma promessa de funcionamento offline completo. Verificar `public/sw.js` para não devolver HTML como resposta de API nem armazenar dados de contas diferentes; cache de gabaritos é proibido.

## 4. Conteúdo pedagógico e qualidade editorial

Português existente pode fornecer objetivos, taxonomia e fundamentação após revisão. A política atual exige **0% de reúso literal de questões autorais entre cursos acessíveis pela mesma pessoa**. Atividades novas terão cenários, alternativas e explicações próprios. A amostra examinada não certifica a qualidade de todo o banco existente.

Matemática precisa de uma matriz dedicada: localizar um tópico de raciocínio matemático em conteúdo de Professor não equivale a possuir um curso completo. A primeira matriz abaixo é formação geral para concursos, sem alegar aderência integral a edital específico.

| Trilha | Sequência editorial proposta |
|---|---|
| Português — nível zero/base | Comunicação escrita essencial; leitura literal; palavras, sílabas e tonicidade aplicadas; ortografia e acentuação |
| Português — básico | Classes de palavras em contexto; estrutura da oração; verbos, pronomes e sentido das palavras |
| Português — intermediário | Interpretação e inferência; concordância; regência; crase; pontuação; coesão, coerência e gêneros textuais |
| Matemática — nível zero/base | Números, quatro operações, sinais, prioridade de operações e resolução de problemas simples |
| Matemática — básico | Divisibilidade, MMC/MDC, frações, decimais, razão, proporção e regra de três |
| Matemática — intermediário | Porcentagem, juros simples, equações básicas, medidas, geometria plana, gráficos/tabelas, estatística e probabilidade básicas |
| Raciocínio Lógico — zero ao avançado | 12 unidades e 72 missões: atenção e regras; padrões; lógica proposicional; tabelas-verdade; conjuntos; argumentos; puzzles; contagem e probabilidade; primeira ordem; inferências avançadas; matrizes; desafios integradores |

**Piloto ampliado:** Português e Matemática geral mantêm 2 unidades por trilha × 3 missões = 12 missões, com pelo menos 8 atividades por missão (mínimo 96). Raciocínio Lógico acrescenta sua Unidade 1 com 6 missões e pelo menos 12 atividades inéditas por missão (mínimo 72). Total mínimo do piloto: **18 missões e 168 atividades**, incluindo variantes suficientes para não repetir imediatamente o mesmo item na correção/revisão. Português: interpretação e acentuação. Matemática geral: operações e frações. Lógica: atenção, regras, conclusões, classificação, ordenação e suficiência de dados. Reservar itens diferentes para diagnóstico, prática e revisão; a quantidade final aumenta se os testes pedagógicos exigirem.

**Expansão:** concluir a matriz por unidades aprovadas; medir cobertura de objetivos, não perseguir quantidade vazia. Não anunciar “completo” enquanto houver objetivos sem ensino, prática e revisão.

Cada atividade registra habilidade, pré-requisito, dificuldade, tipo, enunciado, resposta/rubrica, explicação do raciocínio, erro-alvo, dica, proveniência e revisão. Estados editoriais: rascunho → em revisão → validado → publicado; bloqueado sai de novas sessões. Alterações em publicação geram versão, sem apagar tentativas históricas. Conteúdo importado nasce não publicado.

Criar `content/intensivao/` com schema próprio e `cmd/intensivao-import`, com validação estrita, dry-run e importação transacional idempotente por chave/versão. Não alargar silenciosamente o schema v3, que hoje exige cinco alternativas. Questões A–E mantêm a política de balanceamento existente; atividades numéricas não usam distribuição por letra. Ordenação aleatória deve evitar pistas, preservar referências como “alternativas acima” e não impor alternância previsível.

Auditoria: exatidão de todas as soluções, ambiguidade, dificuldade, explicação, adequação ao público, duplicação dentro/fora da trilha e consistência de unidades numéricas. Toda afirmação de frequência por banca exige corpus, denominador, classificação reproduzível e URL oficial; até lá, é hipótese editorial e não aparece ao aluno. Fonte de calibração não transforma autoria nova em questão oficial. A indicação “validada” exige revisão registrada; scripts estruturais não substituem revisão pedagógica.

## 5. Execução por fases e critérios de aceite

| Fase | Entrega concreta | Dependência | Aceite | Estado |
|---|---|---|---|---|
| F0 | Inventário, branch e documentos de continuidade | — | Branch remota e plano/status versionados | CONCLUÍDA |
| F1 | Contratos de domínio/API/acesso, matriz curricular e mapa de UI | F0 | Fluxos, estados, modalidade e critérios pedagógicos especificados; conflitos com branch admin revisados | PENDENTE |
| F2 | Migration aditiva, acesso por módulo e domínio básico | F1 | Permissão real no servidor; cursos tradicionais intactos; integração SQL executada | PENDENTE |
| F3 | Schema/importador próprio e piloto de 12 missões | F1–F2 | ≥96 atividades revisadas; dry-run, deduplicação e versionamento aprovados | PENDENTE |
| F4 | Hub, trilhas e sessão com escolha/numérico e retomada | F2–F3 | Fluxo completo nas duas matérias, mobile/teclado, retry sem duplicar | PENDENTE |
| F5 | Revisão espaçada, progresso, metas e pontos | F4 | Regras determinísticas; datas corretas; pontos e domínio separados | PENDENTE |
| F6 | Administração, adoção e expansão curricular | F5 | Liberação/revogação verificada; métricas fiéis; novas unidades revisadas | PENDENTE |
| F7 | Regressão, piloto fechado e pacote de release | F4–F6 | Testes reais, plano de rollback e comando Cloud Shell revisado | PENDENTE |
| F8 | Publicação autorizada e observação | F7 + autorização | Migração/importação controladas, smoke tests, liberação gradual | NÃO AUTORIZADA |

F2–F4 formam a primeira fatia funcional. Fechar esse ciclo nas duas matérias antes de expandir quantidade de unidades ou adicionar novos tipos de exercícios. Os checkpoints não são percentuais de código: F0 concluída significa planejamento pronto, não produto pronto.

Arquivos previstos: `apps/api/internal/intensivao/` para regras puras; adaptadores HTTP no padrão de `internal/httpserver/`; migrations em `db/migrations/`; `apps/web/src/app/intensivao/`; `apps/web/src/components/intensivao/`; `apps/web/src/lib/intensivao-api.ts`; `content/intensivao/`; documentação neste diretório. Confirmar estrutura no início de F1. A maior migration encontrada é 000021; **recalcular o próximo número ao implementar**, pois há outros trabalhos em andamento.

## 6. Verificação e proteção contra regressões

Antes de código novo: registrar baseline real do checkout completo, aplicar migrations em PostgreSQL de teste e executar testes sem esconder skips. O helper atual pula integração sem banco; `go test` verde com testes ignorados não prova SQL correto.

Gates de implementação:

1. Backend: `go test ./...`, `go vet ./...` e testes SQL com banco isolado. Conferir acesso cruzado, revogação, conteúdo não publicado, sessão de terceiro e feature desabilitada.
2. Integridade: concorrência de abas, retries, resposta duplicada, conclusão repetida, troca de versão, opção de outro item e permutação estável.
3. Conteúdo: referências válidas, grafo sem ciclos, gabaritos numéricos, unidades/tolerâncias, duplicação e ausência de vazamento de respostas.
4. Front-end: `npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm run build`; criar testes relevantes para sessão e permissão. Ler as instruções Next locais de `apps/web/AGENTS.md` antes de escrever código.
5. Navegador: celular estreito e desktop; claro/escuro; teclado; movimento reduzido; resposta correta/errada/pulada; sair/retomar; rede interrompida; sessão expirada; acesso revogado.
6. Regressão obrigatória: login, módulos, Cursos, Matérias, Simulados, publicação de curso e concessão em `/admin/access`; cenários curso apenas/intensivão apenas/ambos.
7. Performance: carregar o mapa resumido e apenas a sessão necessária, paginação administrativa, índices de usuário/status/data, payload sem banco inteiro e limite de requisições por ação. Definir orçamento mensurável sobre baseline antes de otimizar.

Critério de pronto por tarefa: implementação + testes aplicáveis executados + evidência registrada + commit publicado na branch + atualização de status. Não marcar testes não executados como aprovados.

## 7. Integração, publicação e papel do responsável

A branch `feat/admin-student-monitoring` estava um commit à frente da base, sem divergência. Não foi mesclada nesta entrega. Antes de alterar router, admin, CSS, métricas ou DESIGN.md, comparar a situação atual das duas branches e integrar deliberadamente. O DESIGN.md existente nessa branch é referência de identidade; não criar uma cópia concorrente sem reconciliar.

Feature flag proposta `INTENSIVAO_ENABLED`, desligada por padrão e imposta na API; o frontend consulta capacidade, sem depender exclusivamente de variável pública compilada. Confirmar esquema antes de implementar. Publicação de conteúdo é independente da concessão de acesso. Publicar gradualmente para contas de teste liberadas.

Até F7, o agente prepara código, conteúdo, testes, documentação e roteiro reproduzível. A parte do usuário será avaliação do piloto e execução no Google Cloud Shell quando necessário para o ambiente privado, após autorização de release. O roteiro futuro deverá fixar SHA, conferir branch/estado do banco, realizar backup, aplicar migrations aditivas, importar versão como rascunho, executar release e smoke tests, e só então ativar/publicar/liberar.

Rollback: desligar flag primeiro; reverter revisão da aplicação se necessário, mantendo tabelas aditivas e histórico. Nunca usar downgrade destrutivo para rollback rotineiro nem `content-import --replace` sobre cursos existentes. Não criar builds ou imagens repetidamente sem necessidade. Nenhuma infraestrutura nova está prevista.

## 8. Decisões em aberto e riscos

| Tema | Encaminhamento |
|---|---|
| Liberação única ou venda por matéria | Proposta única para as duas trilhas; validar antes de qualquer cobrança ou expansão comercial |
| Quantidade total e profundidade | Matriz acima é inicial; completar F1 e expandir por qualidade, sem promessa numérica arbitrária |
| Critérios de domínio/XP | Especificar em F1 e calibrar no piloto; não tratar prática como retenção |
| Estado real de produção | Não consultado nesta sessão; conferir no release |
| Docs antigas | README/handoffs têm trechos históricos; código no SHA é a evidência técnica, não prova de deploy |
| Concorrência com monitoramento | Recomparar branches e preservar trabalho existente |
| Tempo global | Não fornece duração por disciplina; manter estimativa identificada e evitar contagem dupla |
| Conteúdo de Matemática | Autoria dedicada é parte essencial do trabalho, não tarefa automática de reaproveitamento |

## 9. Protocolo permanente de continuidade

Após cada bloco de trabalho, atualizar `status.json` com tarefas concluídas, evidências, arquivos, bloqueios e próxima ação; atualizar este plano somente quando escopo ou decisões mudarem. Registrar SHA de implementação assim que existir, mantendo o status no commit seguinte se necessário, sem autorreferência impossível.

Antes de encerrar um chat: garantir push, apontar o último checkpoint e deixar uma única próxima tarefa verificável. Em outro chat, o repositório é a fonte de verdade. Não depender da memória da conversa e não reiniciar F0 apenas porque mudou de sessão.
