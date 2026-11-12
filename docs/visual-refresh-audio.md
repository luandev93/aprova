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

## Princípio de interação

O feedback deve aumentar a sensação de resposta imediata sem criar atrito. Som e smile da raposa são reforço secundário: **nunca devem bloquear a navegação, atrasar a próxima questão ou exigir que a animação termine para o usuário continuar**.

O usuário pode avançar, responder novamente, trocar de questão ou sair da tela a qualquer momento. Caso isso ocorra, a transição visual deve ser interrompida/encerrada de forma limpa e o áudio não pode continuar acumulando em segundo plano.

## Preferência de som do usuário

A página inicial autenticada possui um controle compacto **Sons ativados / Sons desativados** no banner principal.

Implementação:

- preferência persistida em `localStorage` com a chave `aprova-sound-effects`;
- padrão inicial: sons ativados;
- desligar o som não interfere em correção, navegação, smiles ou qualquer função do estudo;
- alteração propaga imediatamente na aba atual e também entre abas pelo evento `storage`;
- se armazenamento local estiver indisponível, a interface continua funcionando normalmente;
- os futuros helpers de reprodução devem consultar `soundEffectsEnabled()` antes de tocar qualquer asset;
- não usar a preferência do navegador como substituto da escolha explícita do aluno.

Arquivos:

- `apps/web/src/lib/sound-preference.ts`;
- `apps/web/src/components/sound-preference-toggle.tsx`.

## Sincronização entre som e smile

### Acerto de questão
- Disparar o smile positivo e `correct.mp3` no mesmo evento de confirmação da resposta.
- Feedback visual entra imediatamente, idealmente em **0–80 ms** após a validação local/retorno da API.
- Entrada da raposa: `opacity + scale` curta, aproximadamente **140–180 ms**.
- Permanência visível: aproximadamente **450–650 ms**.
- Saída: aproximadamente **120–160 ms**.
- Duração visual total recomendada: **700–950 ms**.
- Não aplicar modal, overlay bloqueante nem desabilitar o botão de próxima questão por causa da animação.
- Se o usuário avançar antes do fim, fechar o smile imediatamente com uma saída curta ou desmontá-lo sem atraso.

### Erro de questão
- Disparar o smile de erro e `wrong.mp3` simultaneamente.
- O feedback de erro deve ser menos intenso que o de acerto para evitar sensação de punição.
- Entrada: aproximadamente **120–160 ms**.
- Permanência visível: aproximadamente **400–550 ms**.
- Saída: aproximadamente **120–150 ms**.
- Duração visual total recomendada: **650–850 ms**.
- Evitar shake forte de tela, vibração prolongada, flashes e vermelho ocupando grandes áreas.
- O `Wrong electricity buzz` deve tocar em volume inferior ao som de acerto.
- O erro deve comunicar “resposta incorreta” sem impedir imediatamente a leitura da explicação ou o avanço permitido pelo modo de feedback atual.

### Conclusão de aula
- Disparar smile de celebração + `lesson-complete.mp3` somente quando a conclusão tiver sido realmente confirmada.
- Entrada da celebração: aproximadamente **180–220 ms**.
- Permanência visível: **900–1300 ms**.
- Saída: aproximadamente **180–220 ms**.
- Pode ter confete/sparkles discretos, mas sem bloquear o botão de continuar.
- O usuário deve poder sair da tela antes do fim da animação.
- Esse feedback deve permanecer mais raro e mais marcante que um acerto comum.

## Regras anti-frustração

- **Nenhum feedback sonoro ou visual pode bloquear navegação.**
- Não aguardar `audio.ended` nem `animationend` para liberar qualquer ação.
- Não usar delays artificiais antes da próxima questão.
- Não repetir automaticamente o som.
- Se houver múltiplos eventos em rápida sequência, interromper/reiniciar o canal de feedback em vez de sobrepor várias reproduções.
- Manter um único canal lógico para feedback de questão (`correct`/`wrong`) e outro para eventos especiais (`lesson-complete`).
- Aplicar `preload` aos três sons para reduzir latência perceptível.
- Som deve iniciar no evento do usuário/fluxo permitido pelo navegador; falha de reprodução nunca pode gerar erro visível nem impedir a ação principal.
- Respeitar `prefers-reduced-motion`: reduzir ou eliminar scale/bounce e manter apenas fade curto.
- Disponibilizar configuração persistente para desativar efeitos sonoros.
- A configuração de som deve ser independente da lógica de correção da questão.
- Evitar feedback excessivamente infantil, punitivo ou chamativo durante sessões longas.

## Volume inicial recomendado

Valores de partida para teste de UX, sujeitos a calibração depois de teste real em desktop e celular:

- `correct.mp3`: **0.38**
- `wrong.mp3`: **0.22**
- `lesson-complete.mp3`: **0.42**

O erro propositalmente fica abaixo do acerto. O objetivo é informar sem gerar desconforto após muitos erros em sequência.

## Comportamento técnico esperado

Pseudo-fluxo conceitual:

```text
usuário confirma resposta
        ↓
resultado disponível
        ↓
renderiza estado correto/incorreto imediatamente
        ├── se sons ativados: dispara áudio sem await
        └── exibe smile da raposa sem bloquear UI
        ↓
usuário pode continuar a qualquer momento
```

A implementação não deve fazer isto:

```text
await playSound()
await foxAnimation()
liberar próxima questão
```

O som e a animação devem ser efeitos colaterais do estado da resposta, nunca pré-requisitos para a próxima ação.

## Regras de UX resumidas

- Efeitos curtos e não bloqueantes.
- O feedback visual da raposa e o som devem disparar juntos quando sons estiverem habilitados.
- Acerto: smile positivo + `correct.mp3`.
- Erro: smile de erro + `wrong.mp3`.
- Conclusão de aula: smile de celebração + `lesson-complete.mp3`.
- Evitar sobreposição de sons quando o usuário responde rapidamente.
- Respeitar preferência persistente do usuário para efeitos sonoros e o estado de áudio do navegador.
- Não usar o som de conclusão de aula como som de acerto comum, para preservar a sensação de recompensa especial.

## Licenciamento e rastreabilidade

Antes do merge/release, manter junto aos assets um registro de origem/licença com nome do efeito, autor quando disponível, URL da página de origem e data de obtenção. Os arquivos de áudio não devem ser renomeados ou distribuídos de forma a perder a rastreabilidade da fonte.

## Status

- [x] Som de acerto selecionado
- [x] Som de erro selecionado
- [x] Som de conclusão de aula selecionado
- [x] Timing e política não bloqueante definidos
- [x] Política anti-frustração definida
- [x] Preferência persistente de som implementada
- [x] Controle ativar/desativar disponível na página inicial autenticada
- [ ] Baixar e adicionar os binários de áudio ao repositório
- [ ] Implementar helper central de reprodução dos efeitos sonoros
- [ ] Integrar com resposta correta/incorreta
- [ ] Integrar com conclusão de aula
- [ ] Testar sessões longas para fadiga sonora
- [ ] Testar em desktop, Android/PWA e navegadores com políticas de autoplay
