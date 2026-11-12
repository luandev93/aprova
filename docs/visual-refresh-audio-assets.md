# APROVA — Áudio de feedback aprovado

Branch: `feat/mascote-raposa-visual-refresh`

Este documento registra os três efeitos sonoros aprovados para o fluxo de estudo e o gate necessário antes de ativá-los em produção.

## Arquivos aprovados

| Evento | Efeito | Autor / fonte | Licença | Destino no app |
| --- | --- | --- | --- | --- |
| Resposta correta | `Correct` | DRAGON-STUDIO / Pixabay | Pixabay Content License | `apps/web/public/audio/feedback/correct.mp3` |
| Resposta incorreta | `Wrong electricity buzz` | Mixkit | Mixkit Sound Effects Free License | `apps/web/public/audio/feedback/wrong.mp3` |
| Aula concluída | `Mission Complete Chime` | SoundShelfStudio / Pixabay | Pixabay Content License | `apps/web/public/audio/feedback/lesson-complete.mp3` |

## Fontes oficiais

- Correct: https://pixabay.com/sound-effects/technology-correct-472358/
- Mission Complete Chime: https://pixabay.com/sound-effects/film-special-effects-mission-complete-chime-534595/
- Wrong electricity buzz: https://mixkit.co/free-sound-effects/buzzer/
- Pixabay Content License: https://pixabay.com/service/license-summary/
- Mixkit Sound Effects Free License: https://mixkit.co/license/modal/sfxFree/

## Uso no APROVA

Os sons devem permanecer curtos, discretos e não bloqueantes. O usuário pode desativar efeitos sonoros na página inicial; a preferência fica persistida localmente.

Volumes previstos no helper atual:

- correta: `0.38`;
- incorreta: `0.22`;
- aula concluída: `0.42`.

A lógica já existe em `apps/web/src/lib/audio-feedback.ts`, mas os três itens permanecem com `enabled: false` até os binários finais serem versionados nos caminhos acima.

## Gate obrigatório para ativação

Antes de trocar qualquer item para `enabled: true`:

1. baixar o arquivo diretamente da fonte oficial;
2. conferir nome, duração e origem;
3. manter o arquivo em MP3 e sem reempacotamento desnecessário;
4. registrar SHA-256 do binário versionado;
5. validar que o som não toca quando a preferência do usuário estiver desligada;
6. validar em Android/Chrome e desktop que falha de autoplay nunca bloqueia navegação;
7. testar respostas consecutivas para garantir que o canal anterior seja interrompido sem sobreposição;
8. testar conclusão de aula em canal separado;
9. rodar `npm run lint` e `npm run build`;
10. somente depois liberar no canário.

## Observação de licença

Pixabay permite uso gratuito e adaptação, sujeito às restrições da Content License. A licença gratuita de efeitos sonoros do Mixkit permite uso em projetos comerciais e não comerciais e proíbe redistribuir o item isoladamente como estoque. O APROVA usa os efeitos incorporados à experiência do produto, não como biblioteca de áudio independente.
