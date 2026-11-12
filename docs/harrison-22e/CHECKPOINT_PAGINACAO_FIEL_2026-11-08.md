# Harrison 22E — checkpoint de paginação fiel ao Markdown

**Data:** 08/11/2026. **Repositório:** `luandev93/aprova` (branch `feat/harrison-22e-ava-staging-2026-11-07`).

## Problema comprovado nas fontes originais

A paginação antiga dividia cada leitura em blocos fixos de 450 linhas, sem respeitar os limites Markdown. Auditoria independente, em **leitura somente**, dos quatro ZIPs fornecidos pelo usuário encontrou:

| Verificação | Paginação anterior | Paginação revisada |
|---|---:|---:|
| Partes originais verificadas | 20 | 20 |
| Linhas de texto reunidas | 396.999 | 396.999 |
| Páginas de leitura | 893 | 893 |
| Pontos de corte entre páginas | 873 | 873 |
| Cortes dentro de tabelas Markdown | 22 | **0** |
| Cortes entre linhas de texto não vazias | 627 | **0** |
| Cortes rígidos forçados (sem limite de parágrafo próximo) | — | **0** |
| Maior janela de leitura | 450 | **465** linhas |
| Reconstrução literal dos 20 textos por junção das janelas | — | **PASS** |

Os números são resultados de inspeção local dos arquivos originais do usuário, **não** métricas extraídas de uma implantação em produção. O relatório JSON reproduzível foi gerado separadamente no ambiente desta conversa como `Harrison22E_QA_paginacao_segura_2026-11-08.json`; nenhum texto integral ou imagem original foi enviado ao GitHub.

## Alterações na branch

- `harrison22e_reader.go`: calcula cortes determinísticos próximo das 450 linhas, procurando um limite de parágrafo a até 60 linhas e evitando separar imagem e legenda adjacente; só usa divisão rígida quando estritamente necessária.
- `harrison22e_reader_test.go`: testes de reconstrução sem perda/duplicação, tabelas contínuas, imagem e legenda na mesma página, limite máximo de janela, pesquisa e diferença entre contagem dinâmica e o teto fixo de linhas.
- `harrison22e_preview.go` e `harrison22e_student.go`: convertem uma linha localizada pela pesquisa na página dinâmica correta, em vez de fazer divisão inteira por 450.
- `harrison22e_position.go`: calcula o número real de páginas ao recuperar e gravar o último ponto de leitura; impede salvar número de página inexistente.
- A estrutura de dados e o histórico dos demais cursos permanecem inalterados.

## Restrições e próximos critérios de aceite

1. **PostgreSQL com os quatro ZIPs reais em staging institucional** ainda não executado: o ambiente local não disponibilizou os executáveis do servidor PostgreSQL. O teste sintético isolado no GitHub continua válido, mas não substitui o teste com fonte real.
2. **Interface Next.js em execução com Firebase, usuário sintético e as 1.926 imagens originais** ainda precisa de homologação real em desktop/celular. Renderização estática offline não substitui esse aceite.
3. **505 limites de capítulo** e a **fila de 133 figuras** permanecem para revisão editorial/médica. O índice 1–505 é bibliográfico e não é anúncio de 505 aulas prontas.
4. **Permissões e direitos autorais:** manter todo o acervo privado, sem distribuição pública. Conteúdo original não versionado no GitHub. Não publicar, conceder acesso a estudantes, executar migration/deploy em produção nem alterar progresso existente sem autorização escrita.

**Progresso de marcos permanece 5/8 (62,5%)**; a melhoria de leitura integra marcos já existentes, sem validar artificialmente a homologação pendente.
