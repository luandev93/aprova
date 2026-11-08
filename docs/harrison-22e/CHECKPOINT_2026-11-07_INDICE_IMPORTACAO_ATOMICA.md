# Harrison 22E — Checkpoint técnico de 07/11/2026 (continuação)

**Repositório:** `luandev93/aprova`  
**Branch:** `feat/harrison-22e-ava-staging-2026-11-07`  
**Validação dos últimos códigos:** [GitHub Actions #42435247157](https://github.com/luandev93/aprova/actions/runs/42435247157) — **SUCCESS**, commit `70c5cd695d8d1fdd63c93adcf986aa476043e010`.  
**Produção:** sem deploy, sem migration, sem liberação do módulo e sem alteração de progresso de alunos.

## Entrega nova

1. Migration **000031** exclusivamente para o sumário médico: números 1–505, título, parte, página de origem, SHA-256 do arquivo e estado editorial. `body_span_verified=false` por padrão. O índice **não** converte automaticamente entradas de sumário em aulas.
2. Importador `scripts/harrison22e_import_staging.py` passou a preservar também as entradas de sumário com checagem de conflito/idempotência; nenhuma questão é inventada e nenhum dado preexistente é substituído.
3. O catálogo privado para estudante e a prévia administrativa agora expõem o índice de capítulos agrupado pelas partes, com pesquisa por título/número. A ação pedagógica continua sendo **abrir a leitura integral da parte**, até que os limites do capítulo sejam revistos.
4. `scripts/harrison22e_chapter_index.py`: corrigidas as expressões regulares e acrescentado teste com 505 capítulos sintéticos, incluindo a variante `Capitulo 170`.
5. `scripts/harrison22e_import_bundle_staging.py`: preflight dos **quatro** pacotes, exigência dos hashes originais do manifesto, e importação das 20 partes/505 índices em **transação única** no PostgreSQL de homologação. Em caso de erro, a transação inteira é revertida, mantendo o curso não publicado.
6. Novo teste de importação integral **sintética** em segundo PostgreSQL 16 descartável; passou a inserção inicial, a segunda passagem idempotente, a checagem de dados de usuários e a rejeição de ZIP modificado.

## Auditoria local dos arquivos reais

Os quatro ZIPs originais fornecidos pelo usuário foram conferidos diretamente e preservados. Resultado: **4/4 ZIPs, 20/20 partes, 505/505 capítulos de índice e 1.926/1.926 figuras PNG**; zero erros estruturais. Os 505 títulos, páginas de referência e hashes foram comparados novamente com o sumário extraído: **zero divergências**.

Esta auditoria é **read-only** e não demonstra renderização visual, segmentação textual completa ou revisão médica/linguística.

## Operação segura em homologação

Pré-requisito: **PostgreSQL descartável ou homologação isolada** com migrations até `000031`. Não conectar a produção nem utilizar dados reais de pacientes. Preparar variáveis de ambiente do staging em local seguro, nunca versioná-las.

```bash
ROOT=/caminho/privado/com/os/quatro-zips

# Preflight, sem conexão ao banco e sem publicações:
python3 scripts/harrison22e_import_bundle_staging.py --root "$ROOT"

# Somente em staging isolado, com DATABASE_URL e allowlists já conferidos:
python3 scripts/harrison22e_import_bundle_staging.py \
  --root "$ROOT" --apply --target staging
```

O segundo comando exige `APROVA_IMPORT_TARGET=staging`, `APROVA_STAGING_DATABASE_HOSTS` e `APROVA_STAGING_DATABASE_NAMES`. A importação requer o conteúdo original montado no ambiente de homologação e verifica o manifesto `content/harrison-22e/manifests/packages-01-04-ledger.json`.

## Marcos gerais — 5 de 8 (62,5%)

1. Inspeção e branch isolada — concluído.
2. Quatro pacotes recebidos — concluído.
3. Integridade estrutural das fontes — concluído.
4. Backend/frontend, índice e leitor integrados em código — concluído.
5. Testes automatizados isolados — concluído.
6. **Importação real** dos quatro ZIPs num banco de homologação — pendente.
7. Testes E2E no navegador com mídia original e usuários sintéticos — pendente.
8. Revisão editorial, médica e dos direitos de uso, incluindo limites reais dos 505 capítulos e 132 casos de legenda candidatos à revisão — pendente.

**Não confundir o sucesso da importação de pacotes sintéticos no CI com aprovação editorial ou homologação do material real.** Nenhuma publicação ocorreu.
