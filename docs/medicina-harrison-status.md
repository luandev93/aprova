# APROVA — Medicina Harrison
## Status persistente do projeto

Última atualização: 2026-10-25  
Branch de trabalho: `content/medicina-harrison-brightspace`  
Repositório: `luandev93/aprova`  
Status geral: **Fase 1 concluída: inventário das 20 partes do livro mapeado**  
Produção: **intocada; nenhum deploy autorizado ou executado**

## Objetivo
Criar um módulo independente chamado **Medicina Harrison**, na mesma área de navegação do APROVA em que aparece a Gramática Simplificada, sem misturar os conteúdos. A entrada e o conteúdo devem depender de autorização explícita do administrador. O frontend terá inspiração no D2L Brightspace.

## Fonte recebida
- Arquivo: `Harrison’s Principles of Internal Medicine 22E.pdf`
- Edição: 22ª, 2025.
- Extensão: 4.273 páginas físicas do PDF.
- O sumário impresso está nas páginas físicas 7–18 do PDF.
- **Resultado do inventário:** o sumário contém exatamente 20 partes (`PART 1` a `PART 20`), alinhando-se à referência do usuário a 20 seções/unidades.
- Mapeamento de intervalos de capítulos registrado em `content/medicina-harrison/manifest.json`. Os intervalos são números de capítulos do livro, não páginas físicas do PDF.
- O livro também lista conteúdo online suplementar, atlas e vídeos; isso não foi automaticamente incluído nas 20 partes impressas.

## Barra de progresso
- [x] Criar branch específica do projeto.
- [x] Inspecionar o PDF e mapear as 20 partes e seus intervalos de capítulos.
- [x] Criar manifesto inicial versionado com IDs estáveis MH-01 a MH-20.
- [ ] Expandir o inventário para todos os capítulos, títulos originais e páginas impressas.
- [ ] Catalogar figuras, tabelas e páginas físicas do PDF.
- [ ] Definir pipeline de extração e limpeza por lotes.
- [ ] Produzir material didático original em português brasileiro e revisar terminologia médica.
- [ ] Implementar módulo independente, navegação e experiência AVA.
- [ ] Integrar e testar autorização administrativa existente.
- [ ] Auditar conteúdo, imagens, responsividade, segurança e regressões.
- [ ] Aguardar autorização expressa antes de qualquer release manual.

**Progresso atual: 3 de 11 marcos concluídos (27%).** Percentual de marcos de preparação, não percentual de páginas, capítulos ou aulas finalizados. Nenhuma aula está contabilizada como pronta.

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

## Plano de execução
1. **Inventário detalhado:** conferir todos os capítulos, títulos, seções internas e páginas impressas; manter separadas página impressa e página física do PDF.
2. **Manifesto editorial:** registrar unidade, capítulo, origem, páginas físicas, figuras/tabelas associadas, estado editorial e checagens.
3. **Extração:** processar em lotes; remover números de página soltos, cabeçalhos/rodapés repetidos e artefatos de OCR. Não remover números com significado clínico, farmacológico, matemático ou classificatório.
4. **Edição didática:** criar explicações e sínteses originais, objetivos de aprendizagem, quadros comparativos e atividades próprias. Distinguir conteúdo da fonte de atualizações externas.
5. **Imagens:** catalogar figuras, diagramas e tabelas com localização e contexto. Não redistribuir o livro integralmente ou suas imagens sem verificar os direitos/licenças necessários.
6. **Integração:** módulo isolado “Medicina Harrison”, no menu existente, acesso fechado por padrão e autorização do administrador. Reutilizar a implementação de permissões existente depois de inspecioná-la.
7. **Validação:** confrontar cada lote com o PDF, revisar terminologia PT-BR, números/unidades/doses, figuras e coerência clínica; testar permissões e regressões.
8. **Release:** somente manual, após autorização expressa do usuário. Não executar deploy automaticamente.

## Regras de segurança e continuidade
- Todas as alterações deste trabalho ficam em `content/medicina-harrison-brightspace`.
- A branch `content/livro-enfermagem-brightspace` é outro projeto e não deve ser usada nem modificada neste trabalho.
- Não alterar a produção nem executar deploy sem autorização expressa.
- Não conceder acesso por padrão; testar cenários com e sem permissão.
- Cada commit deste projeto deve atualizar este arquivo com data, artefatos, verificações, pendências e próximo passo.
- Não marcar conteúdo como concluído sem artefato verificável.
- Ao retomar em outro chat, ler primeiro este arquivo e o manifesto, depois conferir o histórico da branch.

## Registro de commits
- 2026-10-25 — Inicialização do plano persistente. Nenhum conteúdo de aula foi contabilizado.
- 2026-10-25 — Inventário estrutural concluído: 20 partes identificadas no sumário; manifesto MH-01 a MH-20 adicionado. Próximo passo: inventário detalhado de capítulos, títulos e páginas.
