# APROVA — Home pública, mascote e UX

Branch: `feat/mascote-raposa-visual-refresh`

## Objetivo

Evoluir o visual do APROVA sem alterar o fluxo de estudo já em produção. A raposa reforça identidade e progressão, mas não deve competir com aula, questão, alternativa ou navegação.

## Rotas preservadas

- usuário autenticado em `/`: Dashboard;
- visitante não autenticado em `/`: home pública;
- `/login`: login preservado;
- nenhuma rota interna do aluno foi removida.

## Home pública PMPE

A landing pública agora usa somente ações funcionais.

### Cabeçalho

- logo oficial do componente `Logo`, sem redesenho do monograma;
- `PMPE` → âncora funcional para a área das trilhas;
- `Cargos` → âncora funcional para detalhes por cargo;
- `A plataforma` → âncora funcional para diferenciais;
- `Entrar` → `/login`.

### Hero

- anúncio PMPE 001/2026;
- 1.320 vagas;
- soldo de até R$ 12.937,33;
- prova em 21/02/2027;
- inscrições 05/10 a 05/11;
- raposa linear reutilizando `FoxRunningMark`;
- fundo abstrato/desbotado para não competir com conteúdo;
- nenhum menu decorativo sem destino.

CTAs:

- `Quero ser avisado` → WhatsApp configurado no projeto;
- `Já sou aluno` → `/login`;
- `Página oficial do concurso` → Instituto AOCP.

Página oficial utilizada:

`https://www.institutoaocp.org.br/concursos/714`

### Cards dos cargos

Os cards `Soldado QPMG` e `Oficial Médico · Clínica Geral` agora são links reais para suas áreas de detalhe na própria landing.

Cada detalhe mostra:

- resumo do cargo;
- informações essenciais da preparação;
- raposa linear discreta;
- símbolo profissional/carreira;
- `Inscrição oficial / AOCP`;
- `Ver edital oficial`;
- aviso explícito de que o APROVA não realiza inscrições e que a banca prevalece em caso de divergência.

Enquanto o Instituto AOCP centralizar edital, publicações e formulário na mesma página do concurso, ambos os acessos oficiais apontam para o hub oficial do certame.

Arquivo principal: `apps/web/src/components/public-home.tsx`.

## Login

- fluxo funcional preservado;
- marca-d'água linear azul;
- suporte por `mailto:contato@oaprovado.com.br`;
- ícone oficial de suporte apenas ao lado do e-mail;
- sem dependência externa para o ícone.

## Dashboard autenticado

- hero com raposa linear discreta;
- cards de módulos com símbolos profissionais;
- catálogo canônico restrito aos cursos reais publicados;
- `Agente de Trânsito` removido desta frente;
- controle persistente de sons.

Profissões/cargos canônicos atuais:

- Auxiliar Administrativo;
- Médico Plantonista;
- Farmacêutico;
- Guarda Civil Municipal;
- Professor do Ensino Infantil;
- Técnico de Enfermagem;
- Professor I dos Anos Iniciais;
- Enfermeiro;
- Agente de Combate às Endemias;
- ACS.

## Progressão gamificada

Cinco patentes internas, em faixas de 20%, sem mostrar os percentuais técnicos ao usuário:

1. Iniciante — raposa simples, sem veste;
2. Aprendiz — lenço azul;
3. Operacional — colete/mochila;
4. Especialista — óculos + tablet;
5. Mestre — traje azul solene + medalha.

Patentes exibidas:

`Iniciante → Aprendiz → Operacional → Especialista → Mestre`

O card mostra apenas a patente, evolução visual e próxima conquista.

## Feedback de questões

Smiles de raposa foram removidos das interações repetitivas.

Padrão atual:

- correta → check clássico verde;
- incorreta → X clássico vermelho;
- adiada/pulada → marca neutra;
- conclusão de aula → selo/medalha;
- microanimações curtas e não bloqueantes.

A raposa fica reservada para identidade, avatar e progressão.

## Áudio

Sons aprovados:

- correta: `Correct` — DRAGON-STUDIO / Pixabay;
- incorreta: `Wrong electricity buzz` — Mixkit;
- conclusão de aula: `Mission Complete Chime` — SoundShelfStudio / Pixabay.

A preferência de som é persistente e o áudio nunca pode bloquear navegação.

Binários ainda pendentes:

```text
apps/web/public/audio/feedback/correct.mp3
apps/web/public/audio/feedback/wrong.mp3
apps/web/public/audio/feedback/lesson-complete.mp3
```

## Avatares

`FoxAvatarPicker` mantém presets locais, foto pessoal opcional e nenhuma dependência de Gravatar/Google.

## Assets 3D finais

Estrutura alvo:

```text
apps/web/public/mascot/
├── support/
│   └── support-fox-official-192.png
├── levels/
│   ├── level-1.webp
│   ├── level-2.webp
│   ├── level-3.webp
│   ├── level-4.webp
│   └── level-5.webp
└── professions/
    ├── auxiliar-administrativo.webp
    ├── medico-plantonista.webp
    ├── farmaceutico.webp
    ├── guarda-civil-municipal.webp
    ├── professor-ensino-infantil.webp
    ├── tecnico-enfermagem.webp
    ├── professor-anos-iniciais.webp
    ├── enfermeiro.webp
    ├── agente-endemias.webp
    └── acs.webp
```

## Gate de produção

Antes de promover tráfego:

- lint PASS;
- Next.js build PASS;
- login/logout e recuperação de senha;
- `/` anônimo mostra landing;
- `/` autenticado mostra Dashboard;
- todos os menus e CTAs da landing têm destino funcional;
- links oficiais PMPE abrem o Instituto AOCP em nova aba;
- suporte abre `contato@oaprovado.com.br`;
- nenhum cargo inexistente recebe skin;
- responsividade desktop/mobile;
- dark mode e PWA;
- binários de áudio adicionados e testados;
- canário Cloud Run;
- smoke test antes de qualquer promoção para produção.

## Status

- [x] Branch visual isolada
- [x] Home pública separada do login
- [x] Logo oficial reutilizado na home
- [x] Menus públicos restritos a destinos funcionais
- [x] CTAs do hero funcionais
- [x] Cards Soldado/Médico funcionais
- [x] Detalhes por cargo na landing
- [x] Links oficiais Instituto AOCP adicionados
- [x] Raposa linear no hero público
- [x] Login preservado
- [x] Suporte por e-mail
- [x] Banco inicial de avatares
- [x] Catálogo de profissões retificado
- [x] Progressão em cinco patentes
- [x] Feedback clássico em questões no lugar de smiles
- [x] Controle persistente de som
- [x] Workflow de lint/build
- [ ] Versionar assets 3D finais das 5 patentes
- [ ] Versionar assets 3D finais das 10 profissões
- [ ] Adicionar os 3 binários de áudio
- [ ] Testes responsivos finais
- [ ] Canário Cloud Run
- [ ] Smoke test
- [ ] Promoção para produção
