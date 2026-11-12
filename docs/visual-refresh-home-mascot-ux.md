# APROVA — Home pública, mascote e UX

Branch: `feat/mascote-raposa-visual-refresh`. Atualizado em 06/10/2026. Estado detalhado e próximos passos: `docs/visual-refresh-handoff.md`; pedidos: `docs/visual-refresh-tasks.md`.

## Objetivo e decisões atuais

Evoluir a interface sem perder o fluxo de estudo. Preservar a identidade azul, as referências enviadas e apenas navegação funcional. Atualizar branch e documentação a cada tarefa/alteração significativa, conforme orientação expressa do proprietário.

- `/` anônimo: home pública; `/` autenticado: Dashboard. `/login` e rotas de estudo preservadas.
- Home baseada na referência fotográfica enviada em 06/10; cabeçalho com PublicBrand e Entrar, hero PMPE, estatísticas do edital, trilhas, benefícios, demonstração, catálogo, prévia HU Brasil, detalhes e atendimento.
- PublicBrand: A de três faixas em degradê azul, reproduzindo o esboço enviado. Não substituir pela reconstrução anterior. Algumas partes autenticadas ainda usam a marca antiga.
- FoxArtwork: primeira raposa original correndo na home/demo e FoxRunningMark compartilhado; terceira pose em pé na ajuda. PNG originais preservados; filtro SVG apenas para apresentação de cor. Referência Shutterstock com watermark não foi incorporada.
- Páginas públicas permanecem claras com cores de texto explícitas, independentemente do tema da conta.

## Home PMPE e HU Brasil

Trilhas PMPE: Soldado QPMG e Oficial Médico, em desenvolvimento, com links aos detalhes da própria home. Portal oficial ligado: https://www.institutoaocp.org.br/concursos/714. Datas/vagas/requisitos exibidos devem continuar sendo confrontados com publicações oficiais quando houver atualização; a plataforma não realiza inscrições.

HU Brasil: prévia de novo concurso em planejamento; cargos/vagas/datas a confirmar. Card → `/concursos/hu-brasil` → fontes, demonstração e WhatsApp de interesse. Não simula venda do módulo ainda indisponível nem cadastro automático para notificações.

`PublicContestCard` é o componente comum: fotografia com tratamento azul, texto branco, raio e seta circular. O card HU Brasil foi aprovado mantendo esse layout, mas agora possui imagem própria de outra profissional com **jaleco branco** e uma pasta. Não reutilizar a pessoa/uniforme da PMPE. Fotos são ilustrativas; não representam imagem oficial ou vínculo institucional. Ver `docs/hu-brasil-card-image.md`.

Arquivos principais: `public-home.tsx`, `public-home.css`, `public-contest-card.tsx`, `hu-brasil-announcement.tsx`, `hu-brasil-preview.ts`.

## Catálogo, demonstração e ajuda

- Entrada única na home → `/preparatorios` → 10 detalhes por cargo → atendimento para consulta. Lista estática conforme print do admin; preços não inventados e checkout ainda pendente.
- Cargos: Auxiliar Administrativo, Médico Plantonista, Farmacêutico, GCM, Professor Ensino Infantil, Técnico de Enfermagem, Professor I Anos Iniciais, Enfermeiro, ACE e ACS. Agente de Trânsito excluído desta frente.
- `/demonstracao`: aula, resposta e resultado ilustrativos interativos, sem salvar na conta.
- `/ajuda`: índice e instruções por área/controle; capturas reais das telas/campos ainda pendentes.
- `/ajuda/instalacao`: instruções Android/Chrome, iPhone/iPad/Safari e computador/Chrome, internet, atualização do ícone e alternância de dispositivos; acesso pelos rodapés e ajuda.
- `/termos-de-uso`: minuta parcial e noindex, sem aceite. Conta pessoal/intransferível, uma sessão de login ativa por vez, inclusive em dispositivos/navegadores diferentes. Fonte compartilhada `platform-use-terms.ts`. Documento completo/aceites seguem na frente billing.

## Favicon e atalhos

Nova marca em favicon ICO/SVG, Apple PNG 180 e PWA PNG 192/512 + maskable 512. Manifest/cache versionados, limpeza restrita aos caches antigos do APROVA. Geração por `scripts/generate-brand-icons.mjs`, guard por `validate-visual-assets.mjs`. A atualização de atalhos instalados depende do navegador/OS e requer conferência após publicação. Ver `docs/brand-icons-release.md`.

## Dashboard, feedback e avatares

O card de cinco patentes no Dashboard foi substituído por Quiz rápido de Português em Certo/Errado. Não reintroduzir o sistema de patentes como se fosse a decisão atual. Banco de 1.000 itens, explicação imediata, sem limite diário, histórico/revisão e persistência local; sincronização de quiz no backend é etapa futura.

Feedback de questões permanece clássico: check verde, X vermelho e selo/medalha na conclusão, com movimentos curtos e sem bloquear estudo. Raposa reservada à identidade e avatares. FoxAvatarPicker e foto pessoal preservados; avatares/skins finais de profissões ainda dependem dos binários aprovados.

Sons aprovados: Correct (DRAGON-STUDIO/Pixabay), Wrong electricity buzz (Mixkit), Mission Complete Chime (SoundShelfStudio/Pixabay). Helper/preferência existem; três slots permanecem desabilitados até versionar os binários e validar licença, duração, volume, autoplay, mute e navegação. Não habilitar caminho ausente. Ver `docs/visual-refresh-audio-assets.md`.

## Verificação e release

Último funcional: `88506ddada0f9b380d3618b1f8996f178c9dcca0`, CI web #118 SUCCESS. Assets/lint/build/TypeScript PASS, auditoria premium strict sem findings. Um warning legado de imagem no perfil. Browser/mobile/instalação real e fluxos integrados não foram validados nesta sessão.

Nenhuma publicação, migration ou promoção de tráfego desta frente. Antes do canário, reconciliar migrations e Single Active Login com a linha atual de produção, verificar baseline/rollback e executar os checks do status de release. Documentação e build não equivalem a validação de produção.
