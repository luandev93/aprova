# APROVA — Medicina Harrison
## Status persistente do projeto

Última atualização: 2026-10-25  
Branch: `content/medicina-harrison-brightspace`  
Repositório: `luandev93/aprova`  
Status: **Inventário estrutural hierárquico concluído; auditoria editorial de títulos pendente**  
Produção: **intocada; nenhum deploy executado ou autorizado**

## Fonte e inventário
- Fonte canônica: `Harrison’s Principles of Internal Medicine 22E.pdf`, 22ª edição (2025), 4.273 páginas físicas.
- Sumário impresso: páginas físicas 7–18 do PDF.
- 20 partes e 505 capítulos indexados.
- `content/medicina-harrison/manifest.json`: mapa das 20 partes e faixas de capítulos.
- `content/medicina-harrison/chapter-index.json`: títulos originais, páginas impressas, página do sumário no PDF e atribuição por parte/seção.
- `content/medicina-harrison/section-index.json`: 58 seções identificadas, com ID estável e intervalo de capítulos.
- Validação automática desta etapa: 505/505 capítulos associados a uma parte; 58 seções extraídas; 65 capítulos sem seção explícita no sumário (esperado em partes sem subdivisão ou itens não agrupados). Nenhum capítulo ausente na sequência 1–505.
- A extração é estrutural, não uma revisão editorial final; títulos de seções e capítulos ainda requerem conferência amostral contra o PDF.

## Progresso
- [x] Branch exclusiva criada.
- [x] Identificar 20 partes.
- [x] Mapear intervalos de capítulos.
- [x] Extrair e validar sequência dos 505 capítulos.
- [x] Auditar arquitetura inicial de catálogo e permissões.
- [x] Preparar migração isolada para registrar o módulo (não executada).
- [x] Extrair 58 seções e relacionar capítulos à hierarquia do sumário.
- [ ] Auditar títulos, limites e hierarquia contra o PDF.
- [ ] Catalogar figuras e tabelas por capítulo/página física.
- [ ] Definir e testar pipeline de extração e limpeza.
- [ ] Produzir aulas originais e revisar terminologia médica PT-BR.
- [ ] Integrar frontend e validar acesso autorizado/negado.
- [ ] Auditar conteúdo, imagens, responsividade, segurança e regressões.
- [ ] Aguardar autorização expressa para release manual.

**Progresso: 7 de 13 marcos (54%).** Percentual dos marcos de preparação/infraestrutura, não de páginas ou aulas concluídas. Nenhuma aula foi contabilizada como pronta.

## Arquitetura de acesso verificada
- Catálogo de cursos: `apps/web/src/app/courses/page.tsx`.
- Painel de liberação por módulo/usuário: `apps/web/src/app/admin/access/page.tsx`.
- Navegação principal: `apps/web/src/components/app-shell.tsx`.
- `apps/api/internal/httpserver/student_modules.go` lista somente módulos ativos concedidos via `user_modules`.
- `apps/api/internal/httpserver/course_study.go` restringe listagem/leitura por módulo, concessão ao usuário e publicação do curso.
- Migração proposta: `apps/api/db/migrations/000021_medicina_harrison_module.up.sql` e `.down.sql`. Apenas registra o módulo; não foi executada, não cria curso/aulas e não concede acesso a ninguém.
- Nenhuma alteração de frontend, handler de API ou banco foi aplicada; nenhum deploy foi executado.

## Próximas etapas
1. Conferir por amostragem os títulos de capítulos e seções e corrigir qualquer artefato de extração.
2. Catalogar figuras/tabelas e localizar suas páginas físicas por capítulo; não presumir que toda imagem do livro possa ser redistribuída.
3. Criar pipeline de extração em lotes, limpando paginação e cabeçalhos sem remover números clínicos, doses ou unidades.
4. Produzir material didático autoral em português brasileiro, objetivos, quadros comparativos e exercícios próprios.
5. Integrar ao catálogo existente quando o primeiro lote editorial estiver validado, com acesso fechado por padrão.
6. Testar autorização no servidor, navegação, responsividade e regressões.
7. Release manual somente com autorização expressa.

## Regras de continuidade
- Trabalhar exclusivamente em `content/medicina-harrison-brightspace`.
- `content/livro-enfermagem-brightspace` é outro projeto e não deve ser alterada.
- Produção intocada; sem deploy automático.
- Cada commit Harrison atualiza este arquivo.
- Ao retomar, ler este status, os três arquivos de inventário e o histórico da branch.

## Registro
- 2026-10-25 — Plano persistente e manifesto inicial.
- 2026-10-25 — Índice dos 505 capítulos extraído do sumário.
- 2026-10-25 — Auditoria inicial da navegação, catálogo e gate de acesso.
- 2026-10-25 — Hierarquia do sumário enriquecida: 58 seções extraídas e capítulo associado a parte/seção; pendente revisão editorial dos títulos.
