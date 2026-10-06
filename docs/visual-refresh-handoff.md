# APROVA — ponto de retomada da frente visual e comercial

Atualizado em **06/10/2026**, fuso America/Recife. Repositório privado: `luandev93/aprova`. Branch: **`feat/mascote-raposa-visual-refresh`**.

## Comece aqui

Não refazer a home, logo, raposa, cards ou planejamento. O usuário aprovou o card HU Brasil após trocar a pessoa/uniforme por outra profissional com jaleco branco; restante do card aprovado.

A sessão de 06/10 retomou a frente billing/legal exatamente do pendente registrado: implementou o endpoint autenticado de pedido e, em seguida, um cliente Asaas **sandbox** isolado e testado. Não houve deploy, migration, chamada real ao Asaas nem alteração visual.

**HEAD de entrada desta sessão:** `2dbc5d6a72125114b0536cb246952d4098585980`.

**Último commit visual funcional aprovado:** `88506ddada0f9b380d3618b1f8996f178c9dcca0` — imagem própria de HU Brasil, jaleco branco.

**Validação visual mais recente:** Validate Web #118, **SUCCESS**, para `88506dd`.

**Validação API/billing desta sessão:** Validate Support API #10, #11 e #12 **SUCCESS**; #13 foi disparado para o ajuste final do mock do cliente Asaas e deve ser conferido pelo próximo chat antes de avançar. O workflow executa teste HTTP selecionado, `go test ./internal/billing -count=1` e `go build ./cmd/api`.

### Histórico recente útil

| Commit | Resultado |
|---|---|
| `91560312bb39c0fe0a275c7afa948d4bd32c9293` | Catálogo público com 10 preparatórios/detalhes e contraste de títulos/marca |
| `75b983088ab7d4e8db7a060f34bf62e453f0cbf2` | Favicon/Apple/PWA novos e anúncio HU Brasil; CI #116 SUCCESS |
| `57148e2ff11a4f994099387e3ff8919121b872f9` | Tutorial de instalação, minuta de sessão única e identidade compartilhada dos cards; CI #117 SUCCESS |
| `88506ddada0f9b380d3618b1f8996f178c9dcca0` | Profissional diferente de jaleco branco no card HU Brasil; CI #118 SUCCESS |
| `47dfbbe57c48eb6f7e3ce773703385249a8e5412` | Pedido autenticado com preço/aceites no servidor e correção de calendário da prova; API CI #10 SUCCESS |
| `155359f5629091d4118402d610bd02d59b427b00` | Cliente Asaas sandbox para Checkout hospedado; API CI #11 SUCCESS |
| `869981094f1044d6b526a1813fff33ec62db4d24` | Testes contratuais do cliente Asaas; API CI #12 SUCCESS |
| `6f21f7548c05109be03a2d46b51edf73e3442cb0` | Mock de resposta do Checkout via encoder JSON; API CI #13 disparado |

## O que está entregue na branch

| Área / rota | Estado e fonte |
|---|---|
| `/` público | Home fiel à referência enviada, azul, raposa original, fotos ilustrativas, benefícios, cards PMPE, entrada única para catálogo e rodapé funcional. `public-home.tsx` / `public-home.css` |
| `/` autenticado | Dashboard e fluxo de estudo preservados; quiz de Português de 1.000 itens substitui o card de patentes. `portuguese-quiz-card.tsx`, banco/lotes em `src/data/` |
| Marca e raposa | `PublicBrand` reproduz as três faixas do A do esboço oficial recebido. `FoxArtwork` mantém os PNG originais e aplica cor de apresentação via SVG. Não redesenhar. `docs/brand-reference-assets.md` |
| `/preparatorios` | 10 cards e páginas `/preparatorios/[slug]`, conforme cursos do print do admin. Catálogo estático; detalhes levam ao WhatsApp para consulta, sem checkout real. `public-catalog.ts`, `docs/public-preparations.md` |
| `/demonstracao` | Aula, questão e resultado ilustrativos interativos; não salva respostas nem libera acesso. `study-demo.tsx` |
| `/ajuda` | Índice e explicação das áreas/controles, links ao tutorial. Capturas reais das telas ainda pendentes |
| `/ajuda/instalacao` | Android/Chrome, iPhone/iPad/Safari, computador/Chrome, fallback, logo antigo, internet e troca de dispositivo. `docs/installation-and-account-help.md` |
| `/termos-de-uso` | **Minuta parcial**, noindex, sem aceite. Conta pessoal, sem compartilhamento e apenas uma sessão de login ativa por vez. Fonte única: `platform-use-terms.ts`, versão `2026-10-06-draft.1` |
| `/concursos/hu-brasil` | Prévia em planejamento, fonte oficial/jornalística, demonstração e interesse via WhatsApp. Cargos/vagas/datas a confirmar; preparação específica ainda não vendida. `hu-brasil-preview.ts` |
| Cards PMPE/HU | `PublicContestCard` compartilhado: mesmo banner fotográfico azul, raio, tipografia branca e seta. HU usa `public/home/trilha-hu-brasil.webp`, outra profissional de jaleco branco. Layout aprovado; não voltar ao painel escuro separado nem à mesma foto PMPE |
| Favicon / atalhos | Novo A em ICO 16/32/48, SVG, Apple PNG 180 e PWA PNG 192/512 + maskable 512. Manifest/cache versionados. `docs/brand-icons-release.md`, `scripts/generate-brand-icons.mjs` |
| Admin planos | Preço em BRL editável. Ainda não existe relação canônica módulo/preparatório↔plano/oferta no schema |
| `POST /api/orders` | Pedido autenticado: cliente envia somente `module_id` + aceite; servidor resolve usuário, módulo/data, preço, documentos legais, vencimento e grava pedido+aceites em transação. `apps/api/internal/httpserver/orders.go` |
| Cliente Asaas sandbox | `apps/api/internal/billing/asaas.go`: `POST /checkouts`, header `access_token`, PIX/cartão, `DETACHED`, decimal exato a partir de centavos, callbacks, validação e resposta por checkout ID. **Ainda não ligado à rota e sem credencial real.** |
| Revisão geral de UI | Primeiro lote implementado; estados/menus/cabeçalhos e formulários compartilhados. Revisão integral de todas as páginas ainda não concluída. `docs/ui-professional-status.md`, `DESIGN.md`, `UX-CONTRACT.md` |

As rotas e assets acima estão no GitHub; não dependem de reenvio dos uploads ou dos previews desta conversa. Arquivos de preview HTML e sessões de ferramentas são auxiliares efêmeros, não a fonte de continuidade.

### Catálogo atual

Auxiliar Administrativo, Médico Plantonista (Exu), Farmacêutico, GCM, Professor Ensino Infantil, Técnico de Enfermagem, Professor I Anos Iniciais, Enfermeiro, ACE e ACS. Demais preparatórios são de Trindade/PE. **Agente de Trânsito não faz parte desta frente.** Ver os slugs exatos em `apps/web/src/lib/public-catalog.ts`. A publicação real no banco deve ser reconfirmada quando necessária; o catálogo público não é sincronizado automaticamente com o admin.

## Decisões que devem permanecer

- Mesmo visual azul nos cards; alterar somente o que o usuário solicitar. Fonte ilegível foi corrigida com cores explícitas em páginas públicas claras, mesmo quando a conta prefere tema escuro.
- Primeira raposa original correndo na home/demo e componente compartilhado; pose em pé na ajuda. Referência com watermark Shutterstock não incorporada. Monograma antigo de partes autenticadas não foi integralmente migrado.
- Apenas menus/CTAs funcionais; não inventar checkout liberado, curso liberado, lista de notificações automática, vaga/salário/data definitiva ou garantia de aprovação.
- HU Brasil é prévia editorial revisada em 06/10/2026; rever quando houver publicação oficial. Fotos são ilustrativas, sem vínculo institucional.
- Conta pessoal: uma sessão ativa por vez, inclusive em dispositivos/navegadores diferentes. Isso não proíbe alternar dispositivos; instalação PWA não concede sessão adicional. Não inventar penalidades ou dizer qual sessão é derrubada sem validar a implementação.
- Compra: acesso temporário termina **30 dias corridos após a data oficial da prova**, recalculado em remarcação oficial; data concreta deve ficar visível antes da compra.
- Aceite versionado na compra e no primeiro acesso. O novo endpoint já grava os documentos ativos de compra/privacidade; não usar checkbox local ou página de minuta como evidência isolada.
- O navegador nunca define preço/status/moeda/provedor. O schema atual não relaciona `modules` e `plans`; por segurança, `/api/orders` exige exatamente **um** plano ativo. Se houver zero ou múltiplos, falha com conflito. Não substituir isso por `plan_id` arbitrário do cliente.
- A criação do Checkout Asaas não confirma pagamento. Callback é navegação; liberação financeira deve depender de webhook autenticado/idempotente.
- Segredo Asaas somente backend/secret manager. Nenhuma chave real deve entrar no repo.
- Programa de parceiros/afiliados **fora do escopo**.
- Atualizar branch e documentação a cada grande alteração e tarefa. `AGENTS.md` torna essa orientação acessível ao próximo chat.

## Pendentes e ordem de retomada

| Ordem | Próximo trabalho | Critério de avanço |
|---|---|---|
| 1 | Conferir CI #13 e HEAD remoto; depois reconciliar a relação módulo/preparatório↔oferta/preço com a linha canônica de migrations | Não aplicar/renumerar migration sem conhecer a sequência real de produção; preservar o fail-closed atual |
| 2 | Ligar pedido persistido ao cliente Asaas sandbox, salvar `provider_checkout_id` e retornar o identificador/URL de Checkout | Chave/callbacks apenas por ambiente/secret; não manter transação DB aberta durante chamada externa; definir estratégia segura de retry/duplicidade |
| 3 | Webhook Asaas autenticado/idempotente e transação de pagamento/acesso | Testar duplicidade, ordem de eventos, vínculo/valor/moeda, reembolso/chargeback; não liberar por callback/success URL |
| 4 | Compra, liberação, vencimento, aceites pré-compra/primeiro acesso e termos/política completos | API/banco com evidência de versão/hash; smoke em sandbox real antes de qualquer canário |
| 5 | Tutorial completo com imagens reais por tela/campo e ampliar demonstração | Capturar o produto real, preservar privacidade de alunos; não simular screenshots como evidência de runtime |
| 6 | Verificação browser/Android/iPhone, fluxo autenticado e persistência; integração com produção | Conta de teste e ambiente apropriado; comparar baseline e canário |
| 7 | Sons e skins aprovados ainda não versionados/habilitados | Arquivo e licença conferidos, hash, testes; habilitar só quando o binário estiver no mesmo commit |
| 8 | Canário e release quando autorizado | Baseline/rollback, smoke test e promoção gradual; sem deploy direto para 100% |

Se o usuário trouxer outra tarefa, registrar no quadro e atendê-la preservando esse backlog. Não iniciar nova produção editorial de PMPE ou alterar cursos existentes com base apenas neste handoff; frentes de conteúdo têm documentação própria.

### Billing — o que realmente existe agora

A migration de modelagem, regras puras de vencimento/transição e testes continuam em `apps/api/internal/billing`. Além disso:

- `POST /api/orders` está montado no grupo autenticado do router;
- aceita somente `module_id` e `accept_legal`;
- resolve o usuário pelo `firebase_uid` sincronizado;
- exige módulo ativo com `exam_date`;
- preserva a data oficial como calendário em `America/Recife` antes de calcular expiração;
- lê o preço do servidor e exige exatamente um plano ativo enquanto não existir vínculo de oferta;
- exige `purchase_terms` + `privacy_policy` ativos;
- cria `purchase_orders` como `pending` e os dois `legal_acceptances` na mesma transação;
- não cria acesso, não chama Asaas e não trata retorno visual como pagamento.

O cliente `internal/billing/asaas.go` está implementado separadamente para sandbox. Usa base `https://api-sandbox.asaas.com/v3`, `access_token`, User-Agent, Checkout hospedado, PIX/cartão e cobrança avulsa. Testes com `httptest` cobrem rota/headers/payload, centavos→decimal, validação antecipada e não vazamento do corpo de erro do provedor. Nenhuma credencial foi adicionada.

**Ponto crítico antes de migration/deploy:** a migration de billing desta branch usa número `000022`, enquanto o histórico real de produção informado pelo proprietário já chegou a versões posteriores e possui outros usos/conflitos de numeração. Consultar a linha canônica/schema vivo, reconciliar e renumerar com cuidado; não aplicar o arquivo desta branch cegamente. Há também controle de Single Active Login relatado em produção, mas não localizado na autenticação Firebase examinada nesta frente: reconciliar, preservar e testar ao integrar. O novo texto legal não implementa esse bloqueio.

## Verificações e seus limites

- CI web #118 SUCCESS para o último visual funcional aprovado.
- API CI #10 SUCCESS no endpoint de pedido + correção de data.
- API CI #11 SUCCESS no cliente Asaas sandbox.
- API CI #12 SUCCESS nos testes contratuais do cliente.
- API CI #13 foi disparado para `6f21f754...`; conferir conclusão antes de usar como novo baseline funcional.
- Nenhum teste desta sessão atingiu PostgreSQL de produção ou Asaas real. `httptest` valida contrato local do cliente, não credencial/sandbox externo.
- Nenhuma migration foi aplicada e nenhum deploy/revisão Cloud Run foi criado nesta sessão.
- Local/browser mobile não foi usado nesta sessão; não declarar instalação/login/end-to-end validados por estes commits.

Comandos do frontend, se a frente visual voltar a ser alterada:

```bash
cd apps/web
npm ci
npm run validate:assets
npm run validate:quiz
npm run lint
npm run build
```

Para API, o workflow atual executa teste HTTP selecionado, `go test ./internal/billing -count=1` e `go build ./cmd/api`.

## Operação no próximo chat

1. Ler `AGENTS.md`, este handoff e `docs/billing-legal-status.md`; conferir branch, HEAD e CI #13.
2. Não refazer itens visuais aprovados.
3. Antes de migration ou oferta por módulo, obter a sequência canônica/schema real de produção. O repositório/branch base histórica não basta para inferir isso.
4. Ao ligar Asaas, não colocar segredo no frontend/repo, não manter transação DB aberta durante rede externa e não usar callback como confirmação financeira.
5. Fazer a tarefa, verificar, atualizar `docs/visual-refresh-tasks.md`, status/handoff e enviar checkpoint. Em docs-only, informar o último CI funcional validado.
6. Não depender de execução em segundo plano; o trabalho avança durante as sessões.

## Documentos relacionados

- `docs/visual-refresh-tasks.md` — pedidos e pendências desta frente.
- `docs/visual-refresh-release-status.md` — gates curtos de release.
- `docs/ui-professional-status.md` — cobertura da revisão de UI.
- `docs/billing-legal-status.md` / `docs/billing-legal-asaas.md` — fluxo comercial.
- `docs/brand-reference-assets.md`, `docs/brand-icons-release.md`, `docs/hu-brasil-card-image.md` — marca, ícones e imagem aprovada, com prompt/origem.
- `docs/installation-and-account-help.md`, `docs/public-preparations.md`, `docs/home-reference-refresh.md` — rotas públicas e decisões.
- `docs/visual-refresh-audio-assets.md` — efeitos aprovados e gates.
- `docs/infra-handoff.md`, `docs/app-handoff.md` — outras frentes; comparar com estado vivo antes de release.
