# Harrison 22E — checkpoint de segurança e revisão de figuras

Data: 07/11/2026 (horário de Fortaleza). Branch: `feat/harrison-22e-ava-staging-2026-11-07`.

## Status

**5/8 marcos concluídos (62,5%)**. Os 3 remanescentes são importação **real** no PostgreSQL isolado, teste **E2E do APROVA** no navegador com usuário sintético, e revisão médica/editorial/direitos autorais. Um ensaio anterior com o conteúdo real em SQLite **não** conclui a homologação PostgreSQL. Nenhuma mudança de produção, publicação, concessão de acesso ou exclusão foi executada.

## Segurança nova: importação atomicamente protegida

- `scripts/harrison22e_import_bundle_staging.py` agora aplica as verificações de `assert_staging` e `audited_bundle` **dentro da própria função** `apply_bundle()`, além das proteções da CLI. Uma chamada Python direta deixa de contornar as allowlists ou o manifesto de SHA-256.
- Cada pacote é verificado por SHA-256 novamente dentro da transação antes de importar seus dados. Qualquer divergência aborta **todos os quatro pacotes**, inclusive gravações anteriores na mesma transação.
- Novo cenário no `scripts/test_harrison22e_bundle_import.py`: simula uma mudança no **terceiro** pacote, após as duas remessas anteriores terem começado a importação. O PostgreSQL descartável retorna com **zero disciplinas e zero índices parcialmente gravados**. Também testa a recusa antes de conectar, se não houver confirmação explícita de staging.
- GitHub Actions da branch em **SUCCESS**: execução [#42440384716](https://github.com/luandev93/aprova/actions/runs/42440384716), que inclui Go, TypeScript, migrations e testes do importador sintético num PostgreSQL 16 descartável.

## Figuras: auditoria conservadora reproduzível

O script `scripts/harrison22e_figure_editorial_queue.py` percorre os quatro ZIPs originais recebidos (read-only), sem copiar nenhum conteúdo ou imagem para GitHub. Novo suporte ao padrão `**FIGURA 179-1. ...**` (ponto depois do número), em Go, React e Python, reduziu 11 pendências.

| Evidência textual | Figuras |
|---|---:|
| Cabeçalho de legenda adjacente, único e delimitado | 1.740 |
| Cabeçalho adjacente com identificador repetido | 33 |
| Cabeçalho único distante e delimitado | 20 |
| Sem cabeçalho reconhecido | 115 |
| Trecho de legenda adjacente sem delimitação segura | 18 |
| **Total** | **1.926** |

**1.793 candidatas a vínculo textual; 133 figuras na fila de revisão.** Essas verificações **não** demonstram que as imagens estão associadas ao conteúdo médico correto. As contagens anteriores de 108, 132 e 144 tinham critérios diferentes; **133** é a fila atual conforme o script reproduzível.

## Pacote privado de revisão

Foi gerado nesta conversa o artefato offline `Harrison22E_painel_privado_revisao_133_figuras.zip`, com:
- `index.html` para filtrar, pesquisar, revisar, anotar e exportar decisões em JSON;
- 133 miniaturas locais válidas, apenas das figuras triadas;
- `fila_133.csv`, `resumo.json` e `LEIA-ME.txt`.

Hash SHA-256 do ZIP criado: `77ea6ecd19b8169e8c52ccde06c177d2f80dfcb2a1a1a5a51ba9bd5e0366d1b3`. O painel foi testado com Chromium em contexto de QA: 133 cards, filtro por figura e barra de progresso manual funcionam sem erros JavaScript. **Não é um teste E2E do APROVA.**

O painel e as miniaturas **não foram enviados ao GitHub**, devem ser mantidos privados e não devem ser confundidos com aprovação de direitos autorais, legendas ou qualidade médica.

## Próxima execução

1. Montar os quatro ZIPs originais num ambiente isolado PostgreSQL de homologação, com allowlist de host/banco, schema migrado até `000031` e mídia privada em `APROVA_HARRISON22E_ZIP_DIR`.
2. Executar o importador atômico, verificando 20 partes, 20 leituras e 505 índices bibliográficos **não segmentados**, sem questões fabricadas.
3. Validar telas reais com autenticação, permissões, 1.926 imagens, posição de leitura, conclusão/desfazer e responsividade.
4. Resolver manualmente os 133 casos de figura e os limites reais de 505 capítulos, revisar os conteúdos e confirmar autorização de reprodução antes de publicar.

**Produção permanece intocada.**
