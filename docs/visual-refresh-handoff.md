# APROVA — ponto de retomada da frente visual e comercial

Atualizado em **06/10/2026**, fuso America/Sao_Paulo. Repositório privado: `luandev93/aprova`. Branch: **`feat/mascote-raposa-visual-refresh`**.

## Comece aqui

Não refazer a home, logo, raposa, cards ou planejamento. O usuário aprovou o card HU Brasil após trocar a pessoa/uniforme por outra profissional com jaleco branco; restante do card aprovado. Retomar pelo próximo item pendente, após conferir o HEAD remoto e as fontes da área. A sessão mais recente encerrou com atualização dos documentos de continuidade; ela não iniciou a integração Asaas nem publicou o site.

**Último commit funcional:** `88506ddada0f9b380d3618b1f8996f178c9dcca0` — imagem própria de HU Brasil, jaleco branco.

**Validação funcional mais recente:** [Validate Web #118](https://github.com/luandev93/aprova/actions/runs/37521917864), **SUCCESS**, para esse commit. O HEAD posterior pode ser um commit apenas de documentação: consultar a branch, não assumir que o SHA acima continua sendo seu HEAD. O workflow web só dispara para mudanças em `apps/web/**`, no próprio workflow ou manualmente; commit só de docs pode não gerar novo run.

### Histórico recente útil

| Commit | Resultado |
|---|---|
| `91560312bb39c0fe0a275c7afa948d4bd32c9293` | Catálogo público com 10 preparatórios/detalhes e contraste de títulos/marca |
| `75b983088ab7d4e8db7a060f34bf62e453f0cbf2` | Favicon/Apple/PWA novos e anúncio HU Brasil; CI #116 SUCCESS |
| `57148e2ff11a4f994099387e3ff8919121b872f9` | Tutorial de instalação, minuta de sessão única e identidade compartilhada dos cards; CI #117 SUCCESS |
| `88506ddada0f9b380d3618b1f8996f178c9dcca0` | Profissional diferente de jaleco branco no card HU Brasil; CI #118 SUCCESS |

## O que está entregue na branch

| Área / rota | Estado e fonte |
|---|---|
| `/` público | Home fiel à referência enviada, azul, raposa original, fotos ilustrativas, benefícios, cards PMPE, entrada única para catálogo e rodapé funcional. `public-home.tsx` / `public-home.css` |
| `/` autenticado | Dashboard e fluxo de estudo preservados; quiz de Português de 1.000 itens substitui o card de patentes. `portuguese-quiz-card.tsx`, banco/lotes em `src/data/` |
| Marca e raposa | `PublicBrand` reproduz as três faixas do A do esboço oficial recebido. `FoxArtwork` mantém os PNG originais e aplica cor de apresentação via SVG. Não redesenhar. `docs/brand-reference-assets.md` |
| `/preparatorios` | 10 cards e páginas `/preparatorios/[slug]`, conforme cursos do print do admin. Catálogo estático; detalhes levam ao WhatsApp para consulta, sem checkout. `public-catalog.ts`, `docs/public-preparations.md` |
| `/demonstracao` | Aula, questão e resultado ilustrativos interativos; não salva respostas nem libera acesso. `study-demo.tsx` |
| `/ajuda` | Índice e explicação das áreas/controles, links ao tutorial. Capturas reais das telas ainda pendentes |
| `/ajuda/instalacao` | Android/Chrome, iPhone/iPad/Safari, computador/Chrome, fallback, logo antigo, internet e troca de dispositivo. `docs/installation-and-account-help.md` |
| `/termos-de-uso` | **Minuta parcial**, noindex, sem aceite. Conta pessoal, sem compartilhamento e apenas uma sessão de login ativa por vez. Fonte única: `platform-use-terms.ts`, versão `2026-10-06-draft.1` |
| `/concursos/hu-brasil` | Prévia em planejamento, fonte oficial/jornalística, demonstração e interesse via WhatsApp. Cargos/vagas/datas a confirmar; preparação específica ainda não vendida. `hu-brasil-preview.ts` |
| Cards PMPE/HU | `PublicContestCard` compartilhado: mesmo banner fotográfico azul, raio, tipografia branca e seta. HU usa `public/home/trilha-hu-brasil.webp`, outra profissional de jaleco branco. Layout aprovado; não voltar ao painel escuro separado nem à mesma foto PMPE |
| Favicon / atalhos | Novo A em ICO 16/32/48, SVG, Apple PNG 180 e PWA PNG 192/512 + maskable 512. Manifest/cache versionados. `docs/brand-icons-release.md`, `scripts/generate-brand-icons.mjs` |
| Admin planos | Preço em BRL editável, validação e ações administrativas. Ainda não há vínculo completo entre preço/oferta pública e checkout Asaas |
| Revisão geral de UI | Primeiro lote implementado; estados/menus/cabeçalhos e formulários compartilhados. Revisão integral de todas as páginas ainda não concluída. `docs/ui-professional-status.md`, `DESIGN.md`, `UX-CONTRACT.md` |

As rotas e assets acima estão no GitHub; não dependem de reenvio dos uploads ou dos previews desta conversa. Arquivos de preview HTML e sessões de ferramentas são auxiliares efêmeros, não a fonte de continuidade.

### Catálogo atual

Auxiliar Administrativo, Médico Plantonista (Exu), Farmacêutico, GCM, Professor Ensino Infantil, Técnico de Enfermagem, Professor I Anos Iniciais, Enfermeiro, ACE e ACS. Demais preparatórios são de Trindade/PE. **Agente de Trânsito não faz parte desta frente.** Ver os slugs exatos em `apps/web/src/lib/public-catalog.ts`. A publicação real no banco deve ser reconfirmada quando necessária; o catálogo público não é sincronizado automaticamente com o admin.

## Decisões que devem permanecer

- Mesmo visual azul nos cards; alterar somente o que o usuário solicitar. Fonte ilegível foi corrigida com cores explícitas em páginas públicas claras, mesmo quando a conta prefere tema escuro.
- Primeira raposa original correndo na home/demo e componente compartilhado; pose em pé na ajuda. Referência com watermark Shutterstock não incorporada. Monograma antigo de partes autenticadas não foi integralmente migrado.
- Apenas menus/CTAs funcionais; não inventar checkout, curso liberado, lista de notificações automática, vaga/salário/data definitiva ou garantia de aprovação.
- HU Brasil é prévia editorial revisada em 06/10/2026; rever quando houver publicação oficial. Fotos são ilustrativas, sem vínculo institucional.
- Conta pessoal: uma sessão ativa por vez, inclusive em dispositivos/navegadores diferentes. Isso não proíbe alternar dispositivos; instalação PWA não concede sessão adicional. Não inventar penalidades ou dizer qual sessão é derrubada sem validar a implementação.
- Compra planejada: acesso temporário termina **30 dias corridos após a data oficial da prova**, recalculado em remarcação oficial; data concreta visível antes da compra.
- Aceite versionado na compra e no primeiro acesso. Não usar checkbox local ou página de minuta como evidência de aceite.
- Programa de parceiros/afiliados **fora do escopo**.
- Preferência expressa em 06/10: atualizar branch e documentação a cada grande alteração e tarefa. `AGENTS.md` torna essa orientação acessível ao próximo chat.

## Pendentes e ordem de retomada

| Ordem | Próximo trabalho | Critério de avanço |
|---|---|---|
| 1 | Retomar frente billing/legal pelo endpoint autenticado de pedido, preço do servidor e versões legais; definir documentos completos em paralelo ao fluxo | Ler `docs/billing-legal-status.md` e `docs/billing-legal-asaas.md`; não confiar em preço/status do navegador |
| 2 | Cliente Asaas sandbox, webhook autenticado/idempotente e transação de pagamento/acesso | Testar duplicidade, ordem de eventos, vínculo/valor/moeda, reembolso/chargeback; sem segredo no frontend |
| 3 | Compra, liberação, vencimento, aceites pré-compra/primeiro acesso e termos/política completos | API/banco com evidência de versão/hash; sem liberar por `successUrl` |
| 4 | Tutorial completo com imagens reais por tela/campo e ampliar demonstração | Capturar o produto real, preservar privacidade de alunos; não simular screenshots como evidência de runtime |
| 5 | Verificação browser/Android/iPhone, fluxo autenticado e persistência; integração com produção | Conta de teste e ambiente apropriado; comparar baseline e canário |
| 6 | Sons e skins aprovados ainda não versionados/habilitados | Arquivo e licença conferidos, hash, testes; habilitar só quando o binário estiver no mesmo commit |
| 7 | Canário e release quando autorizado | Baseline/rollback, smoke test e promoção gradual; sem deploy direto para 100% |

Se o usuário trouxer outra tarefa, registrar no quadro e atendê-la preservando esse backlog. Não iniciar nova produção editorial de PMPE ou alterar cursos existentes com base apenas neste handoff; frentes de conteúdo têm documentação própria.

### Billing — o que realmente existe

Migration de modelagem, regras puras de vencimento/transição e testes em `apps/api/internal/billing`. Essas funções ainda não estão ligadas a checkout, rotas ou concessão transacional no banco. Nenhuma migration desta frente foi aplicada em produção. Termos completos, Política de Privacidade e gates de aceite seguem pendentes.

**Ponto de integração a verificar antes de migration/deploy:** a migration de billing desta branch usa número `000022`, enquanto o histórico de produção do proprietário registra migrations posteriores e outros usos desse número. Consultar a linha canônica/schema real, reconciliar e renumerar com cuidado; não aplicar o arquivo desta branch cegamente. Há também controle de Single Active Login relatado em outra frente de produção, mas não encontrado na autenticação Firebase examinada aqui: reconciliar, preservar e testar o controle ao integrar. O novo texto legal não implementou esse bloqueio.

## Verificações e seus limites

- CI web #118 SUCCESS: instalação de dependências, guard de assets, quiz, lint e build Next.
- Local: assets PASS; lint 0 erros / 1 warning legado de `<img>` no perfil; Next build webpack/TypeScript PASS; auditoria premium strict 0 findings.
- Ícones: dimensões PNG, entradas ICO, regeneração determinística e círculo seguro maskable conferidos; ativação do service worker preserva caches de outros serviços.
- HTML produzido: páginas/links, âncoras dos dispositivos e minuta sem formulário de aceite conferidos. Os três cards usam o mesmo componente; HU tem asset próprio.
- Chromium/browser local indisponível nesta execução. **Não** declarar instalação em aparelho, foco/reflow ou login/backend validados só por build/HTML.
- CI web não substitui testes Go, PostgreSQL real, Asaas, suporte SMTP ou smoke test. Consulta das revisões/tráfego/schema reais de produção não foi feita nesta sessão.

Comandos do frontend (com dependências instaladas):

```bash
cd apps/web
npm ci
npm run validate:assets
npm run validate:quiz
npm run lint
npm run build
```

No ambiente desta sessão `npm run build -- --webpack` também passou. Consulte a documentação da versão Next instalada e `apps/web/AGENTS.md` antes de codificar. Regenerar ícones apenas quando necessário: `npm run generate:brand-icons`.

## Operação no próximo chat

1. Ler os documentos indicados em `AGENTS.md`; conferir branch/HEAD e commits. Não confundir README histórico de outras frentes com estado atual de produção.
2. Usar checkout real quando disponível. Esta sessão teve checkout parcial sem `.git`, com dependências locais reaproveitadas; a fonte completa é o GitHub. Não supor que os arquivos locais contêm toda a API/assets.
3. GitHub connector funcionou para ler e salvar na branch, sem novo login. Se usar Git Data API: árvore baseada no HEAD, blobs binários base64, commit com pai correto e atualização da ref com `expected_sha`. Não forçar ref sobre trabalho concorrente.
4. Fazer a tarefa, verificar, atualizar `docs/visual-refresh-tasks.md`, status/handoff/README pertinentes e enviar commit. Confirmar o HEAD/CI antes de entregar; em docs-only informar o último CI funcional validado.
5. Não depender de execução em segundo plano: o trabalho avança durante as sessões. Não prometer continuidade automática fora delas.

## Documentos relacionados

- `docs/visual-refresh-tasks.md` — pedidos e pendências desta frente.
- `docs/visual-refresh-release-status.md` — gates curtos de release.
- `docs/ui-professional-status.md` — cobertura da revisão de UI.
- `docs/billing-legal-status.md` / `docs/billing-legal-asaas.md` — fluxo comercial.
- `docs/brand-reference-assets.md`, `docs/brand-icons-release.md`, `docs/hu-brasil-card-image.md` — marca, ícones e imagem aprovada, com prompt/origem.
- `docs/installation-and-account-help.md`, `docs/public-preparations.md`, `docs/home-reference-refresh.md` — rotas públicas e decisões.
- `docs/visual-refresh-audio-assets.md` — efeitos aprovados e gates.
- `docs/infra-handoff.md`, `docs/app-handoff.md` — outras frentes; comparar com estado vivo antes de release.
