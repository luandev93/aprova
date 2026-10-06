# APROVA — tarefas da frente visual/comercial

Branch: `feat/mascote-raposa-visual-refresh`. Atualizado em 06/10/2026. Implementado significa salvo na branch, não publicado em produção. Handoff: `docs/visual-refresh-handoff.md`.

## Pedidos registrados

| Pedido | Estado | Entrega / pendente |
|---|---|---|
| Configurar valores no admin | IMPLEMENTADO NA BRANCH | Planos editam preço em BRL e a seção **Oferta por preparatório** vincula cada módulo a um plano/preço canônico no servidor; Web CI #120 SUCCESS; migration/deploy ainda pendentes |
| Termos de aceite por etapa | PARCIAL | Pedido exige/grava versões ativas de Termos de Compra + Privacidade; documentos completos, primeiro acesso e publicação das versões ainda pendentes |
| Demonstração do produto | IMPLEMENTADO | `/demonstracao`, com sessão ilustrativa; ampliar simulados/diagnóstico depois |
| Tutorial dos campos com imagens | PARCIAL | `/ajuda` explica áreas/controles; faltam capturas reais por tela/campo |
| Expandir profissionalismo das páginas, especialmente home | PARCIAL | Primeiro lote de UI e home entregue; revisão integral/browser ainda pendentes |
| Home fiel à referência, logo fiel, rodapé e menus funcionais | IMPLEMENTADO | Referência aplicada, PublicBrand/raposas originais e destinos funcionais |
| Corrigir fontes ilegíveis | IMPLEMENTADO | Cores explícitas em marca/títulos de páginas públicas claras |
| Cards dos cargos sem poluir a home e detalhes antes de compra | IMPLEMENTADO | Entrada única → 10 preparatórios → detalhes → consulta ao atendimento; compra pública real ainda não liberada |
| Favicon/atalhos com novo logo | IMPLEMENTADO | ICO/SVG/Apple/PWA, manifest/cache versionados; publicação e aparelhos pendentes |
| Anunciar prévia EBSERH/HU Brasil | IMPLEMENTADO | Card → `/concursos/hu-brasil` → demonstração/WhatsApp/fontes |
| Tutorial de instalação na página adequada | IMPLEMENTADO | `/ajuda/instalacao`, ligado à ajuda e rodapés |
| Citar ausência de dois logins simultâneos nos termos | IMPLEMENTADO NA MINUTA | Conta pessoal e uma sessão ativa; cláusula compartilhada com tutorial; termos completos/aceites ainda pendentes |
| Card HU com mesma identidade PMPE | IMPLEMENTADO | `PublicContestCard` único, fotos/azul/seta compartilhados |
| Outra pessoa com jaleco branco; resto do card aprovado | IMPLEMENTADO E APROVADO | Imagem própria em `trilha-hu-brasil.webp`; commit `88506dd`, CI #118 SUCCESS |
| Endpoint autenticado de pedido | IMPLEMENTADO NA BRANCH | `POST /api/orders`: módulo + aceite; preço vem da oferta canônica do preparatório, versões legais/vencimento definidos no servidor; sem deploy |
| Cliente Asaas sandbox | IMPLEMENTADO NA BRANCH | Checkout hospedado, PIX/cartão, `access_token`, URL segura e testes locais; nenhuma credencial no repo |
| Checkout por pedido | IMPLEMENTADO NA BRANCH | `POST /api/orders/{orderID}/checkout`; claim atômico e estado `not_started/creating/ready/failed` evitam duplicidade concorrente; reutiliza Checkout pronto |
| Webhook Asaas | IMPLEMENTADO NA BRANCH | `POST /api/webhooks/asaas`, `asaas-access-token`, idempotência por `event.id`, `CHECKOUT_PAID` concede acesso; API CI #33 SUCCESS |
| Oferta canônica por preparatório | IMPLEMENTADO NA BRANCH | `module_offers`, `/api/admin/offers` e UI em `/admin/plans`; API CI #36/#38 e Web CI #120 SUCCESS |
| Atualizar tudo para outro chat continuar sem retrabalho | IMPLEMENTADO | Handoff/quadro/status/AGENTS mantidos; checkpoints registrados a cada grande alteração |
| Manter branch atualizada a cada grande alteração/tarefa | ORIENTAÇÃO PERMANENTE | Registrar tarefa, implementar/verificar, atualizar docs e enviar checkpoint antes da entrega |

## Backlog ativo

- Reconciliar a sequência/schema real de produção antes de renumerar/aplicar a migration de billing; branch histórica não é fonte canônica suficiente.
- Adicionar testes de integração PostgreSQL para pedido, oferta, claim concorrente de checkout, idempotência do webhook e concessão/revogação de acesso.
- Validar no Asaas sandbox/API como associar de forma inequívoca a cobrança gerada pelo Checkout ao pedido local antes de automatizar reembolso/chargeback; depois revogar somente acesso cujo `source_order_id` pertença ao pedido afetado.
- Termos de Uso/Compra e Política de Privacidade completos; aceite versionado pré-compra, primeiro acesso e atualização aplicável.
- Reconciliação do Single Active Login da produção antes de integração/deploy.
- Smoke test Asaas sandbox real com segredos em ambiente/secret manager; callback nunca confirma pagamento.
- Capturas reais do tutorial, revisão das páginas restantes e teste com aluno/conta de teste.
- Sons/skins finais com arquivos, licença e validação; sem habilitar caminhos ausentes.
- Testes browser/mobile/instalação, SMTP real, canário e smoke test.

Parceiros/afiliados permanecem fora do escopo. **Nenhum deploy, migration ou chamada real ao Asaas nesta sessão.**

## Como manter este quadro

Ao receber um pedido, adicionar uma linha com escopo/estado. Ao concluir ou mudar a prioridade, atualizar resultado, commit funcional/CI quando existente, limitações e próximo passo no handoff. Não marcar tarefa parcial como concluída só porque o código compila. Não armazenar segredos ou informações de alunos.
