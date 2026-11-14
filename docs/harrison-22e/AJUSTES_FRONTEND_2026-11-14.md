# Harrison's 22E — ajustes de leitura (14/11/2026)

## Contexto

O Harrison's 22E já está publicado. Esta rodada atende ao pedido de acabamento
frontend/UX/UI feito sem prints, com alerta explícito de produção. O trabalho foi
isolado em uma worktree/branch e **não foi promovido**.

- Base de produção usada: `prep/harrison-22e-publicacao-2026-11-12`
  (`5bd2ade7`). O chunk público do leitor contém `reading-loading` e a cópia
  "Toque no capítulo para navegar pela página original.", confirmando que essa é
  a linha publicada.
- Branch de trabalho: `fix/harrison-frontend-polish-2026-11-14`.
- Nenhuma migration, importação, alteração de conteúdo, concessão de acesso ou
  escrita em banco foi executada.
- A única mudança de API é aditiva e de leitura: `start_line` na página e
  resolução do cabeçalho explícito do capítulo. Não altera tabelas, permissões
  ou histórico.

## Base de produção usada

A revisão ativa `aprova-web-home-5563dd5` foi gerada pelo Cloud Build
`fa44184e-c8e0-4dac-a979-b128f71bb54c` a partir do source
`home-5563dd5333ca457287fc94e2c04fa73202490764`. O source foi baixado do bucket
de builds e comparado com a base `5bd2ade7`: em `apps/web`, além da nossa frente,
as únicas diferenças eram `public-home.tsx`, `public-home.css` e o script
`qa-preview-public-home.cjs` (frente de motion da home). Em `apps/api`, o source
é idêntico à base.

Esses três arquivos foram incorporados à branch antes do build candidato para
não regredir a home publicada. O API de produção em `aprova-api-00150-hup` usa o
commit `da5b0de9`; nossa mudança é aditiva e não substitui o conteúdo existente.

## Correções entregues

### 1. Ícone do aplicativo

Causa: o hotfix de 13/10/2026 trocou os PNGs 192/512 e o maskable por
`/brand/aprova-mark.svg` nas duas finalidades (`any` e `maskable`). A marca tem
geometria de ponta a ponta e fundo transparente; ao receber a máscara do
launcher, as extremidades eram cortadas e o fundo claro aparecia como moldura
branca.

Correção:

- ícone instalável full-bleed em degradê da marca, com a geometria aprovada em
  branco para contraste;
- PNG 192 e 512 para `any`, maskable 512 separado com a marca na área segura;
- favicon SVG/ICO e Apple 180 regenerados na mesma arte;
- manifest aponta para os três PNGs, sem usar a marca crua;
- cache do service worker promovido para `aprova-shell-v4-brand` e pré-cache
  dos novos arquivos;
- validador de assets confere dimensões e impede regressão para fundo branco.

### 2. Índice recolhido por padrão

- No leitor do aluno, o painel "Conteúdo" nasce fechado (`expanded=false`),
  inclusive no desktop.
- O índice de capítulos de cada parte também nasce fechado; abre ao pesquisar.
- No celular, escolher uma parte ou um capítulo fecha o índice antes de
  posicionar a leitura; a parte escolhida volta ao topo do trecho.
- O botão mostra a contagem de partes e capítulos e usa `aria-expanded` /
  `aria-controls`.

### 3. Âncora mobile

Antes, o clique no capítulo só trocava a página; não havia `scroll` nem alvo.
Agora:

- a API devolve `start_line` da página e o handler procura um cabeçalho
  explícito `### <número> ...` perto da página impressa;
- cada bloco do leitor recebe `data-line` com a linha global da fonte;
- o cliente localiza o último bloco anterior à linha do capítulo e executa
  `scrollIntoView`, com `scroll-margin-top` para não ficar sob o topbar;
- busca textual também usa a linha encontrada, não apenas a página;
- o capítulo ativo fica destacado no índice (`aria-current="location"`);
- quando não há cabeçalho explícito, permanece o fallback conservador pela
  página impressa e o status informa "Localização aproximada".

### 4. Underscores e marcadores de extração

O renderer agora interpreta o subconjunto de Markdown presente na fonte:

- `_itálico_`, `*itálico*`, `**negrito**` e `_**negrito em itálico**_`;
- `~~rótulo~~` deixa de aparecer com tils; o texto é preservado sem o risco;
- underscores de URL (`CDC_AAref_Val`) e campos em branco (`____`) permanecem;
- tags `<br>` continuam restritas à allowlist, sem `dangerouslySetInnerHTML`.

### 5. Tipografia, justificação e hierarquia

- corpo em 16px (mobile ~16.3px), entrelinha 1.75 e largura máxima de 78ch;
- parágrafos e itens de lista justificados com `hyphens: auto` e
  `text-justify: inter-word`;
- títulos de capítulo com etiqueta "Capítulo N" e nome em escala maior;
- cabeçalhos `#`–`######` com escala própria;
- linhas de seção em caixa alta viram subtítulos, não parágrafos em negrito;
- números de página impressos viram marcadores discretos;
- legendas de tabela/figura não são justificadas;
- tabelas continuam com rolagem horizontal e células alinhadas à esquerda;
- figuras mantêm a janela editorial e o SHA-256, agora com legenda mais legível.

## Resultado do deploy — 14/11/2026

- Cloud Build candidato: `70b2ca39-b851-456b-8034-7557f04abc83` (SUCCESS).
- API: revisão `aprova-api-00152-gih`, tag `h22polish-api`; 10% → 100%.
- Web: revisão `aprova-web-00155-zoq`, tag `h22polish-web`; 10% → 100%.
- Revisões anteriores preservadas para rollback: API `aprova-api-00150-hup`,
  Web `aprova-web-home-5563dd5`.
- O tráfego foi promovido após smoke de `/health`, páginas `/`, `/login` e
  `/harrison-22e`, manifest, ícones, service worker v4 e CORS.
- Logs das revisões novas sem 5xx e sem `severity>=ERROR` na janela observada.
- Nenhuma migration, importação, concessão ou escrita em banco foi executada.

Validação autenticada do leitor (login real, índice, âncora e figura privada)
continua pendente de conta de teste; o smoke público e o build/testes cobrem o
restante.

### Rollback

```bash
gcloud run services update-traffic aprova-web --region=us-central1 \
  --project=aprova-33 --to-revisions=aprova-web-home-5563dd5=100
gcloud run services update-traffic aprova-api --region=us-central1 \
  --project=aprova-33 --to-revisions=aprova-api-00150-hup=100
```

## Verificações executadas

| Verificação | Resultado |
|---|---|
| `npm run lint` (`apps/web`) | 0 erros; 2 avisos preexistentes de `<img>` em `perfil` e `harrison-question-figures` |
| `next build` (Next 16.3.4, Turbopack) | PASS; 40 rotas geradas |
| `node scripts/test-harrison22e-markup.cjs` | PASS; tabelas, `<br>`, XSS, ênfase, folios, hierarquia e `data-line` |
| `npm run validate:assets` | PASS; PNGs 192/512/maskable/Apple e manifest |
| `go test ./internal/httpserver -run 'TestHarrison22E...'` | PASS; paginação, `start_line`, âncora e cabeçalho |
| E2E `test-harrison22e-homolog.cjs` | Atualizado para 14 checks; **não executado** nesta rodada, pois exige Firebase/URLs de homologação e conteúdo privado |

O E2E agora cobre: índice nasce recolhido no celular, abre, escolhe o capítulo 1,
fecha o painel e confirma que o bloco ancorado está no viewport.

## Plano de promoção segura

Este plano só deve ser executado com autorização explícita. Nada aqui autoriza
migration, importação, merge ou promoção de tráfego.

1. **Congelar** conteúdo, permissões e importações durante a janela.
2. **Registrar** revisões/digests atuais de `aprova-web` e `aprova-api`, além de
   uma revisão anterior apta a receber 100% do tráfego.
3. **Confirmar** que o banco segue na versão esperada, `dirty=false`, e que não
   há migration nesta entrega. Não executar `migrate down`.
4. **CI** da branch: lint, build, validação de assets, testes de renderer e
   testes Go focados. O E2E de homologação deve rodar com contas sintéticas.
5. **Build candidato** de API e Web. Publicar revisões com 0% de tráfego e
   validar pelas URLs de tag, sem usuários reais.
6. **Ordem sugerida:** API primeiro (campo aditivo), depois Web. A Web nova tem
   fallback para API antiga; a API nova não altera a Web antiga.
7. **Canário:** 5–10% por 15–30 min. Smoke: login, catálogo, índice fechado,
   capítulo no celular, busca, conclusão, figura privada, revogação de acesso.
8. **Promoção gradual** até 100%, com monitoramento de erros 5xx, latência e
   reclamações de acesso.
9. **Rollback:** devolver tráfego às revisões anteriores. Como não há alteração
   de schema nem escrita de conteúdo, o rollback é somente de código.

### Conferência pós-deploy

- `/manifest.webmanifest` com três PNGs e `purpose` correto.
- `/icon.svg`, `/apple-icon.png` e `/brand/icon-app-*.png` respondendo 200.
- Instalação nova (Android/iPhone) sem moldura branca e sem corte; em atalho
  antigo, pode ser necessário recriar o atalho para o navegador atualizar.
- Em 390×844: índice fechado ao abrir; abrir, escolher capítulo, índice fechar e
  texto ancorado visível.
- Busca posicionando a linha encontrada; conclusão e posição preservadas.
- Harrison's 20th, cursos comuns, admin e permissões sem regressão.

## Limitações e riscos

- Capítulos sem cabeçalho `### N` explícito continuam usando a página impressa
  como referência; a interface informa que a localização é aproximada.
- A justificação com hifenização automática depende do suporte do navegador;
  em telas muito estreitas pode haver rios. O tamanho de 16px e a largura de
  78ch reduzem o problema.
- O ícone novo é uma variante de aplicação da geometria aprovada (marca branca
  sobre o degradê da marca). Não altera o lockup, a marca da home ou o favicon
  de conteúdo.
- Nenhuma validação visual em dispositivo real foi feita nesta rodada; a
  conferência de ícone instalado e leitura em 390×844 permanece no checklist.

## Sugestões de UX para a próxima rodada

1. Botão flutuante "Índice/Topo" no celular depois de rolar alguns trechos.
2. Preferências de leitura persistidas: tamanho da fonte, entrelinha e tema
   claro/escuro/sépia.
3. Progresso por capítulo e botões "Capítulo anterior/próximo" nos limites.
4. Busca em toda a parte com lista de resultados e destaque do termo.
5. Links profundos por capítulo (`#capitulo-131`) para compartilhar e voltar.
6. Lightbox com zoom/pan para figuras e modo tela cheia para tabelas largas.
7. Pré-carregar o próximo trecho e permitir cache offline explícito do trecho
   atual, com aviso de privacidade.
8. Card "Continuar de onde parou" na home do aluno e check por capítulo.
9. Anúncio mais explícito do capítulo localizado para leitores de tela (o foco já vai ao bloco).
10. Atalhos de teclado (setas, `/` para buscar) e campo "ir para página".
11. Cabeçalho fixo de tabela e primeira coluna fixa em tabelas clínicas longas.
12. Estimativa de tempo de leitura por trecho/parte.
