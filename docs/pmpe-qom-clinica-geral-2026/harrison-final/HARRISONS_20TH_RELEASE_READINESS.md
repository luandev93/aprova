# APROVA — Harrison's 20th | preparação para PMPE

Checkpoint: 07/11/2026  
Origem: `content/pmpe-harrison-section-i-complete`  
Branch de trabalho: `prep/pmpe-harrisons-20th-2026-11-07`  
**Estado: estrutura em validação; NÃO IMPORTADO / NÃO PUBLICADO.**

## Identidade e destino corretos

- Nome de exibição solicitado: **Harrison's 20th**.
- Fonte: **Harrison's Principles of Internal Medicine — Self-Assessment and Board Review, 20th Edition (2021)**, não a obra teórica da 22ª edição.
- Público previsto: inscritos no curso **PMPE QOM — Médico, cargo 402**, com liberação administrativa. Um arquivo de configuração não substitui checagem de matrícula e autorização no backend.
- Tipo de material: questões clínicas adaptadas e comentadas, a apresentar como **aula/revisão interativa do curso PMPE**, sem confundir este banco com as aulas teóricas da 22ª edição.

## Inventário preservado

- Dez seções; **1.281 IDs distintos** no corpus Harrison, distribuídos como I 156, II 95, III 286, IV 171, V 95, VI 46, VII 118, VIII 95, IX 123 e X 96.
- **57 lotes JSON ativos** em `docs/pmpe-qom-clinica-geral-2026/harrison-final/BATCH_*.json`.
- `BATCH_030_KEEP_SECTION_VI.json` é um agregado **substituído**: não importar junto das duas partes menores.
- Adesão editorial registrada: **917 EDITAL_CE + 13 TRANSVERSAL + 351 BONUS**, que não significa publicação nem aprovação.
- Status atual dos lotes: `PREPARED_QA`, que o importador específico grava inativo com revisão pendente. Preservar todos os itens e os IDs.

## Figuras e imagens: preservar o vínculo, sem inventar arquivos

- A auditoria da **20ª edição** contém **119 referências explícitas a figuras** nas seções I–IX. O banco adaptado foi avaliado quanto à autossuficiência de descrições textuais (`TEXT_SUBSTITUTE_VALIDATED`). A seção X foi conferida separadamente.
- O vínculo figura→ID está em `docs/pmpe-qom-clinica-geral-2026/HARRISON_FIGURE_AUDIT.md` e agora no mapa estruturado `content/pmpe-qom-clinica-geral-2026/harrisons-20th/figure-media-map.json` (119 entradas, caminhos de binários nulos até verificação/licença). Não confundir esse inventário com o pacote `imagens/parte_XX` da **22ª edição**, que pertence a outra branch e outra obra.
- Não há confirmação de binários de figuras da **20ª edição** já publicados em `apps/web/public` nesta branch. Não declarar que as imagens carregam no aplicativo por existir uma menção no Markdown.
- Nenhuma imagem original protegida deve ser distribuída sem autorização pertinente. Para figuras indispensáveis, providenciar ilustração original aprovada ou licença, registrar caminho e associação ao source_id, então testar carregamento real e texto alternativo.
- O preflight rejeita referências explícitas a imagens externas, ausentes ou fora de `apps/web/public/`. O relatório de `explicit_image_paths` igual a zero **não prova** que as imagens visuais estejam no produto; apenas informa que os lotes atuais não têm caminhos de mídia embutidos.

## Alterações efetivas desta preparação

1. Foi criada a identificação desejada em `content/pmpe-qom-clinica-geral-2026/harrisons-20th/release-profile.json`, com destino PMPE e todos os gates de publicação desativados.
2. Foi adicionado `scripts/harrison_release_preflight.py`, que lê o corpus sem qualquer conexão de banco, valida cobertura dos **1.281 IDs**, lotes, alternativas, editorial-status, associação de figuras e mídia referenciada.
3. Testes sintéticos de regressão foram adicionados em `scripts/test_harrison_release_preflight.py`.
4. A migração `000028_harrison_editorial_import.up.sql` foi ajustada para **preservar o default `MEDIO` dos fluxos legados**. O importador dedicado já define `difficulty=NULL` explicitamente, sem inventar classificação para questões Harrison.
5. O workflow `validate-harrison-import.yml` foi ampliado para rodar preflight e testes e verificar o default legado em PostgreSQL efêmero, **sem deploy**.

Comando reprodutível:

```bash
python3 -m unittest discover -s scripts -p 'test_harrison_release_preflight.py' -v
python3 scripts/harrison_release_preflight.py --output /tmp/harrison-20th-preflight.json
# Só retorna exit code 0 com TODAS as aprovações, atualmente deliberadamente falsas:
python3 scripts/harrison_release_preflight.py --require-release-ready
```

O sucesso do preflight normal indica somente **consistência estrutural** e **não equivale a autorização de publicação**.

## Para fechar o release de modo seguro

1. Concluir a revisão de fidelidade de conteúdo contra a fonte original: o piloto documentado cobre apenas **60/1.281 IDs**; revisar os restantes, rastreando qualquer correção.
2. Julgar e registrar os candidatos semânticos, incluindo os pares pendentes `I-134/VII-28` e `IV-148/IX-28`, sem exclusões automáticas.
3. Consultar `HARRISON_PAIR_REVIEW_2026_11_07.md`: o par I-134/VII-28 ainda tem objetivo clínico sobreposto; IV-148/IX-28 tem operações de reconhecimento distintas, com revisão de fonte ainda necessária.
4. Obter exportação **somente-leitura** do banco publicado, comparar o corpus para evitar duplicações em cursos existentes, e guardar apenas métricas/resultados apropriados fora do Git.
5. Definir e verificar no banco de homologação os IDs reais de curso/disciplinas e o vínculo de acesso ao cargo PMPE. Implementar e testar a tela de aula e a autorização por matrícula/administrador; o perfil editorial **não torna o conteúdo visível automaticamente**.
6. Validar cada mídia que venha a ser associada às questões, conferindo direitos, integridade, correspondência clínica, carregamento, legendas e ausência de links quebrados.
7. Após autorização editorial, executar a CLI segura **somente em staging** para um curso não publicado; testar repetição idempotente, índices, gabaritos, filtros, navegação e controles de acesso. Não usar endpoint CRUD comum, `-replace` nem migrar dados reais sem plano compatível.
8. Checar CI completo e investigar a falha relatada em `TestMockExamAnswerAndSubmit` antes de afirmar que o produto como um todo está pronto.
9. Só promover **após aprovação explícita de release**, com backup/restauração verificados, canário, smoke e preservação integral de matrículas, progressos, tentativas e conteúdos anteriores.

**Não executar publicação, deploy, migração em produção ou ativação de questões apenas por este documento.**
