# APROVA · Harrison 22E — navegação por referência dos 505 capítulos

**Data:** 10/11/2026. **Branch:** `feat/harrison-22e-ava-staging-2026-11-07`.

## Entrega executada

O sumário de 505 capítulos agora é **navegável** em `/harrison-22e` (leitor do aluno) e `/admin/harrison-22e` (prévia restrita do editor). Cada título abre a **região aproximada de leitura** correspondente à página do PDF original, mesmo que o capítulo ainda não tenha sido aprovado/segmentado em aula individual.

- O endpoint `GET /api/student/harrison-22e/lessons/{lessonID}?chapter=N` exige usuário autenticado, acesso individual ao módulo **ativo**, curso **publicado** e associação do capítulo à mesma disciplina da leitura. O leitor administrativo exige a autenticação de administrador existente.
- O cálculo usa a referência PDF e marcadores de página impressa no Markdown; offset PDF/impresso **42**, pré-rolagem conservadora de **100 linhas** antes do marcador da página anterior ou **200 linhas** antes do marcador da mesma página. Na falta de ambos, retorna o início do corpo daquela parte.
- Toda resposta identifica `approximate=true`; **não inventa limites de capítulo, aprova aulas ou cria conteúdo**. A busca, a paginação e a retomada continuam no padrão anterior, com armazenamento por usuário em staging.
- Os controles no índice foram convertidos em botões com rótulo acessível. Apenas partes com uma leitura cadastrada oferecem o salto. O clique do aluno também persiste a posição em sua leitura existente.

## Auditoria dos arquivos originais: 505/505 destinos navegáveis

Executada localmente, em modo leitura, sobre os **quatro ZIPs originais**. O relatório integral está no artefato de conversa `Harrison22E_QA_navegacao_505_2026-11-10.json`, SHA-256 `7c443b3143e20b56a22fca57e2dc90eea8688941080409c382262ea91ddd70fd`.

| Base do salto | Capítulos |
|---|---:|
| Marcador da página impressa anterior | 483 |
| Marcador da própria página com margem de segurança | 21 |
| Início da parte como alternativa | 1 |
| **Total** | **505** |

**Validação cruzada:** entre os **217** capítulos com cabeçalhos de alta correspondência textual, **217** pontos de salto ficaram antes do cabeçalho, sempre na mesma página de leitura ou na página imediatamente anterior. Distância entre destino e candidato: máximo **349 linhas**, mediana **139 linhas**. Nenhuma fonte foi alterada.

Esses números comprovam apenas a **navegação bibliográfica aproximada**, não que os 505 capítulos tenham sido delimitados corretamente. As 20 leituras integrais, 505 entradas de sumário e 1.926 imagens continuam sendo o conteúdo do módulo.

## Testes de segurança e integração

A branch passou no GitHub Actions no workflow [#42813374048](https://github.com/luandev93/aprova/actions/runs/42813374048): jobs `audit-and-api` e `frontend-types` aprovados. Os testes sintéticos de PostgreSQL cobrem consulta autorizada, bloqueio de acesso antes da publicação, recusa de capítulo estranho à disciplina, rejeição de número inválido, margens dos marcadores e preservação da fonte.

## Estado e próximos marcos

**Marcos gerais: 5/8 (62,5%).** Continuam pendentes:
1. Importar os quatro ZIPs **reais** num banco PostgreSQL de homologação isolado. O banco local continua indisponível; os projetos Neon ligados nesta sessão são de outras aplicações e não foram reutilizados ou alterados.
2. Validar o aplicativo **Next.js + API Go + Firebase** executando com usuário sintético em navegador desktop/mobile e as mídias privadas montadas read-only.
3. Revisar os limites dos 505 capítulos, a fila de figuras/legendas, os textos médicos e os direitos necessários para a distribuição.

**Nenhum banco de produção, deployment ou migração em produção foi acessado. Curso `harrison-22e-medicina` permanece não publicado; módulo `harrison-22e` permanece inativo.**
