# APROVA — tarefas da frente visual/comercial

Branch: `feat/mascote-raposa-visual-refresh`. Atualizado em 06/10/2026. Implementado significa salvo na branch, não publicado em produção. Handoff: `docs/visual-refresh-handoff.md`.

## Pedidos registrados

| Pedido | Estado | Entrega / pendente |
|---|---|---|
| Configurar valores no admin | PARCIAL | Admin planos edita preços em BRL; pedido autenticado já usa preço somente do servidor e falha fechado com oferta ambígua; falta vínculo módulo↔oferta antes do checkout real |
| Termos de aceite por etapa | PARCIAL | Pedido já exige/grava versões ativas de Termos de Compra + Privacidade; documentos completos, primeiro acesso e publicação das versões ainda pendentes |
| Demonstração do produto | IMPLEMENTADO | `/demonstracao`, com sessão ilustrativa; ampliar simulados/diagnóstico depois |
| Tutorial dos campos com imagens | PARCIAL | `/ajuda` explica áreas/controles; faltam capturas reais por tela/campo |
| Expandir profissionalismo das páginas, especialmente home | PARCIAL | Primeiro lote de UI e home entregue; revisão integral/browser ainda pendentes |
| Home fiel à referência, logo fiel, rodapé e menus funcionais | IMPLEMENTADO | Referência aplicada, PublicBrand/raposas originais e destinos funcionais |
| Corrigir fontes ilegíveis | IMPLEMENTADO | Cores explícitas em marca/títulos de páginas públicas claras |
| Cards dos cargos sem poluir a home e detalhes antes de compra | IMPLEMENTADO | Entrada única → 10 preparatórios → detalhes → consulta ao atendimento; compra real pendente |
| Favicon/atalhos com novo logo | IMPLEMENTADO | ICO/SVG/Apple/PWA, manifest/cache versionados; publicação e aparelhos pendentes |
| Anunciar prévia EBSERH/HU Brasil | IMPLEMENTADO | Card → `/concursos/hu-brasil` → demonstração/WhatsApp/fontes |
| Tutorial de instalação na página adequada | IMPLEMENTADO | `/ajuda/instalacao`, ligado à ajuda e rodapés |
| Citar ausência de dois logins simultâneos nos termos | IMPLEMENTADO NA MINUTA | Conta pessoal e uma sessão ativa; cláusula compartilhada com tutorial; termos completos/aceites ainda pendentes |
| Card HU com mesma identidade PMPE | IMPLEMENTADO | `PublicContestCard` único, fotos/azul/seta compartilhados |
| Outra pessoa com jaleco branco; resto do card aprovado | IMPLEMENTADO E APROVADO | Imagem própria em `trilha-hu-brasil.webp`; commit `88506dd`, CI #118 SUCCESS |
| Endpoint autenticado de pedido | IMPLEMENTADO NA BRANCH | `POST /api/orders`: módulo + aceite; preço/versões legais/vencimento definidos no servidor; sem Asaas real e sem deploy |
| Cliente Asaas sandbox | IMPLEMENTADO ISOLADAMENTE | `internal/billing/asaas.go`, Checkout hospedado, PIX/cartão, testes HTTP; ainda não ligado à rota e sem credencial no repo |
| Atualizar tudo para outro chat continuar sem retrabalho | IMPLEMENTADO | Handoff, quadro, status, README e AGENTS; checkpoints atualizados a cada grande alteração |
| Manter branch atualizada a cada grande alteração/tarefa | ORIENTAÇÃO PERMANENTE | Registrar tarefa, implementar/verificar, atualizar docs e enviar checkpoint antes da entrega |

## Backlog ativo

- Criar vínculo canônico módulo/preparatório↔oferta/preço após reconciliar a sequência real de migrations.
- Ligar pedido ao cliente Asaas sandbox, persistir `provider_checkout_id`, depois webhook autenticado/idempotente, liberação automática, remarcação, reembolso/chargeback e testes de banco.
- Termos de Uso/Compra e Política de Privacidade completos; aceite versionado pré-compra, primeiro acesso e atualização aplicável.
- Reconciliação com migrations e Single Active Login da produção antes de integração/deploy.
- Capturas reais do tutorial, revisão das páginas restantes e teste com aluno/conta de teste.
- Sons/skins finais com arquivos, licença e validação; sem habilitar caminhos ausentes.
- Testes browser/mobile/instalação, SMTP real, sandbox Asaas real, canário e smoke test.

Parceiros/afiliados permanecem fora do escopo. Nenhum deploy/migration/importação desta sessão.

## Como manter este quadro

Ao receber um pedido, adicionar uma linha com escopo/estado. Ao concluir ou mudar a prioridade, atualizar resultado, commit funcional/CI quando existente, limitações e próximo passo no handoff. Não marcar tarefa parcial como concluída só porque o código compila. Não armazenar segredos ou informações de alunos.
