# APROVA — Medicina Harrison
## Status persistente do projeto

Última atualização: 2026-10-25  
Branch: `content/medicina-harrison-brightspace`  
Repositório: `luandev93/aprova`  
Status: **Inventário inicial concluído; migração isolada de módulo preparada, ainda não executada**  
Produção: **intocada; nenhum deploy executado ou autorizado**

## Fonte canônica e inventário
- `Harrison’s Principles of Internal Medicine 22E.pdf`, 22ª edição (2025), 4.273 páginas físicas.
- Sumário impresso nas páginas físicas 7–18 do PDF.
- 20 partes mapeadas em `content/medicina-harrison/manifest.json`.
- `content/medicina-harrison/chapter-index.json` lista 505 capítulos numerados de 1 a 505, com página impressa e página física do PDF onde aparece o item do sumário.
- Conteúdo suplementar online, atlas e vídeos não foram incorporados automaticamente às 20 partes impressas.
- O índice foi extraído automaticamente; títulos e hierarquia ainda precisam de auditoria editorial.

## Progresso
- [x] Branch exclusiva criada.
- [x] Identificar as 20 partes.
- [x] Mapear faixas de capítulos.
- [x] Extrair índice de 505 capítulos.
- [x] Auditar arquitetura inicial do catálogo e permissões.
- [x] Criar migração isolada para registrar o módulo Medicina Harrison.
- [ ] Validar títulos e hierarquia do sumário.
- [ ] Inventariar seções internas, figuras e tabelas.
- [ ] Definir/testar pipeline de extração e limpeza.
- [ ] Produzir aulas originais e revisar terminologia médica PT-BR.
- [ ] Integrar frontend e validar acesso autorizado/negado.
- [ ] Auditar conteúdo, imagens, responsividade, segurança e regressões.
- [ ] Solicitar autorização antes de release manual.

**Progresso: 6 de 13 marcos (46%).** Percentual de preparação/infraestrutura, não de páginas ou aulas concluídas. Nenhuma aula foi contabilizada como pronta.

## Arquitetura de acesso observada
- Catálogo de cursos: `apps/web/src/app/courses/page.tsx`.
- Liberação administrativa por módulo/usuário: `apps/web/src/app/admin/access/page.tsx`.
- Navegação principal: `apps/web/src/components/app-shell.tsx`.
- `apps/api/internal/httpserver/student_modules.go` lista somente módulos ativos concedidos via `user_modules`.
- `apps/api/internal/httpserver/course_study.go` restringe listagem/leitura por módulo, concessão ao usuário e publicação do curso.
- Caminho preferido: reutilizar o gate existente, registrar o módulo `medicina-harrison`, exigir concessão explícita no painel admin e manter o curso não publicado até haver conteúdo revisado. Ocultar apenas um link não será considerado segurança.
- Migração criada: `apps/api/db/migrations/000021_medicina_harrison_module.up.sql` e `.down.sql`. Ela só registra o módulo; não cria curso publicado, aulas, permissões nem executa migração no banco.
- Nenhum frontend ou handler de API foi alterado e nenhum deploy foi executado.

## Próximas etapas
1. Auditar títulos e hierarquia do índice e inventariar seções internas.
2. Catalogar figuras e tabelas com localização e contexto.
3. Preparar pipeline que remova cabeçalhos/rodapés/números de página sem eliminar números clínicos.
4. Produzir sínteses didáticas originais, objetivos de aprendizagem e exercícios próprios.
5. Integrar o curso ao catálogo quando houver conteúdo validado, usando o módulo com acesso fechado por padrão.
6. Testar permissões, conteúdo, responsividade e regressões.
7. Release apenas manual, após autorização expressa.

## Isolamento e continuidade
- Todo o trabalho Harrison fica em `content/medicina-harrison-brightspace`.
- `content/livro-enfermagem-brightspace` é projeto distinto e não deve ser alterado.
- Não alterar produção nem fazer deploy automático.
- Cada commit Harrison atualiza este arquivo.
- Ao retomar, ler este status, `manifest.json`, `chapter-index.json` e histórico da branch.

## Registro de commits
- 2026-10-25 — Plano inicial persistente.
- 2026-10-25 — Manifesto das 20 partes.
- 2026-10-25 — Índice dos 505 capítulos extraído do sumário.
- 2026-10-25 — Auditoria inicial de navegação, catálogo e gate de acesso; migração de módulo adicionada, ainda não executada.
