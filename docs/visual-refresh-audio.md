# APROVA — Feedback sonoro do visual refresh

Branch: `feat/mascote-raposa-visual-refresh`

## Sons aprovados

### Resposta correta
- **Nome:** Correct
- **Autor:** DRAGON-STUDIO
- **Fonte:** Pixabay
- **Página:** https://pixabay.com/sound-effects/technology-correct-472358/
- **Uso no produto:** feedback imediato ao acertar uma questão.
- **Nome de asset previsto:** `apps/web/public/audio/feedback/correct.mp3`

### Resposta incorreta
- **Nome:** Wrong electricity buzz
- **Fonte:** Mixkit
- **Uso no produto:** feedback imediato ao errar uma questão.
- **Nome de asset previsto:** `apps/web/public/audio/feedback/wrong.mp3`

### Conclusão de aula
- **Nome:** Mission Complete Chime
- **Autor:** SoundShelfStudio
- **Fonte:** Pixabay
- **Página:** https://pixabay.com/sound-effects/film-special-effects-mission-complete-chime-534595/
- **Uso no produto:** tocar uma única vez ao concluir uma aula com sucesso.
- **Nome de asset previsto:** `apps/web/public/audio/feedback/lesson-complete.mp3`

## Regras de UX

- Efeitos curtos e não bloqueantes.
- O feedback visual da raposa e o som devem disparar juntos.
- Acerto: smile positivo + `correct.mp3`.
- Erro: smile de erro + `wrong.mp3`.
- Conclusão de aula: smile de celebração + `lesson-complete.mp3`.
- Evitar sobreposição de sons quando o usuário responde rapidamente.
- Respeitar preferência do usuário para efeitos sonoros e o estado de áudio do navegador.
- Não usar o som de conclusão de aula como som de acerto comum, para preservar a sensação de recompensa especial.

## Licenciamento e rastreabilidade

Antes do merge/release, manter junto aos assets um registro de origem/licença com nome do efeito, autor quando disponível, URL da página de origem e data de obtenção. Os arquivos de áudio não devem ser renomeados ou distribuídos de forma a perder a rastreabilidade da fonte.

## Status

- [x] Som de acerto selecionado
- [x] Som de erro selecionado
- [x] Som de conclusão de aula selecionado
- [ ] Baixar e adicionar os binários de áudio ao repositório
- [ ] Implementar helper/hook central de efeitos sonoros no frontend
- [ ] Integrar com resposta correta/incorreta
- [ ] Integrar com conclusão de aula
- [ ] Adicionar controle para ativar/desativar efeitos sonoros
- [ ] Testar em desktop, Android/PWA e navegadores com políticas de autoplay
