> **Atualização do painel editorial offline — 08/11/2026:** foi produzido nesta conversa o pacote privado `Harrison22E_painel_revisao_505_capitulos.zip` (SHA-256 `309c0b96009323862e7f8b21c42e2d2a632a9570d0fbc09c036b240d5197db0a`). Contém `index.html`, `fila_505.csv` e instruções. As 505 entradas incluem 294 trechos limitados para revisão e 211 sem trecho candidato; permitem pesquisar, filtrar, registrar decisão editorial, corrigir linha e exportar/reimportar JSON. O HTML não acessa servidores nem altera os quatro ZIPs originais. **Checagem estrutural aprovada:** 505 itens, classes consistentes, nenhum `body_boundary_verified=true`, JavaScript sintaticamente válido e ZIP íntegro. **O navegador automatizado desta sessão bloqueou páginas locais**; portanto, o painel ainda não passou em QA visual real e não é a aplicação APROVA. O ZIP e trechos privados **não foram versionados no GitHub**. Este registro é de preparação editorial, **não** de aprovação médica, conclusão de capítulos ou publicação.

# Harrison 22E — auditoria de inícios dos 505 capítulos

Checkpoint: 08/11/2026. Fonte: quatro ZIPs privados do usuário, conferidos em leitura somente. Branch: `feat/harrison-22e-ava-staging-2026-11-07`.

## Resultado conservador e reproduzível

O algoritmo `scripts/harrison22e_chapter_anchor_audit.py` localiza apenas **possíveis inícios** de capítulos no Markdown, com numeração e similaridade textual. **Nenhum limite foi aprovado nem publicado**, e nenhum conteúdo foi alterado ou dividido.

| Classe | Quantidade | Tratamento |
|---|---:|---|
| `HIGH_CANDIDATE` | **217** | Comparar cabeçalho, autoria e transição do capítulo anterior |
| `REVIEW_CANDIDATE` | **36** | Conferir variantes de tradução e título parcial |
| `NUMBERED_HEADER_REVIEW` | **41** | Cabeçalho numerado curto, único, com quebra de parágrafo; comparar com sumário |
| `NOT_LOCATED` | **211** | Investigar manualmente os limites e a paginação original |
| **Total** | **505** | **0** capítulos com `body_boundary_verified=true` |

O sumário permanece completo de 1 a 505 e cobre as 20 partes. O capítulo **170**, previamente contestado, está presente na Parte 05, com cabeçalho numerado candidato na **linha 36.807** do Markdown, referência bibliográfica na página 1350. O título do corpo foi abreviado pela extração, por isso o registro ficou em `NUMBERED_HEADER_REVIEW`, não em `HIGH_CANDIDATE`. A presença do título não comprova os limites inicial e final do capítulo.

## Priorização editorial

Partes com mais entradas fora da classe de alta correspondência: **05 (70)**, **06 (37)**, **04 (29)**, **02 (28)** e **12 (25)**. A revisão deve confirmar os limites **anterior e posterior**, o vínculo com figuras e tabelas e o título original. O revisor pode rejeitar qualquer sugestão automática.

O relatório completo foi gerado localmente em:
- `Harrison22E_candidatos_limites_505.csv` — 505 entradas com número, parte, página de origem, linha candidata, escore, hash da linha, classe e `body_boundary_verified=false`.
- `Harrison22E_candidatos_limites_505.json` — mesma estrutura e agregações por parte.

Os artefatos locais não contêm o corpo integral protegido e **não foram enviados ao GitHub**. O script reproduzível e seu teste sintético foram adicionados à branch. O CI usa `rapidfuzz==3.14.3` apenas para a auditoria.

## Próximas etapas

1. Validar editorialmente os limites de cada capítulo — **não** importar os 217 candidatos como aulas antes da conferência das transições, pois eles indicam somente o possível início.
2. Comparar com o corpo de origem e a paginação de referência para os **211** casos não localizados.
3. Reaplicar a checagem das **133** figuras em revisão, associando somente legendas verificadas.
4. Realizar a importação dos quatro ZIPs originais no PostgreSQL **isolado**, executar E2E com usuário sintético e navegador real e revisar a autorização de uso/distribuição.

## Estado do produto

Permanecem **5/8 marcos (62,5%)**: fontes, integração técnica e CI avançaram; importação real PostgreSQL, homologação funcional e revisão editorial integral não concluídas. Módulo **inativo**, curso **não publicado**, produção **intocada**. Não foram criadas 505 aulas individuais artificiais.
