# APROVA — revisão profissional da interface

Branch: `feat/mascote-raposa-visual-refresh`. Atualização: 2026-10-06.

Ponto de retomada: docs/visual-refresh-handoff.md. Pedidos: docs/visual-refresh-tasks.md. Último commit funcional: 88506dd; CI web #118 SUCCESS.

Preservar visual azul e raposa. O usuário pediu esboço antes/depois da home pública; seções comerciais propostas não equivalem a checkout implementado.

## Primeiro lote

- Home do aluno: próximo passo de estudo, ajuda contextual, contexto de módulo, progresso antes do catálogo, consulta/falha/recuperação, proteção contra respostas antigas e troca de conta.
- Menu público único, com acesso móvel a ajuda e demonstração.
- AppShell: ajuda, rótulos de ações, rota atual, skip link, drawer móvel com foco contido, Escape, restauração e fundo inert.
- Cursos, matérias e módulos: carregamento distinto do vazio, erro com nova tentativa, navegação real.
- Perfil e simulados: cabeçalhos compartilhados; fluxos preservados.
- AppForm: dono da validação dos formulários existentes, constraints preservadas, erro inline e foco; textareas com altura mínima e rolagem.
- Planos: criação e edição de preço em BRL, validação, bloqueio de duplicidade, confirmação de exclusão e tabela responsiva. Asaas/ofertas ainda não conectados.
- Demonstração: aula, questão e resultado interativos fictícios, sem gravar na conta.
- Ajuda: índice, instruções por controle/área e atualização. Imagens ainda pendentes.
- DESIGN.md, UX-CONTRACT.md e premium-ui.json estabelecem continuidade.

## Cobertura

| Área | Ainda necessário |
|---|---|
| Home do aluno | Browser com conta de teste, API e canário |
| Home pública | Referência visual aplicada, rodapé e links reais; revisão browser e páginas jurídicas pendentes |
| Ajuda | Capturas de cada tela/campo; busca; revisão com aluno |
| Demonstração | Ampliar exemplos de simulados e diagnóstico |
| Cursos/matérias/módulos | Teste integrado de navegação e leitura |
| Sala de estudo/questões | Auditoria específica de persistência e recuperação |
| Simulados | Configuração, relógio, submissão e retomada |
| Perfil | Upload, senha e recuperação |
| Admin planos | Vínculo de preço por oferta/módulo e Asaas |
| Demais admins | Revisão detalhada de campos, listas e permissões |
| Compra e aceites | docs/billing-legal-status.md |

## Verificação

Premium strict: 0 findings. Lint: 0 erros, 1 warning legado de imagem no perfil. TypeScript PASS. Quiz PASS (1000/1000). Build local PASS. Validação de assets local PASS após materializar o ícone de suporte; CI #118 também PASS. O checkout desta sessão continua parcial; confirmar o repositório completo ao retomar.

Browser local indisponível (Chromium ausente). Não declarar responsividade, foco ou fluxos autenticados como validados em runtime. CI e canário continuam obrigatórios. Nenhuma migration ou mudança de tráfego em produção. Revisão integral de todas as páginas ainda em andamento.

Home pública atualizada conforme imagem enviada: composição compacta, lockup público reconstruído, fundo e banners ilustrativos, benefícios e rodapé com rotas existentes. Ver docs/home-reference-refresh.md.

Identidade: primeira raposa original na home/demo/locais que usam FoxRunningMark, terceira pose na ajuda; novo esboço de A no PublicBrand compartilhado. Arquivos originais preservados. Ver docs/brand-reference-assets.md.

Catálogo público: entrada única na home, 10 cards e 10 páginas de detalhe, conforme cursos publicados no print de Admin. Consulta via atendimento; compra automática ainda depende da frente billing. Contraste de títulos e marca fixado explicitamente. Ver docs/public-preparations.md.

Favicon e atalhos: nova geometria em ICO/SVG, Apple 180px, PWA 192/512px e maskable na área segura; cache versionado com limpeza restrita aos caches antigos do APROVA. Card HU Brasil e página de prévia com WhatsApp, demonstração e fontes. Lint sem erros (warning legado no perfil), build/TypeScript PASS, assets PASS após materializar o binário de suporte, auditoria strict sem findings. Validados formatos, dimensões, círculo seguro maskable e ativação do service worker preservando caches de outros serviços. Conferência em dispositivos reais continua pendente. Ver docs/brand-icons-release.md.

Tutorial de instalação em /ajuda/instalacao para Android/iPhone/computador, com entrada na ajuda e rodapés. Minuta /termos-de-uso com conta pessoal e uma sessão por vez; sem gate fictício de aceite. HU Brasil agora reutiliza PublicContestCard com PMPE e o mesmo banner fotográfico. Ver docs/installation-and-account-help.md.

Card HU Brasil: imagem própria com outra profissional de jaleco branco, pose com pasta e mesma identidade fotográfica azul. Demais características do card preservadas. Ver docs/hu-brasil-card-image.md.
