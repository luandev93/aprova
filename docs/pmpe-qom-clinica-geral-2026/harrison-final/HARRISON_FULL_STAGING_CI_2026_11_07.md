# Harrison's 20th — evidência do ensaio integral no banco descartável

Data: 07/11/2026. Branch: `prep/pmpe-harrisons-20th-2026-11-07`.

**CI PASS confirmado:** https://github.com/luandev93/aprova/actions/runs/42424110461

| Verificação | Resultado |
|---|---:|
| Lotes ativos importados | 57 |
| Questões importadas | 1.281 |
| Questões PREPARED_QA/inativas, sem dificuldade inferida | 1.281 |
| Alternativas | 6.405 |
| Vínculos de questões a uma aula sintética | 1.281 |
| Reimportação de itens existentes sem inserir duplicados | 1.281 |
| Tentativas criadas para alunos | 0 |
| Curso de teste publicado | Não |
| Inserção de conteúdo divergente | Recusada |

Este foi **somente um ensaio em PostgreSQL 16 descartável do GitHub Actions**, separado de homologação GCP e da produção real. A associação a uma aula sintética verifica a segurança e integridade do importador, não a estrutura pedagógica final de 10 seções.

A verificação local do ZIP corrigido também passou com 119 PNGs, 119 SHA-256 válidos e 119 referências para 118 IDs. O carregador possui verificação obrigatória de checksum e vínculo antes de permitir envio a bucket privado.

**Próximas atividades reais:** homologação GCP com bucket privado credenciado, upload do ZIP de figuras após validação dos direitos de uso, criação/vínculo das aulas por seção, importação guardada, testes com contas PMPE autorizadas e negadas, revisão clínica e verificação de licenças. Nenhum gate de produção é automaticamente aprovado por esta CI.
