# APROVA — Medicina Harrison
## Status persistente do projeto

Última atualização: 2026-10-25  
Branch: `content/medicina-harrison-brightspace`  
Repositório: `luandev93/aprova`  
Status: **Inventário estrutural concluído; duas aulas-piloto redigidas para revisão**  
Produção: **intocada; nenhum deploy ou migração de banco executado**

## Inventário da fonte
- Fonte: `Harrison’s Principles of Internal Medicine 22E.pdf`, 22ª edição (2025), 4.273 páginas físicas.
- Sumário nas páginas físicas 7–18 do PDF.
- 20 partes e 505 capítulos indexados; 58 seções extraídas e relacionadas à hierarquia.
- Arquivos: `manifest.json`, `chapter-index.json`, `section-index.json`.
- Validação estrutural automática: capítulos 1–505 sem lacunas; todos associados a uma parte; vínculos de seção consistentes com a parte. A revisão editorial de títulos ainda está pendente.

## Conteúdo didático — contagem real
- Capítulos com rascunho de aula: **2/505 (0,4%)**.
- Capítulos sem rascunho: **503/505**.
- Aulas revisadas e aprovadas: **0**.
- Aulas publicadas/disponíveis a alunos: **0**.
- Questões autorais em rascunhos: **10**, cinco por aula, alternativas A–E.
- Os marcos de preparação não devem ser confundidos com a cobertura editorial do livro.

## Aulas-piloto
1. `content/medicina-harrison/lessons/MH-01-CH001-pratica-da-medicina.md` — Capítulo 1, “The Practice of Medicine”; páginas impressas 1–7, páginas físicas 44–50.
2. `content/medicina-harrison/lessons/MH-01-CH002-promocao-saude-prevencao.md` — Capítulo 2, “Promoting Good Health”; páginas impressas 8–13, páginas físicas 51–56.

Manifesto: `content/medicina-harrison/lesson-manifest.json`.
Ambas as aulas estão em `draft_review_required`: não importadas, não publicadas e sem acesso de alunos. A aula de prevenção exige conferência de atualidade das diretrizes antes de publicação.

## Progresso por marcos de preparação
- [x] Branch exclusiva.
- [x] Mapear as 20 partes.
- [x] Indexar 505 capítulos.
- [x] Extrair 58 seções e relações hierárquicas.
- [x] Auditar arquitetura inicial de catálogo e permissões.
- [x] Preparar migração isolada do módulo (não executada).
- [x] Redigir duas aulas-piloto autorais com 10 questões A–E.
- [ ] Auditar títulos e hierarquia contra o PDF.
- [ ] Revisar cientificamente as duas aulas e os gabaritos.
- [ ] Conferir atualidade das diretrizes citadas na aula de prevenção.
- [ ] Catalogar figuras e tabelas com páginas físicas e direitos/licenças.
- [ ] Definir/testar pipeline de extração e limpeza em lotes.
- [ ] Integrar frontend e validar autorização no servidor.
- [ ] Auditoria final e autorização expressa para release manual.

**Marcos de preparação: 8 de 13 (62%). Cobertura de aulas: 2 de 505 (0,4%), ainda sem revisão/aprovação.**

## Arquitetura e controles
- Catálogo: `apps/web/src/app/courses/page.tsx`.
- Painel de acesso: `apps/web/src/app/admin/access/page.tsx`.
- Navegação: `apps/web/src/components/app-shell.tsx`.
- Autorização de cursos no servidor: `apps/api/internal/httpserver/student_modules.go` e `course_study.go` exigem módulo ativo, concessão em `user_modules` e curso publicado.
- Migração proposta: `apps/api/db/migrations/000021_medicina_harrison_module.up.sql` e `.down.sql`; não executada.
- Nenhuma mudança de frontend, handler, banco ou produção foi aplicada.

## Próximos passos
1. Validar títulos, seções e referências de páginas contra o PDF.
2. Revisar cientificamente as duas aulas e questões; verificar diretrizes atuais quando aplicável.
3. Implementar e testar pipeline de produção editorial por lotes.
4. Avançar para capítulos seguintes e atualizar contagens em cada checkpoint.
5. Catalogar figuras/tabelas e direitos antes de qualquer reutilização.
6. Integrar/publicar somente após validação e autorização expressa.

## Restrições permanentes
- Trabalhar exclusivamente em `content/medicina-harrison-brightspace`.
- Não alterar `content/livro-enfermagem-brightspace`.
- Não executar deploy ou migração sem autorização.
- Módulo fechado por padrão; acesso apenas por concessão explícita do admin.
- Nenhuma aula é considerada pronta sem revisão verificável.

## Registro
- 2026-10-25 — Inventário das 20 partes e 505 capítulos.
- 2026-10-25 — Hierarquia de 58 seções extraída.
- 2026-10-25 — Duas aulas-piloto redigidas; 10 questões autorais incluídas, revisão pendente.
