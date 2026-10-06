# Instalação, conta e identidade dos cards

Atualização: 2026-10-06. Branch `feat/mascote-raposa-visual-refresh`. Sem deploy em produção.

## Tutorial

Página pública `/ajuda/instalacao`, vinculada no índice e no destaque de `/ajuda`, nos rodapés da home, guias e catálogo. Cobre Android/Chrome, iPhone/iPad/Safari e computador/Chrome, fallback pelo navegador, abertura fora de navegadores internos, atalhos com logo antigo, internet e troca de dispositivo. Não promete uso offline ou recursos de loja.

Referências consultadas em 06/10/2026:

- Google Android: https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=pt-BR
- Google computador: https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DDesktop&hl=pt-BR
- Apple: https://support.apple.com/pt-br/guide/iphone/iphea86e5236/ios

## Cláusula de acesso

Fonte única do texto: `apps/web/src/lib/platform-use-terms.ts`. Usada pela minuta pública `/termos-de-uso` e pelo tutorial. A regra foi determinada expressamente pelo proprietário: conta pessoal, sem compartilhamento e sem dois logins simultâneos. Não acrescenta banimento, confisco de progresso, número máximo de aparelhos cadastrados ou penalidade automática.

A versão `2026-10-06-draft.1` não é uma versão final/ativa em `legal_documents`. A página tem identificação de minuta e noindex. Não acrescentar gate de aceite local sem comprovante no backend. Documentos completos, revisão final e aceites permanecem na frente billing/legal.

Esta branch contém autenticação Firebase sem implementação evidente de Single Active Login nos arquivos examinados. Histórico de produção aponta implementação em outra frente. Antes de publicar o conjunto desta branch, reconciliar as alterações com a linha atual de produção e testar sessão concorrente no backend. O tutorial descreve a política autorizada, sem afirmar qual sessão será derrubada ou que o novo texto implantou a restrição.

## Card EBSERH/HU Brasil

`PublicContestCard` é compartilhado por PMPE Soldado, PMPE Oficial Médico e HU Brasil. Mesmos estilos `public-home__track`, banner fotográfico azul, título branco, raio, seta circular, hover e foco. Usa asset próprio com outra profissional de jaleco branco, preservando a composição e cor dos banners PMPE; não é foto oficial da instituição. Ver docs/hu-brasil-card-image.md. HU Brasil continua identificado como prévia em planejamento, sem vagas/datas definitivas ou compra de conteúdo indisponível.

## Verificação

Lint, TypeScript/build, guard de assets e auditoria premium strict. Conferência de HTML produzido: links da ajuda ao tutorial, âncoras dos três dispositivos, minuta sem aceite, cláusula de sessão única idêntica em ambos os destinos. Browser/mobile real e bloqueio técnico de sessão concorrente permanecem pendentes; não declarar validação de instalação em dispositivo.
