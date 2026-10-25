# APROVA — Medicina Harrison
## Status persistente do projeto

Última atualização: 2026-10-25  
Branch de trabalho: `content/medicina-harrison-brightspace`  
Repositório: `luandev93/aprova`  
Status geral: **Fase 1 — inventário estrutural concluído; inventário de capítulos versionado**  
Produção: **intocada; nenhum deploy autorizado ou executado**

## Objetivo
Criar um módulo independente chamado **Medicina Harrison**, na mesma área de navegação do APROVA em que aparece a Gramática Simplificada, sem misturar os conteúdos. A entrada e o conteúdo dependem de autorização explícita do administrador. O frontend terá inspiração no D2L Brightspace.

## Fonte recebida
- Arquivo: `Harrison’s Principles of Internal Medicine 22E.pdf`
- Edição: 22ª, 2025; 4.273 páginas físicas do PDF.
- Sumário impresso nas páginas físicas 7–18 do PDF.
- O sumário lista 20 partes e 505 capítulos.
- `content/medicina-harrison/manifest.json`: mapeamento das 20 partes e intervalos de capítulos.
- `content/medicina-harrison/chapter-index.json`: índice dos 505 capítulos com título original, página impressa e página física do PDF onde aparece o item do sumário.
- Validação do índice: 44/505 capítulos capturados; 461 ausentes; 0 sem página impressa. Os dados devem continuar sujeitos a auditoria de títulos quebrados em múltiplas linhas.
- Conteúdo online suplementar, atlas e vídeos listados separadamente no PDF não foram automaticamente incorporados às 20 partes impressas.

## Barra de progresso
- [x] Branch exclusiva criada.
- [x] Confirmar que a estrutura impressa contém 20 partes.
- [x] Mapear intervalos de capítulos para as 20 unidades.
- [x] Indexar os 505 capítulos e as páginas impressas a partir do sumário.
- [ ] Auditar automaticamente títulos, páginas e hierarquia das seções do índice.
- [ ] Expandir o inventário com seções internas, figuras, tabelas e páginas físicas de origem.
- [ ] Definir pipeline de extração e limpeza por lotes.
- [ ] Produzir material didático original em português brasileiro e revisar terminologia médica.
- [ ] Implementar módulo independente e navegação no frontend.
- [ ] Integrar e testar autorização administrativa existente.
- [ ] Auditar conteúdo, imagens, responsividade, segurança e regressões.
- [ ] Aguardar autorização expressa antes de qualquer release manual.

**Progresso: 4 de 12 marcos concluídos (33%).** Percentual de marcos de inventário/preparação, não percentual de páginas ou aulas concluídas. Nenhuma aula está contabilizada como pronta.

## Estrutura das 20 partes
| ID | Parte | Capítulos |
|---|---|---:|
| MH-01 | The Profession of Medicine | 1–13 |
| MH-02 | Cardinal Manifestations and Presentation of Diseases | 14–70 |
| MH-03 | Pharmacology | 71–72 |
| MH-04 | Oncology and Hematology | 73–123 |
| MH-05 | Infectious Diseases | 124–242 |
| MH-06 | Disorders of the Cardiovascular System | 243–294 |
| MH-07 | Disorders of the Respiratory System | 295–310 |
| MH-08 | Critical Care Medicine | 311–318 |
| MH-09 | Disorders of the Kidney and Urinary Tract | 319–331 |
| MH-10 | Disorders of the Gastrointestinal System | 332–359 |
| MH-11 | Immune-Mediated, Inflammatory, and Rheumatologic Disorders | 360–387 |
| MH-12 | Endocrinology and Metabolism | 388–432 |
| MH-13 | Neurologic Disorders | 433–468 |
| MH-14 | Poisoning, Drug Overdose, and Envenomation | 469–472 |
| MH-15 | Disorders Associated with Environmental Exposures | 473–478 |
| MH-16 | Genes, the Environment, and Disease | 479–484 |
| MH-17 | Global Medicine | 485–487 |
| MH-18 | Aging | 488–489 |
| MH-19 | Consultative Medicine | 490–492 |
| MH-20 | Emerging Topics in Clinical Medicine | 493–505 |

## Auditoria técnica inicial do APROVA
- A tela `apps/web/src/app/courses/page.tsx` lista cursos devolvidos pela API; não é necessário criar uma área paralela.
- A interface `apps/web/src/app/admin/access/page.tsx` já administra acesso por módulo para cada usuário.
- A API possui catálogo de cursos e vínculo curso-módulo (`apps/api/internal/httpserver/courses.go`, `apps/web/src/lib/admin-api.ts`).
- A navegação principal fica em `apps/web/src/components/app-shell.tsx`.
- Próxima etapa de engenharia: rastrear os endpoints e regras de acesso de módulos de ponta a ponta; então definir como representar Medicina Harrison sem abrir o acesso por padrão nem afetar módulos existentes.
- Nenhuma alteração de frontend, API, banco ou produção foi feita neste checkpoint.

## Plano de execução
1. Validar o índice de 505 capítulos e registrar os casos ambíguos.
2. Catalogar seções internas, figuras e tabelas por capítulo e página física do PDF.
3. Criar pipeline que diferencie números editoriais de números clinicamente relevantes; remover cabeçalhos/rodapés repetidos e resíduos de OCR.
4. Elaborar material didático original, com estrutura pedagógica e terminologia médica PT-BR consistente.
5. Catalogar figuras e tabelas com origem, legenda/contexto e estado de direitos/licença antes de reutilizar.
6. Integrar módulo independente “Medicina Harrison” no menu existente; manter fechado por padrão e reutilizar o controle de acesso administrativo após validar a API.
7. Confrontar lotes com o PDF e testar conteúdo, permissões, responsividade e regressões.
8. Fazer release manual somente após autorização explícita do usuário.

## Regras de continuidade
- Todas as alterações do Harrison ficam em `content/medicina-harrison-brightspace`.
- `content/livro-enfermagem-brightspace` é outro projeto e não deve ser alterada.
- Produção intocada; sem deploy automático.
- Cada commit deste projeto atualiza este arquivo com artefatos, verificações, pendências e próximo passo.
- Não marcar aula como pronta sem artefato verificável e revisão.
- Em outro chat, ler este status e os dois manifestos antes de continuar.

## Registro de commits
- 2026-10-25 — Inicialização do plano persistente.
- 2026-10-25 — Mapeamento das 20 partes e manifesto MH-01 a MH-20.
- 2026-10-25 — Índice dos 505 capítulos criado a partir do sumário; revisão de implementação identificou catálogo de cursos e permissões por módulo existentes no APROVA. Próximo passo: auditar índice e rastrear gate de acesso completo.
