# APROVA — Medicina Harrison
## Status persistente do projeto

Última atualização: 2026-10-25  
Branch de trabalho: `content/medicina-harrison-brightspace`  
Repositório: `luandev93/aprova`  
Status geral: **Inventário das 20 partes e índice dos capítulos em validação**  
Produção: **intocada; nenhum deploy autorizado ou executado**

## Objetivo
Criar o módulo independente **Medicina Harrison**, na mesma área de navegação do APROVA onde aparece a Gramática Simplificada, sem misturar conteúdos. A entrada e o conteúdo dependerão de autorização explícita do administrador. Frontend inspirado no D2L Brightspace.

## Fonte canônica
- `Harrison’s Principles of Internal Medicine 22E.pdf`, 22ª edição (2025), 4.273 páginas físicas.
- Sumário impresso nas páginas físicas 7–18 do PDF.
- 20 partes identificadas; intervalos por parte em `content/medicina-harrison/manifest.json`.
- Índice de capítulos em `content/medicina-harrison/chapter-index.json`.
- Validação do índice nesta revisão: 362/505 capítulos capturados; 143 capítulos ausentes; 0 sem página impressa. A extração ainda tem lacunas e precisa ser corrigida antes de tratar o índice como completo.
- Páginas impressas e páginas físicas do PDF são campos distintos.
- Conteúdo suplementar online, atlas e vídeos permanecem fora do escopo das 20 partes impressas até decisão explícita.

## Barra de progresso
- [x] Branch exclusiva criada.
- [x] Confirmar as 20 partes.
- [x] Mapear intervalos de capítulos das 20 unidades.
- [ ] Extrair índice de 505 capítulos e páginas impressas.
- [ ] Revisar títulos e hierarquia do sumário.
- [ ] Catalogar seções internas, figuras e tabelas com páginas físicas.
- [ ] Definir e testar pipeline de extração/limpeza.
- [ ] Criar aulas autorais e revisar terminologia médica PT-BR.
- [ ] Implementar módulo e navegação independentes.
- [ ] Integrar e testar autorização administrativa.
- [ ] Executar auditoria de conteúdo, imagens, acessibilidade, responsividade e regressões.
- [ ] Aguardar autorização expressa para release manual.

**Progresso: 3 de 11 marcos de preparação concluídos (27%).** Não representa páginas ou aulas finalizadas. Nenhuma aula contabilizada como pronta.

## Estrutura das 20 partes
Consulte `content/medicina-harrison/manifest.json` para IDs MH-01 a MH-20 e intervalos de capítulos.

## Auditoria inicial da implementação APROVA
- `apps/web/src/app/courses/page.tsx`: catálogo de cursos para o aluno.
- `apps/web/src/app/admin/access/page.tsx`: painel existente de liberação de acesso por módulo e usuário.
- `apps/web/src/components/app-shell.tsx`: navegação principal.
- `apps/api/internal/httpserver/courses.go` e `apps/web/src/lib/admin-api.ts`: catálogo de cursos e vínculo curso-módulo.
- Antes de integrar, rastrear o endpoint de catálogo publicado e a verificação de acesso do lado do servidor. Não confiar apenas em ocultar links na interface.
- Nenhum arquivo de frontend, API ou banco foi alterado até este checkpoint.

## Regras de execução
1. Validar índice e títulos do sumário.
2. Catalogar seções internas, figuras e tabelas por capítulo e página física.
3. Limpar números de página e cabeçalhos/rodapés sem apagar doses, valores, unidades ou classificações clínicas.
4. Criar sínteses didáticas originais e atividades próprias; distinguir o livro de eventuais atualizações externas.
5. Reutilizar imagens apenas após verificar qualidade, contexto e direitos/licença.
6. Integrar “Medicina Harrison” como módulo independente no menu existente, fechado por padrão.
7. Testar permissões, responsividade, conteúdo e regressões.
8. Fazer release apenas manualmente, após autorização expressa.

## Continuidade e isolamento
- Todas as alterações Harrison ficam em `content/medicina-harrison-brightspace`.
- `content/livro-enfermagem-brightspace` é outro projeto e não deve ser alterada.
- Produção intocada; sem deploy automático.
- Cada commit deste projeto atualiza este status.
- Ao retomar em outro chat, ler este arquivo, `manifest.json`, `chapter-index.json` e o histórico da branch.

## Registro de commits
- 2026-10-25 — Plano persistente inicial.
- 2026-10-25 — Mapeamento das 20 partes e manifesto MH-01 a MH-20.
- 2026-10-25 — Revisão do parser do sumário: índice de capítulos gerado; validação automática 362/505, 143 ausentes e 0 sem página impressa. Próximo passo: revisar títulos/hierarquia e rastrear gate de acesso completo.
