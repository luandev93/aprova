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

## Aulas-piloto
1. `content/medicina-harrison/lessons/MH-01-CH001-pratica-da-medicina.md` — síntese original do Capítulo 1, objetivos, resumo e 5 questões A–E.
2. `content/medicina-harrison/lessons/MH-01-CH002-promocao-saude-prevencao.md` — síntese original do Capítulo 2, quadro comparativo dos níveis de prevenção, distinção entre rastreamento e prevenção, objetivos e 5 questões A–E.

Manifesto: `content/medicina-harrison/lesson-manifest.json`.
- 2 aulas em estado `draft_review_required`; 10 questões de autoria própria no total.
- Não importadas, não publicadas, sem acesso de alunos.
- Capítulo 1: início físico do PDF na página 44, páginas impressas 1–7.
- Capítulo 2: início físico do PDF na página 51, páginas impressas 8–13.
- Para a aula 2, recomendações e referências externas citadas pela edição devem passar por verificação de atualidade antes de publicação. Não tratar o livro de 2025 como substituto automático de diretrizes vigentes.

## Progresso
- [x] Branch exclusiva.
- [x] Mapear as 20 partes.
- [x] Indexar 505 capítulos.
- [x] Extrair 58 seções e relações hierárquicas.
- [x] Auditar arquitetura inicial de catálogo e permissões.
- [x] Preparar migração isolada do módulo (não executada).
- [x] Redigir duas aulas-piloto autorais com 10 questões A–E.
- [ ] Auditar títulos e hierarquia contra o PDF.
- [ ] Revisar cientificamente as duas aulas e todos os gabaritos.
- [ ] Conferir atualidade de diretrizes na aula de prevenção.
- [ ] Catalogar figuras e tabelas com páginas físicas e direitos/licenças.
- [ ] Definir/testar pipeline de extração e limpeza em lotes.
- [ ] Integrar frontend e validar autorização de acesso no servidor.
- [ ] Auditoria final e autorização expressa para release manual.

**Progresso: 8 de 13 marcos (62%).** Percentual de marcos de preparação/editorial, não de capítulos ou aulas concluídas. As duas aulas continuam como rascunhos pendentes de revisão.

## Arquitetura e controles
- Catálogo: `apps/web/src/app/courses/page.tsx`.
- Painel de acesso: `apps/web/src/app/admin/access/page.tsx`.
- Navegação: `apps/web/src/components/app-shell.tsx`.
- Autorização de cursos no servidor: `apps/api/internal/httpserver/student_modules.go` e `course_study.go` exigem módulo ativo, concessão em `user_modules` e curso publicado.
- Migração proposta: `apps/api/db/migrations/000021_medicina_harrison_module.up.sql` e `.down.sql`; não executada.
- Nenhuma mudança de frontend, handler, banco ou produção foi aplicada.

## Próximos passos
1. Fazer revisão científica e editorial das duas aulas e validar referências de página.
2. Implementar e testar o pipeline para produzir lotes de aulas com rastreabilidade até a fonte.
3. Catalogar figuras/tabelas e seus direitos antes de qualquer reutilização.
4. Prosseguir com os próximos capítulos por lotes e checkpoints verificáveis.
5. Integrar o curso ao APROVA somente após validação e autorização explícita.

## Restrições permanentes
- Trabalhar exclusivamente em `content/medicina-harrison-brightspace`.
- Não alterar `content/livro-enfermagem-brightspace`.
- Não executar deploy ou migração sem autorização.
- Módulo fechado por padrão; acesso apenas por concessão explícita do admin.
- Nenhuma aula é considerada pronta sem revisão verificável.

## Registro
- 2026-10-25 — Inventário das 20 partes e 505 capítulos.
- 2026-10-25 — Hierarquia de 58 seções extraída.
- 2026-10-25 — Aulas-piloto dos Capítulos 1 e 2 redigidas; 10 questões autorais incluídas, ambas pendentes de revisão.
