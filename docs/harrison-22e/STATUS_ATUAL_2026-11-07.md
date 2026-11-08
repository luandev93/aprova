> **Checkpoint da continuação — 07/11/2026:** a branch passou a incluir a marcação e desmarcação de **leitura integral de parte concluída**, com persistência individual em `user_lesson_progress`, barra horizontal e acesso restrito por módulo/curso/usuário. O leitor também passou a vincular legendas adjacentes e remotas usando apenas identificadores e textos presentes na fonte. Auditoria conservadora dos quatro ZIPs: **1.926 figuras**, até **1.794 associações textuais seguras candidatas** (1.729 adjacentes e únicas, 45 adjacentes mesmo com repetição de identificador, 20 únicas porém distantes), **132 casos reservados à revisão editorial**. O resultado não substitui a revisão visual e médica nem a homologação real. Foi criado `docs/harrison-22e/RELATORIO_VINCULO_FIGURAS_LEGENDAS.md` e incorporado teste de classificação sintética das legendas no CI. **Progresso permanece 5/8 (62,5%)**, pois os três marcos de homologação real, E2E visual e revisão editorial/direitos não foram concluídos. Módulo/curso seguem inativos/não publicados, sem deploy ou migração de produção.

> **Atualização técnica posterior — 07/11/2026:** implementação da leitura paginada na API (450 linhas por requisição), pesquisa integral no servidor, renderização compartilhada de 1.926 referências de figuras, tela responsiva do aluno em `/harrison-22e`, navegação entre partes e retomada persistida pela migration **000030**. O acesso ao aluno exige `user_modules`, módulo ativo e curso publicado; **nenhum desses estados foi ativado em produção**. Testes em PostgreSQL sintético/descartável passaram; a homologação visual com os quatro ZIPs reais continua pendente. Com a integração adicional, o marco 4 está mais completo, mas o progresso permanece **5/8**, pois os marcos 6–8 exigem testes reais e revisão editorial. O índice de 505 capítulos pode ser reproduzido por `scripts/harrison22e_chapter_index.py`, sem inferir limites do corpo.

# Harrison 22E — checkpoint atual da missão

Data: 2026-11-07. Repositório privado `luandev93/aprova`, branch `feat/harrison-22e-ava-staging-2026-11-07` criada da base `content/pmpe-harrison-section-i-complete`.

## Progresso por marcos — 5/8 (62,5%)

| Marco | Situação | Evidência |
|---|---|---|
| 1. Inspecionar arquitetura e isolar branch | Concluído | Go/chi/pgx, Next 16, Firebase, PostgreSQL; branch isolada |
| 2. Receber as quatro remessas | Concluído | 4 ZIPs; 20 Markdown/partes |
| 3. Auditar integridade do acervo | Concluído para estrutura | 505 capítulos indexados 1–505 e 1.926 PNG válidos |
| 4. Preparar integração sem publicação | Implementado | migration 000029, importador idempotente, prévia admin e mídia privada em quatro pacotes |
| 5. Testes automatizados e regressão | Aprovado em CI | Go/TypeScript, Postgres descartável, teste sintético sem alterar progresso |
| 6. Importar os quatro arquivos reais em homologação | **Pendente** | Banco de homologação não provisionado nesta missão; nenhum conteúdo foi publicado |
| 7. Validar UI/controle de acesso/progresso E2E | **Pendente** | Testes reais em execução com usuários sintéticos são necessários |
| 8. Revisão editorial/médica/direitos | **Pendente** | Legendas, tradução, segmentação, autorização de reprodução/distribuição |

**Percentual por oito marcos de peso igual; não reflete páginas revisadas nem prontidão para produção.**

## Estado de conteúdo e mídia

- Pacote 1: Partes 01, 05, 07, 15, 17; 157 capítulos, 467 figuras.
- Pacote 2: Partes 03, 06, 12, 14, 20; 116 capítulos, 535 figuras.
- Pacote 3: Partes 02, 08, 09, 13, 16, 18, 19; 125 capítulos, 473 figuras.
- Pacote 4: Partes 04, 10, 11; 107 capítulos, 451 figuras.
- Todos os PNGs referenciados existem e foram decodificados. Sem duplicatas SHA-256 de imagens.
- O capítulo 170 foi confirmado; grafia `Capitulo 170` sem acento e auditor corrigido.
- Caso de nome especial `fig_22-1_p195_2.png` corrigido na regex do backend/frontend.
- Legendas: **108 figuras sem correspondência no padrão estrito de negrito**, devendo ser revisadas; isso não comprova ausência de legenda.
- Limites dos textos de 505 capítulos ainda não foram verificados; o importador oferece 20 leituras integrais de parte, sem criar 505 aulas artificiais.
- Nenhuma questão/gabarito fictício inserido.

## Segurança e andamento técnico

- Módulo `harrison-22e` inativo e curso `harrison-22e-medicina` não publicado em schema de teste.
- Endpoints da prévia ficam em `/api/admin/harrison-22e/` sob `adminOnly`, e PNGs são buscados de arquivos montados read-only, sem pasta pública.
- As 4 fontes não foram enviadas ao GitHub. Somente inventários e código.
- Workflow validado: https://github.com/luandev93/aprova/actions/runs/42409986637
- Histórico de aluno, tentativas e progresso pré-existentes não alterados pela missão. Integridade provada em cenário sintético do CI, ainda sem E2E real.
- Nenhum deploy e nenhuma migration em produção.

## Próxima execução técnica

A próxima ação verificável é `docs/harrison-22e/HOMOLOGACAO_4_PARTES.md`: preparar banco isolado de staging; montar os quatro ZIPs privados; importar os 20 arquivos originais; comprovar navegação, permissões e persistência; conservar curso desligado. Em paralelo, revisão editorial dos 505 limites, 108 legendas triadas, tradução e licença de uso/distribuição antes de liberação.

Documentos de fonte: `INVENTARIO_COMPLETO_4_PARTES.md`, `content/harrison-22e/manifests/packages-01-04-ledger.json`. Direito autoral da McGraw Hill: https://www.mheducation.com/about-us/policy-center/permissions.html
