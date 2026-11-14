# APROVA — contrato de interface

## Product context

Alunos brasileiros estudando concursos, pt-BR, celular e desktop. Meta de acessibilidade: WCAG 2.2 AA. Interface utiliza calendário gregoriano; datas de prova são date-only, horários de estudo usam a configuração local já existente.

## Business-context sources

| Escopo | Fonte | Natureza | Revisão |
|---|---|---|---|
| Fluxo de estudo e marca | docs/visual-refresh-home-mascot-ux.md | Decisões de produto | 2026-10-06 |
| Compra, prazo e aceite | docs/billing-legal-asaas.md | Regra comercial mantida | 2026-10-06 |
| Acesso e módulos | apps/web/src/lib/student-api.ts; apps/api/internal/httpserver | Contrato de API e implementação | 2026-10-06 |
| Admin temporário | apps/web/src/app/admin/layout.tsx | Implementação existente; não substitui autorização do servidor | 2026-10-06 |

## Visual contract

`DESIGN.md` documenta a identidade; `apps/web/src/app/globals.css` é a fonte dos tokens. Tema claro/escuro no app, apresentação clara nas rotas públicas. Não alterar regras de acesso por motivos visuais.

## Canonical UI Map

| Capability | Canonical owner | Source of truth | Allowed variants | Verification |
|---|---|---|---|---|
| Form | apps/web/src/components/app-form.tsx; planos com validação monetária explícita | Regras API existentes | create / edit | Validação browser e lint |
| Scrollbar | apps/web/src/app/globals.css | DESIGN.md e CSS | global / cores forçadas | Estilo computado e browser |
| CRUD | apps/web/src/lib/admin-api.ts | API do admin | Confirmação pessimista / permanecer na lista | Fluxo com API simulada; integração real pendente |
| Select/Listbox | select nativo existente nas páginas de simulados | Campos e opções atuais da API | popup do sistema permitido | Teclado e mobile; revisão específica pendente |
| Date | Datas ISO existentes na API; exibição pt-BR | modules.exam_date | date-only | Testes do cálculo em billing |

Não há seleção em massa ou toast no lote. Mensagens usam `ResourceState` ou região inline acessível; não criar um provedor duplicado.

## Component behavior

- `PageHeading`: título único da página, descrição e link Como usar.
- `PublicNavigation`: links visíveis no desktop; disclosure nativo com todos os destinos no celular.
- `AppShell`: menu móvel com Escape, foco contido e restauração; página atual identificada.
- `ModuleSelector`: grupo de botões com estado pressionado, não tablist sem navegação de setas.
- `ResourceState`: consulta indeterminada, falha com nova tentativa, vazio com próximo passo.

## Dataset navigation

Cursos e matérias não possuem filtro novo neste lote. Seleção de módulo é uma preferência pessoal, persistida por UID em armazenamento local; não é um filtro público ou compartilhável de URL. Tabela de planos preserva a lista e oferece rolagem horizontal identificada.

## Flow ledger

| Ação | Pending | Sucesso | Falha | Foco | Fonte |
|---|---|---|---|---|---|
| Trocar módulo | Ocultar dados do contexto anterior | Mostrar somente resultado da chave atual | Tentar novamente | Preservar seleção | student-api.ts |
| Criar/editar plano | Bloquear duplicidade | Anunciar e recarregar lista | Preservar campos | Primeiro campo inválido ou Nome após salvar | admin-api.ts |
| Ativar/desativar | Esperar backend | Anunciar e recarregar | Erro inline | Preservar controle | admin-api.ts |
| Excluir plano | ConfirmDialog | Anunciar após backend | Erro inline | Restauração do diálogo existente | admin-api.ts |
| Navegar demo | Sem operação externa | Mostrar etapa e resultado fictício | Não aplicável | Preservar botão ativado | study-demo.tsx |

## Async and resilience

`useResource` é proprietário de consultas read-only; chave inclui conta/contexto, efeitos ignoram respostas obsoletas ou após desmontagem. Limite de espera de 25s exibe erro e permite nova tentativa. Não cancela necessariamente o transporte, mas invalida os resultados. Não usar para pagamentos/mutações. Sem fila offline de escritas.

Backend continua responsável por acesso. Mudanças de preço são pessimistas. Checkout ainda não ligado a planos; interface não pode anunciar que uma edição já alterou uma cobrança real.

## Validation

Planos: `noValidate`, validação explícita, labels, texto de ajuda, aria-invalid e foco no campo com erro; valor monetário convertido em centavos. Formulários existentes usam AppForm, que mantém as restrições nativas e apresenta erros inline localizados, associa aria-describedby e foca o primeiro campo inválido, sem bubbles do navegador. Textareas têm altura mínima de 120px e rolagem própria.

## Overlays and feedback

Dialog nativo compartilhado; ação destrutiva separada e com nome do objeto. Drawer móvel do app é modal; cabeçalho e conteúdo ficam inert enquanto aberto. Menu público é disclosure não modal. Sem confirmação extra em alterações reversíveis de preço.

## Migration status

Ledger: `docs/ui-professional-status.md`. Primeiro lote: home pública e do aluno, navegação compartilhada, listas de cursos/matérias, cabeçalhos perfil/simulados, admin de planos, ajuda e demonstração. Revisão profunda de sala de estudo, simulados, perfil e demais admins é rastreada separadamente. Não declarar a migração integral concluída.

## Verification

Lint, Next typegen, TypeScript, build e scripts de assets/quiz. Auditoria estática premium e verificação browser de desktop/celular, foco, disclosure e demo. Dados do dashboard e admin só em fixture local quando não há conta de teste; autenticação e backend reais continuam exigindo canário. Não publicar produção neste lote.

## Catálogo público

Home → preparatórios → detalhe → consulta ao atendimento. public-catalog.ts possui os 10 metadados fornecidos pelo proprietário, sem preços ou autorização. Lista estática: revisar quando publicação mudar. Compra posterior deve usar oferta e preço do backend, aceite versionado e checkout; a consulta atual abre WhatsApp e não cria pedido.

## Instalação e condições da conta

Ajuda → tutorial de instalação → instruções por dispositivo; rodapés oferecem o mesmo destino. A regra de sessão única é decisão expressa do proprietário em 06/10/2026, documentada em docs/installation-and-account-help.md e docs/billing-legal-asaas.md. platform-use-terms.ts é a fonte única da cláusula compartilhada com a minuta pública; não há aceite local ou publicação em legal_documents. A integração técnica de sessões deve ser reconciliada com a implementação de produção antes de release.

## Harrison 22E — liberação administrativa (12/11/2026)

Fonte de negócio: solicitação de preparação do Harrison 22E; API `access.go`,
`harrison22e_student.go` e `harrison22e_position.go`.

- `/admin/access` é o proprietário da concessão/revogação por usuário. O estado salvo
  aparece em texto; alterações pendentes exigem confirmação pelo ConfirmDialog.
- O Harrison inativo pode receber uma permissão preparada. A leitura continua
  dependendo de módulo ativo e curso publicado. Nenhuma aprovação médica é inferida.
- AppShell mostra o link somente para concessão válida com curso publicado;
  revalida ao navegar, receber foco e a cada 15 segundos. A API nega imediatamente
  pedidos posteriores à revogação, incluindo imagem privada e URL direta.
- Concessão e revogação não apagam posição, conclusão, respostas ou histórico.
  Oferta, pedido e checkout não são meios de liberar o Harrison 22E.
- Teste de navegador: `apps/web/scripts/test-harrison22e-homolog.cjs`, somente
  Firebase e URLs de teste fixadas. Relatórios excluem tokens e conteúdo licenciado.


### Revisão técnica Harrison 22E — 12/11/2026

Salvar permissões preserva vencimento, origem e data de concessões que continuam
marcadas, inclusive de outros cursos. O painel envia o conjunto originalmente
carregado; divergência concorrente retorna 409 sem mutação e orienta atualizar.
Falha na gravação fecha a confirmação para tornar o erro inline acessível.
O menu vincula a permissão ao UID e oculta o item após 10s sem resposta; uma
resposta antiga não restaura uma permissão expirada ou de outra conta.
Listas numéricas do leitor preservam o valor de cada item, inclusive saltos e
reinícios presentes na fonte, sem renumerar instruções clínicas.

Trocar a parte invalida respostas antigas de posição/busca/salto. Escritas de
bookmark são sequenciais e verificam o UID antes de executar, para impedir
recuo por respostas fora de ordem ou gravação após troca de conta.

Figuras com janela editorial dependem da verificação do original antes de
exibir. Fonte divergente produz estado indisponível e não volta à composição
incorreta. A janela preserva os pixels existentes; não comprova integridade
contra a obra paginada nem aprovação médica/editorial.

### Acabamento de leitura Harrison's 22E — 14/11/2026

- No leitor do aluno, o painel "Conteúdo" e o índice de capítulos nascem recolhidos; no celular,
  escolher um capítulo fecha o painel antes de posicionar a leitura.
- A âncora usa a linha global da fonte e um `data-line` por bloco. O servidor
  devolve `start_line` e prefere o cabeçalho explícito `### <número> ...`;
  sem cabeçalho, mantém o fallback pela página impressa e informa que a
  localização é aproximada.
- Busca textual e salto de capítulo compartilham o mesmo posicionamento, com
  `scroll-margin-top` para não ficar sob o topbar e destaque do capítulo ativo.
- O corpo usa 16px, entrelinha ampla, largura de 78ch e parágrafos/listas
  justificados com hifenização automática. Tabelas e legendas permanecem
  alinhadas à esquerda.
- Marcadores `_`, `*`, `**` e `~~` da fonte são interpretados; underscores de
  URL e campos em branco não são removidos. `<br>` continua allowlisted.
- O ícone instalável é um tile full-bleed da marca com maskable separado; a
  marca crua não deve voltar ao manifest. Cache do service worker versionado.
- O leitor do admin reutiliza o mesmo renderer; a correção de lint do preview
  não altera permissões nem publicação.
