# APROVA — tarefas da frente visual/comercial

Branch: `feat/mascote-raposa-visual-refresh`. Atualizado em 06/10/2026. Implementado significa salvo na branch, não publicado em produção. Handoff: `docs/visual-refresh-handoff.md`.

## Pedidos registrados

| Pedido | Estado | Entrega / pendente |
|---|---|---|
| Configurar valores no admin | PARCIAL | Admin planos edita preços em BRL; falta vincular oferta/pedido/checkout |
| Termos de aceite por etapa | PARCIAL | Fluxo definido e minuta de sessão única; documentos completos e registro dos aceites pendentes |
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
| Atualizar tudo para outro chat continuar sem retrabalho | IMPLEMENTADO | Handoff, quadro, status, README e AGENTS; commit de documentação posterior ao último funcional |
| Manter branch atualizada a cada grande alteração/tarefa | ORIENTAÇÃO PERMANENTE | Registrar tarefa, implementar/verificar, atualizar docs e enviar checkpoint antes da entrega |

## Backlog ativo

- Pedido/checkout Asaas, webhook, liberação automática, vencimento em 30 dias após prova, remarcação, reembolso/chargeback e testes.
- Termos de Uso/Compra e Política de Privacidade completos; aceite versionado pré-compra, primeiro acesso e atualização aplicável.
- Reconciliação com migrations e Single Active Login da produção antes de integração/deploy.
- Capturas reais do tutorial, revisão das páginas restantes e teste com aluno/conta de teste.
- Sons/skins finais com arquivos, licença e validação; sem habilitar caminhos ausentes.
- Testes browser/mobile/instalação, SMTP real, canário e smoke test.

Parceiros/afiliados permanecem fora do escopo. Nenhum deploy/migration/importação desta sessão.

## Como manter este quadro

Ao receber um pedido, adicionar uma linha com escopo/estado. Ao concluir ou mudar a prioridade, atualizar resultado, commit funcional/CI quando existente, limitações e próximo passo no handoff. Não marcar tarefa parcial como concluída só porque o código compila. Não armazenar segredos ou informações de alunos.
