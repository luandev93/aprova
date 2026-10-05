# APROVA — Home pública, mascote e avatares

Branch: `feat/mascote-raposa-visual-refresh`

## Objetivo

Evoluir o visual do APROVA sem alterar o fluxo de estudo já em produção. A raposa reforça identidade e recompensa, mas não pode competir com aula, questão, alternativa ou navegação.

## Estratégia de rota segura

- usuário autenticado em `/`: continua vendo o Dashboard;
- visitante não autenticado em `/`: vê a home pública;
- `/login`: permanece acessível e retorna o aluno autenticado para `/`;
- nenhuma mudança de rota interna do aluno é necessária.

## Login

O fluxo funcional permanece o mesmo. A atualização visual agora usa:

- marca-d'água de raposa em desenho linear azul no fundo;
- suporte por e-mail em `contato@oaprovado.com.br` via `mailto:`;
- ícone oficial de suporte enviado pelo projeto, exibido apenas ao lado do e-mail;
- asset local em `apps/web/public/mascot/support/support-fox-official-192.png`;
- nenhuma dependência externa para o ícone de suporte.

A área de suporte não altera autenticação, recuperação de senha ou persistência de sessão.

## Dashboard autenticado

### Identidade da raposa no hero

O banner `Escolha o que estudar` recebe uma raposa linear em movimento à direita. Não há balão de fala nem animação contínua. O desenho é SVG leve e usa branco/transparência para se integrar ao fundo azul.

### Controle de som

A página inicial possui controle compacto de som em superfície neutra:

- `Sons` quando habilitado;
- `Sons desligados` quando desabilitado;
- toggle visual;
- preferência persistida em `localStorage`;
- nenhuma função de estudo depende do estado do som.

Arquivos:

- `apps/web/src/lib/sound-preference.ts`;
- `apps/web/src/components/sound-preference-toggle.tsx`.

### Ícones lineares por profissão

Os cards de módulos usam símbolos específicos quando o cargo é reconhecido. A identificação considera `slug`, nome do módulo e títulos dos cursos.

Cobertura canônica atual, baseada nos cursos publicados mostrados no Admin:

- Auxiliar Administrativo;
- Médico Plantonista;
- Farmacêutico;
- Guarda Civil Municipal;
- Professor do Ensino Infantil (Creche e Educação Infantil);
- Técnico de Enfermagem;
- Professor I dos Anos Iniciais (1º ao 5º Ano);
- Enfermeiro;
- Agente de Combate às Endemias;
- ACS.

`Agente de Trânsito` não faz parte deste lote e não deve receber skin nem asset nesta frente.

Cargos ainda não mapeados usam `BookIcon`, evitando símbolo incorreto.

Arquivo: `apps/web/src/components/profession-icon.tsx`.

### Página do módulo

O cabeçalho do módulo reutiliza o mesmo símbolo profissional em tamanho maior e os cards dos cursos repetem a identidade do cargo. Isso ocupa o espaço visual antes vazio sem introduzir um asset pesado ou uma skin incorreta.

A skin 3D profissional continua prevista para substituir ou complementar esse marcador quando os binários finais forem versionados.

## Progressão gamificada

A regra interna permanece em cinco faixas iguais de 20%, mas esses números não aparecem no card de jornada.

| Faixa técnica | Patente exibida |
| --- | --- |
| 0%–19,999...% | Iniciante |
| 20%–39,999...% | Aprendiz |
| 40%–59,999...% | Operacional |
| 60%–79,999...% | Especialista |
| 80%–100% | Mestre |

O aluno vê:

- nome da patente atual;
- raposa vinculada ao estágio atual;
- identidade do cargo selecionado junto à raposa;
- patentes conquistadas em cor;
- patente atual destacada;
- patentes futuras desbotadas;
- mensagem amigável para desbloquear a próxima patente;
- nenhuma porcentagem, número de nível ou `p.p.` no card gamificado.

A troca de patente continua usando o valor bruto real nos limites 20/40/60/80%, sem arredondamento antecipado. `ModuleProgressBar` e `StudyLevelCard` compartilham `moduleLessonProgress`. O `StudyLevelCard` recebe a identidade do módulo selecionado e usa o catálogo canônico de profissões, evitando mostrar uma profissão diferente do curso ativo.

## Feedback nas questões

O `QuestionCarousel` já possui feedback visual não bloqueante com **somente a face da raposa**:

- acerto → smile positivo por aproximadamente 850 ms;
- erro → smile negativo mais discreto por aproximadamente 750 ms;
- questão pulada → pequena face pensativa;
- nenhuma reação bloqueia leitura, correção, próxima questão ou navegação;
- trocar de questão encerra imediatamente a reação atual.

Arquivo: `apps/web/src/components/fox-reaction.tsx`.

## Conclusão de aula

Ao marcar uma aula como concluída, a interface mostra uma celebração compacta e temporária:

- face da raposa em estado `celebration`;
- mensagem `Aula concluída!`;
- duração aproximada de 1,2 s;
- não bloqueia scroll, navegação, abertura de outra aula ou qualquer botão;
- desmarcar a aula como concluída não reproduz comemoração.

O som de conclusão só será conectado quando o binário aprovado estiver versionado.

## Áudio

Sons aprovados:

- acerto: `Correct` — DRAGON-STUDIO / Pixabay;
- erro: `Wrong electricity buzz` — Mixkit;
- conclusão de aula: `Mission Complete Chime` — SoundShelfStudio / Pixabay.

O helper central não bloqueante já foi criado em `apps/web/src/lib/audio-feedback.ts` com dois canais lógicos (`question` e `special`), volumes definidos e respeito à preferência do usuário.

Os binários ainda precisam ser adicionados antes do release sonoro:

```text
apps/web/public/audio/feedback/correct.mp3
apps/web/public/audio/feedback/wrong.mp3
apps/web/public/audio/feedback/lesson-complete.mp3
```

A ausência dos binários bloqueia o gate de release sonoro, não o restante do visual refresh.

## Banco privado de avatares de raposa

`FoxAvatarPicker` mantém:

- foto pessoal opcional;
- presets locais de raposa;
- nenhuma dependência de Gravatar/Google/serviço externo;
- SVG rasterizado localmente para PNG;
- reutilização de `/api/student/avatar`;
- sem migration;
- atualização imediata da sidebar.

Presets: Clássica, Oceano, Dourada, Floresta, Aurora, Noturna, Cobalto e Menta.

## Assets finais 3D

Estrutura prevista, restrita aos cargos atuais:

```text
apps/web/public/mascot/
├── fox-default.webp
├── support/
│   └── support-fox-official-192.png
├── levels/
│   ├── level-1.webp
│   ├── level-2.webp
│   ├── level-3.webp
│   ├── level-4.webp
│   └── level-5.webp
├── professions/
│   ├── auxiliar-administrativo.webp
│   ├── medico-plantonista.webp
│   ├── farmaceutico.webp
│   ├── guarda-civil-municipal.webp
│   ├── professor-ensino-infantil.webp
│   ├── tecnico-enfermagem.webp
│   ├── professor-anos-iniciais.webp
│   ├── enfermeiro.webp
│   ├── agente-endemias.webp
│   └── acs.webp
└── reactions/
    ├── correct.webp
    ├── wrong.webp
    ├── retry.webp
    └── celebration.webp
```

Preferir WebP/AVIF e dimensões específicas ao uso.

## Validação automatizada

Workflow: `.github/workflows/validate-web.yml`.

Executa:

- `npm ci`;
- `npm run lint`;
- `npm run build`.

## Gate de produção

Antes de promover tráfego:

- lint PASS;
- Next.js build PASS;
- login/logout e recuperação de senha;
- suporte abre `contato@oaprovado.com.br`;
- ícone oficial de suporte aparece apenas ao lado do e-mail;
- `/` autenticado continua mostrando Dashboard;
- `/` anônimo mostra landing;
- avatares funcionam sem reload;
- preferência de som persiste após recarregar;
- ícones profissionais e fallback validados;
- nenhum cargo inexistente recebe skin por engano;
- jornada mostra identidade coerente com o módulo selecionado;
- cabeçalhos de módulos validados em desktop/mobile;
- progressão muda exatamente nos limites internos;
- nenhum número técnico aparece no card gamificado;
- smiles não bloqueiam navegação;
- celebração de aula não bloqueia navegação;
- dark mode e PWA;
- binários de áudio adicionados e testados antes do canário;
- canário Cloud Run antes de qualquer promoção para produção.

## Status

- [x] Branch visual isolada
- [x] Home pública inicial
- [x] Login preservado e suporte migrado para e-mail
- [x] Marca-d'água linear de raposa no login
- [x] Ícone oficial de suporte versionado e ligado ao e-mail
- [x] Dashboard autenticado preservado
- [x] Raposa linear no hero do Dashboard
- [x] Banco inicial de avatares de raposa
- [x] Ícones lineares por profissão nos cards de módulos
- [x] Catálogo de profissões retificado conforme cursos publicados
- [x] Agente de Trânsito removido do planejamento de skins desta frente
- [x] Identidade profissional no cabeçalho de módulo
- [x] Jornada gamificada vinculada ao cargo selecionado
- [x] Progressão interna em cinco faixas
- [x] Patentes: Iniciante → Aprendiz → Operacional → Especialista → Mestre
- [x] Números técnicos removidos da progressão visível
- [x] Controle persistente de som
- [x] Smile de acerto/erro/pular integrado ao carrossel sem bloqueio
- [x] Celebração visual de conclusão de aula integrada
- [x] Helper central de áudio implementado
- [x] Workflow automática de lint/build
- [ ] Adicionar imagens 3D finais das 10 profissões atuais
- [ ] Adicionar binários de áudio
- [ ] Conectar som de conclusão de aula após binário entrar
- [ ] Testes responsivos finais
- [ ] Canário Cloud Run
- [ ] Promoção de tráfego somente após smoke test
