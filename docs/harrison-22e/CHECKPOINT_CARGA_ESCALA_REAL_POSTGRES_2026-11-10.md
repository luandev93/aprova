# Harrison 22E — ensaio PostgreSQL na escala exata do acervo

**Data:** 10/11/2026  
**Branch:** `feat/harrison-22e-ava-staging-2026-11-07`  
**Evidência:** [GitHub Actions 42867001648](https://github.com/luandev93/aprova/actions/runs/42867001648) — **SUCCESS** no commit `63325e8aba885aecac32cc7ce2601d505eb7c92d`.

## Entrega executada

Criei `scripts/test_harrison22e_real_scale.py` e integrei o teste à rotina `.github/workflows/harrison22e-staging-checks.yml`. O workflow cria um **terceiro banco PostgreSQL 16 descartável** (`aprova_scale_test`) exclusivamente para a carga sintética, aplica as migrations vigentes e confirma importação e idempotência.

As dimensões foram conferidas nos **quatro ZIPs originais recebidos nesta conversa**, sem copiar nenhum texto médico, imagem ou arquivo original para o repositório.

| Invariante | Resultado |
|---|---:|
| Pacotes de origem representados | 4 |
| Arquivos Markdown representados | 20 |
| Total de bytes de texto sintético importado | **29.502.577** |
| Total de linhas de texto sintético importado | **396.999** |
| Entradas de capítulos indexadas | **505** |
| Referências e PNGs de teste com assinatura | **1.926** |
| Reimportação sem duplicar leituras | **20/20** |
| Reimportação sem duplicar capítulos | **505/505** |
| Curso publicado | **Não** |
| Módulo ativo | **Não** |
| Respostas de aluno inseridas | **0** |

Cada uma das 20 partes sintéticas foi padronizada para ter **exatamente** o mesmo número de bytes e linhas da respectiva parte original. O conteúdo é gerado com caracteres e descrições fictícios; não contém partes da obra protegida. O teste também confere a integridade do manifesto SHA-256, a transação de importação e a permanência dos estados inativo/não publicado.

### Limites do resultado

- A carga do PostgreSQL é **sintética**, ainda que equivalente em volume. Os quatro ZIPs originais **não** foram enviados ao GitHub nem importados em Neon/GCP.
- O ensaio mostra capacidade do banco/rotina de importação e teste de não duplicação, mas não confirma renderização das 1.926 imagens reais, autenticação Firebase em navegador, qualidade médica/editorial ou direitos de distribuição.
- O banco do GitHub Actions é **efêmero**, não constitui homologação institucional persistente e é descartado ao encerrar o job.
- Nenhuma produção foi acessada ou modificada.

### Próxima operação

Importar as fontes originais em **PostgreSQL isolado de homologação próprio do APROVA**, aplicando as migrations até 000031 e configurando as allowlists e a montagem privada dos ZIPs. Depois realizar E2E da UI oficial com conta sintética e conferir as figuras/capítulos no ambiente de execução.

**Progresso geral:** 5/8 marcos (62,5%). Este avanço reforça o marco de testes técnicos, sem antecipar a conclusão da homologação real.
