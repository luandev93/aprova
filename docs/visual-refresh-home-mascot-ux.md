# APROVA — Home pública, mascote e avatares

Branch: `feat/mascote-raposa-visual-refresh`

## Objetivo

Evoluir o visual do APROVA sem alterar o fluxo de estudo já em produção. A raposa deve aumentar identidade, clareza e recompensa, mas nunca ocupar espaço cognitivo que compete com aula, questão, alternativa ou navegação.

## Estratégia de rota segura

A rota `/` passa a ter comportamento condicional:

- usuário autenticado: continua vendo o `Dashboard` atual, sem mudança de URL e sem quebra dos links internos;
- visitante não autenticado: vê a nova home pública de marketing;
- `/login`: continua existindo e acessível por CTA **Entrar / Já sou aluno** na home pública;
- o login bem-sucedido continua fazendo `router.replace("/")`, portanto retorna diretamente ao dashboard autenticado.

Essa estratégia evita migrar a Página Inicial do aluno para uma nova rota e reduz o risco de regressão em produção.

## Home pública — primeira versão

A home pública deve comunicar:

1. marca APROVA;
2. anúncio da futura preparação PMPE;
3. números objetivos do Edital 001/2026;
4. trilhas futuras claramente identificadas como **em preparação**;
5. proposta do produto: menos tempo procurando material, mais tempo estudando;
6. CTA de interesse e acesso direto ao login.

### Copy publicada nesta branch

- `1.320 vagas`;
- soldo de até `R$ 12.937,33`;
- prova em `21/02/2027`;
- inscrições `05/10–05/11`;
- trilhas previstas: Soldado QPMG e Oficial Médico — Clínica Geral;
- banca Instituto AOCP.

### Claims que NÃO devem entrar enquanto não existirem no produto

- “plano de TAF incluso”;
- “correção individual de redação”;
- “preparação psicológica completa”;
- “preparamos para todas as fases”;
- qualquer promessa de aprovação, colocação ou contratação.

O material de marketing recebido pode ser usado como fonte de ideias, mas não deve prometer funcionalidades inexistentes.

## Onde usar a raposa

### 1. Home pública — prioridade alta

**Formato:** personagem maior / identidade principal.

Uso recomendado:

- hero da landing page;
- chamada para futura turma;
- seções de orientação do produto.

A raposa pode ter presença forte porque nesta tela ela funciona como ativo de marca e não disputa atenção com uma questão.

### 2. Dashboard autenticado — prioridade alta

**Formato:** busto ou skin do cargo, pequeno/médio.

Posição recomendada: lado direito do banner `Escolha o que estudar`.

Comportamento futuro:

- skin vinculada ao módulo selecionado;
- mensagem curta e contextual;
- sem animação contínua;
- nunca reduzir a área útil de progresso e módulos.

### 3. Página do módulo/curso — prioridade alta

A tela atual possui muito espaço livre. Usar uma skin da profissão no cabeçalho é uma boa oportunidade de reforçar contexto sem poluir o restante da página.

Exemplos:

- Farmacêutico → skin farmacêutico;
- ACS → skin ACS;
- Guarda Civil Municipal → skin GCM;
- Auxiliar Administrativo → skin administrativa;
- cargos médicos → skin médica.

**Tamanho sugerido desktop:** 120–180 px de altura no cabeçalho.

### 4. Questões — prioridade máxima, porém discreta

Usar apenas os **smiles de face** criados para feedback:

- correta: face feliz + som `Correct`;
- incorreta: face de erro + `Wrong electricity buzz`;
- tentar novamente: face pensativa;
- conquista/perfeito: face celebrando.

Regras já estabelecidas no documento de áudio:

- feedback rápido;
- não bloqueante;
- usuário pode avançar imediatamente;
- nada de mascote de corpo inteiro sobre a questão;
- animação encerra se o usuário navegar;
- respeitar `prefers-reduced-motion`.

### 5. Conclusão de aula — prioridade alta

Face celebrando ou busto pequeno + `Mission Complete Chime`.

É um marco mais raro; pode ter presença visual maior que o feedback de uma questão comum.

### 6. Login — prioridade média

A tela atual já é limpa e funcional. Não usar personagem grande dentro do card.

Quando os assets finais estiverem no repositório, opção recomendada:

- pequena face da raposa “espiando” o card no desktop;
- ocultar ou reduzir em telas pequenas;
- nenhuma animação contínua.

### 7. Sidebar — não usar como decoração recorrente

A sidebar deve continuar funcional. O espaço de avatar pertence ao usuário.

A raposa entra ali somente quando o próprio usuário escolhe um avatar de raposa no perfil.

## Banco privado de avatares de raposa

Implementado em `FoxAvatarPicker`.

### Princípios

- nenhuma foto pessoal é obrigatória;
- nenhum avatar é carregado de Google, Gravatar ou serviço externo;
- presets são gerados localmente no navegador;
- ao escolher, o SVG interno é rasterizado para PNG;
- o PNG usa o endpoint já existente `/api/student/avatar`;
- não exige migration nem alteração no backend;
- o mesmo avatar aparece no perfil e sidebar;
- a sidebar é atualizada imediatamente por evento local `aprova-avatar-updated`.

### Presets iniciais

- Clássica;
- Oceano;
- Dourada;
- Floresta;
- Aurora;
- Noturna;
- Cobalto;
- Menta.

O upload de foto pessoal continua disponível como alternativa.

## Assets finais do mascote

As imagens 3D finais aprovadas nesta conversa ainda precisam ser adicionadas ao repositório como assets binários antes do release visual final. Até isso acontecer, a home usa uma ilustração vetorial leve de fallback, sem dependência externa.

Estrutura recomendada quando os binários forem adicionados:

```text
apps/web/public/mascot/
├── fox-default.webp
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

Preferir WebP/AVIF, dimensões adequadas ao uso e versões pequenas para reações. Evitar carregar assets de corpo inteiro em telas onde apenas a face será exibida.

## Gate de produção

Antes de promoção:

- build Next.js PASS;
- lint PASS;
- teste de login/logout;
- `/` autenticado continua mostrando Dashboard;
- `/` anônimo mostra landing;
- `/login` continua autenticando e retornando para `/`;
- troca entre upload de foto e avatar de raposa;
- avatar atualizado sem reload;
- teste mobile/PWA;
- teste dark mode na área autenticada;
- nenhum asset remoto de perfil;
- nenhum deploy direto: validar em canário antes de promover tráfego.

## Status

- [x] Branch visual isolada
- [x] Sons e política de feedback documentados
- [x] Home pública inicial implementada
- [x] Login preservado em `/login`
- [x] Dashboard autenticado preservado em `/`
- [x] Banco inicial de avatares de raposa implementado
- [x] Avatar de raposa reutiliza endpoint atual, sem migration
- [x] Atualização imediata do avatar da sidebar
- [x] Mapa de uso do mascote por tela definido
- [ ] Adicionar imagens 3D finais do mascote ao repositório
- [ ] Integrar skin profissional ao banner do dashboard
- [ ] Integrar skin profissional aos cabeçalhos de módulo
- [ ] Integrar smiles às respostas
- [ ] Integrar smile de conclusão de aula
- [ ] Adicionar binários de áudio
- [ ] Executar lint/build
- [ ] Testes responsivos
- [ ] Canário Cloud Run
- [ ] Promoção de tráfego somente após smoke test
