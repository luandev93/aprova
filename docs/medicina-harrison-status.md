# APROVA — Medicina Harrison
## Status persistente do projeto

Última atualização: 2026-10-25  
Branch: `content/medicina-harrison-brightspace`  
Repositório: `luandev93/aprova`  
Status: **Inventário estrutural das 20 partes e índice de capítulos extraído; auditoria de títulos pendente**  
Produção: **intocada; nenhum deploy executado ou autorizado**

## Fonte canônica
- `Harrison’s Principles of Internal Medicine 22E.pdf`, 22ª edição (2025), 4.273 páginas físicas.
- Sumário impresso: páginas físicas 7–18 do PDF.
- 20 partes identificadas; `content/medicina-harrison/manifest.json` mapeia IDs MH-01 a MH-20 e faixas de capítulos.
- `content/medicina-harrison/chapter-index.json` contém 505 capítulos do sumário. Validação atual: 0 capítulos ausentes; 0 sem página impressa. Sequência 1–505 completa na extração automática; ainda é necessária auditoria amostral dos títulos.
- Os campos `printed_page` e `toc_pdf_page` são distintos. O primeiro é a página impressa do capítulo; o segundo é a página física do PDF onde o item aparece no sumário.
- Atlas, vídeos e conteúdo online suplementar foram listados separadamente no PDF e não estão automaticamente incluídos nas 20 partes impressas.

## Progresso
- [x] Branch exclusiva.
- [x] Identificação das 20 partes.
- [x] Mapeamento das faixas de capítulos por parte.
- [x] Extração dos 505 capítulos do sumário.
- [ ] Auditar títulos e hierarquia do índice.
- [ ] Inventariar seções internas, figuras, tabelas e páginas físicas.
- [ ] Pipeline de extração e limpeza.
- [ ] Material didático original e revisão médica/linguística.
- [ ] Módulo independente e navegação.
- [ ] Controle de acesso administrativo e testes.
- [ ] Auditoria de conteúdo, imagens, responsividade, segurança e regressões.
- [ ] Autorização expressa para release manual.

**Marcos concluídos: 4 de 11 (36%).** Indicador de marcos, não de páginas ou aulas prontas. Nenhuma aula foi contabilizada como concluída.

## Auditoria inicial do APROVA
- Catálogo de estudo: `apps/web/src/app/courses/page.tsx`.
- Painel de liberação por módulo/aluno: `apps/web/src/app/admin/access/page.tsx`.
- Navegação principal: `apps/web/src/components/app-shell.tsx`.
- API de cursos: `apps/api/internal/httpserver/courses.go`.
- Cliente de administração: `apps/web/src/lib/admin-api.ts`.
- Antes de integrar, rastrear a autorização no endpoint de cursos publicados e nas rotas de estudo; ocultar links na UI não é controle de segurança suficiente.
- Nenhum arquivo de frontend, API ou banco foi alterado.

## Plano e restrições
1. Auditar o índice e mapear capítulos, seções e páginas.
2. Catalogar imagens e tabelas com contexto e localização.
3. Limpar paginação/OCR sem apagar números clinicamente significativos.
4. Produzir sínteses e aulas autorais em português brasileiro, distinguindo fonte original de atualizações externas.
5. Reutilizar imagens somente após verificar qualidade, contexto e direitos/licenças.
6. Integrar “Medicina Harrison” como módulo separado no menu existente, fechado por padrão.
7. Testar acesso autorizado e negado, responsividade e regressões.
8. Não alterar produção nem fazer deploy automático; release somente após autorização expressa.

## Continuidade
- Todas as alterações Harrison ficam em `content/medicina-harrison-brightspace`.
- `content/livro-enfermagem-brightspace` é outro projeto; não alterar.
- Cada commit deste projeto atualiza este arquivo.
- Ao retomar, ler este status, `manifest.json`, `chapter-index.json` e o histórico da branch.

## Registro
- 2026-10-25 — Plano inicial persistente.
- 2026-10-25 — Mapeamento das 20 partes.
- 2026-10-25 — Índice extraído das páginas físicas 7–18 do sumário; validação atual 505/505, 0 ausentes. Próximo passo: auditoria dos títulos e rastreamento do gate de acesso.
