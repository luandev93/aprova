# APROVA — Home pública, mascote e avatares

Branch: `feat/mascote-raposa-visual-refresh`

## Objetivo

Evoluir o visual do APROVA sem alterar o fluxo de estudo já em produção. A raposa deve aumentar identidade, clareza e recompensa, mas nunca competir com aula, questão, alternativa ou navegação.

## Estratégia de rota segura

- usuário autenticado em `/`: continua vendo o Dashboard;
- visitante não autenticado em `/`: vê a home pública;
- `/login`: permanece acessível e continua retornando o aluno autenticado para `/`;
- nenhuma mudança de rota interna do aluno é necessária.

## Home pública

A primeira versão comunica marca APROVA, anúncio da futura preparação PMPE, números objetivos do Edital 001/2026, trilhas futuras marcadas como **em preparação**, proposta do produto e acesso direto ao login.

Claims ainda proibidos enquanto não existirem no produto:

- plano de TAF incluso;
- correção individual de redação;
- preparação psicológica completa;
- preparação para todas as fases;
- promessa de aprovação ou contratação.

## Dashboard autenticado

### Controle de som

O banner principal da página inicial passa a ter um controle compacto:

- `Sons ativados`;
- `Sons desativados`.

A preferência é persistente em `localStorage`, não bloqueia nenhuma função e será consultada pelos futuros efeitos de acerto, erro e conclusão de aula.

Arquivos:

- `apps/web/src/lib/sound-preference.ts`;
- `apps/web/src/components/sound-preference-toggle.tsx`.

### Ícones lineares por profissão

Os cards de **Módulos disponíveis** deixam de repetir o livro genérico quando o cargo é reconhecido e passam a exibir um desenho linear específico, mantendo o mesmo bloco azul-claro e a mesma densidade visual da interface.

Ícones implementados:

- Auxiliar Administrativo → checklist e lápis;
- Médico Plantonista → estetoscópio e cruz médica;
- Farmacêutico → almofariz/pistilo e cruz médica;
- Guarda Civil Municipal → guarda uniformizado;
- Professor do Ensino Infantil → educador, crianças e blocos;
- Técnico de Enfermagem → profissional de enfermagem e símbolo médico;
- Professor I dos Anos Iniciais → professor, livro e ponteiro;
- Enfermeiro → profissional de enfermagem e estetoscópio;
- Agente de Combate às Endemias → mosquito com sinal de combate/proibição;
- ACS → casa, saúde e comunidade.

A identificação usa `slug`, nome do módulo e títulos dos cursos. Cargos ainda não mapeados continuam usando `BookIcon`, evitando ícone incorreto. Os desenhos são SVG inline com `currentColor`, portanto permanecem nítidos em tamanho pequeno e acompanham automaticamente tema claro/escuro.

Arquivo:

- `apps/web/src/components/profession-icon.tsx`.

### Progressão gamificada

A lógica interna continua usando **5 faixas iguais**, uma a cada **20%** do progresso ponderado do módulo. Esses números são regra técnica e **não devem aparecer no card de progressão para o aluno**.

Faixas internas:

| Faixa técnica | Patente exibida |
| --- | --- |
| 0%–19,999...% | Explorador |
| 20%–39,999...% | Aprendiz |
| 40%–59,999...% | Estrategista |
| 60%–79,999...% | Especialista |
| 80%–100% | Elite |

### Regra de UX

O aluno vê uma experiência semelhante a progressão de jogos:

- nome da patente atual em destaque;
- raposa vinculada à patente atual;
- patentes já conquistadas em cor;
- patente atual com destaque maior;
- patentes futuras desbotadas;
- texto `Continue avançando para desbloquear ...`;
- nenhuma porcentagem, número de nível ou `p.p.` no card;
- o último estágio exibe `Elite` sem criar um sexto nível ao concluir 100%;
- em 100%, a mensagem muda para jornada concluída.

A lógica permanece exata nos bastidores. A troca de patente ocorre sobre o valor bruto real nos limites 20/40/60/80%, sem arredondamento antecipado.

`ModuleProgressBar` e `StudyLevelCard` compartilham `moduleLessonProgress`, evitando duas fórmulas de avanço.

Arquivos:

- `apps/web/src/lib/module-progress.ts`;
- `apps/web/src/components/study-level-card.tsx`;
- `apps/web/src/components/fox-level-mark.tsx`.

O antigo card `Prova` do topo foi substituído pela progressão. Data da prova e ritmo necessário continuam no bloco `Hoje` e na contagem regressiva, portanto nenhuma informação operacional foi perdida.

## Onde usar a raposa

### Home pública

Personagem maior no hero e em seções de orientação. É um ativo de marca e pode ter mais presença.

### Dashboard

Skin/busto do cargo e card de patente. Sem animação contínua.

### Página do módulo/curso

Skin profissional no cabeçalho, aproximadamente 120–180 px no desktop:

- Farmacêutico → skin farmacêutico;
- ACS → skin ACS;
- Guarda Civil Municipal → skin GCM;
- Auxiliar Administrativo → skin administrativa;
- cargos médicos → skin médica.

### Questões

Somente faces/smiles:

- correta: face feliz + `Correct`;
- incorreta: face de erro + `Wrong electricity buzz`;
- tentar novamente: face pensativa;
- conquista/perfeito: face celebrando.

Sempre rápido e não bloqueante.

### Conclusão de aula

Face celebrando ou busto pequeno + `Mission Complete Chime`.

### Login

Manter limpo. Futuramente, pequena face da raposa no desktop; reduzir ou ocultar no mobile.

### Sidebar

Não usar a raposa como decoração fixa. O espaço continua sendo o avatar escolhido pelo usuário.

## Banco privado de avatares de raposa

Implementado em `FoxAvatarPicker`.

Princípios:

- foto pessoal não é obrigatória;
- nenhum avatar remoto de Google/Gravatar/serviço externo;
- presets gerados localmente;
- SVG interno rasterizado para PNG;
- reutiliza `/api/student/avatar`;
- sem migration;
- atualização imediata da sidebar pelo evento `aprova-avatar-updated`.

Presets atuais: Clássica, Oceano, Dourada, Floresta, Aurora, Noturna, Cobalto e Menta.

## Assets finais do mascote

As imagens 3D finais aprovadas ainda precisam ser adicionadas como binários antes do release final.

Estrutura prevista:

```text
apps/web/public/mascot/
├── fox-default.webp
├── levels/
│   ├── level-1.webp
│   ├── level-2.webp
│   ├── level-3.webp
│   ├── level-4.webp
│   └── level-5.webp
├── professions/
│   ├── auxiliar-administrativo.webp
│   ├── farmaceutico.webp
│   ├── acs.webp
│   ├── guarda-civil-municipal.webp
│   ├── medico-plantonista.webp
│   └── agente-transito.webp
└── reactions/
    ├── correct.webp
    ├── wrong.webp
    ├── retry.webp
    └── celebration.webp
```

Preferir WebP/AVIF e dimensões específicas ao uso.

## Validação automatizada

Workflow: `.github/workflows/validate-web.yml`.

Ela executa:

- `npm ci`;
- `npm run lint`;
- `npm run build`.

Deve continuar rodando a cada alteração web nesta branch.

## Gate de produção

Antes de promoção:

- lint PASS;
- Next.js build PASS;
- login/logout;
- `/` autenticado continua mostrando Dashboard;
- `/` anônimo mostra landing;
- `/login` continua autenticando e retornando para `/`;
- avatares funcionam sem reload;
- controle de som persiste após recarregar;
- ícones de profissão aparecem nos módulos mapeados e o fallback permanece para cargos desconhecidos;
- progressão troca de patente exatamente nos limites internos;
- nenhum número técnico de progressão aparece no card gamificado;
- patentes futuras ficam visualmente desbotadas;
- teste mobile/PWA;
- teste dark mode;
- nenhum deploy direto: canário antes de tráfego de produção.

## Status

- [x] Branch visual isolada
- [x] Home pública inicial implementada
- [x] Login preservado
- [x] Dashboard autenticado preservado
- [x] Banco inicial de avatares de raposa
- [x] Mapa de uso do mascote por tela
- [x] Ícones lineares por profissão nos cards de módulos
- [x] Progressão interna em cinco faixas
- [x] Patentes amigáveis: Explorador → Aprendiz → Estrategista → Especialista → Elite
- [x] Números técnicos removidos da progressão visível
- [x] Raposa vetorial leve conectada à patente atual
- [x] Controle persistente de som na página inicial autenticada
- [x] Workflow automática de lint/build
- [ ] Adicionar imagens 3D finais do mascote
- [ ] Integrar skin profissional ao banner do dashboard
- [ ] Integrar skin profissional aos cabeçalhos de módulo
- [ ] Integrar smiles às respostas
- [ ] Integrar smile de conclusão de aula
- [ ] Adicionar binários de áudio
- [ ] Implementar helper central de reprodução de áudio
- [ ] Testes responsivos finais
- [ ] Canário Cloud Run
- [ ] Promoção de tráfego somente após smoke test
