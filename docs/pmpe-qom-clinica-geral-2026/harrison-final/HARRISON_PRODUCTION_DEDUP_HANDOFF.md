# Harrison 20e — exportação somente-leitura e comparação com o banco publicado

Branch: `content/pmpe-harrison-section-i-complete`  
Status: `EXPORT_TOOLING_CI_TESTED / REAL_PRODUCTION_EXPORT_PENDING`

## Objetivo

A auditoria do repositório concluiu a comparação integral dos 1.281 itens Harrison entre os lotes ativos. Para concluir a deduplicação, ainda precisamos comparar essas questões com o conteúdo da base publicado do APROVA. Este handoff prepara um procedimento repetível sem expor credenciais e sem executar alterações de banco.

## Arquivos adicionados

- `scripts/harrison_export_published_questions.sql`: exporta somente questões associadas a cursos com `is_published=true`, incluindo questões inativas (para não reintroduzir conteúdo previamente desativado). Não consulta usuários, tentativas, pagamentos, autenticação ou tokens. A transação é `REPEATABLE READ READ ONLY`.
- `scripts/harrison_compare_published_export.py`: lê apenas um CSV local produzido pela consulta de exportação; não tem conexão de banco. Cruza enunciado, alternativas, explicações, tópico e posição do gabarito; gera correspondências exatas, conflitos de gabarito em texto idêntico e candidatos lexicais.
- `scripts/test_harrison_compare_published_export.py`: testes com dados sintéticos para exact match, conflito de gabarito e exportação vazia.

O comparador nunca apaga, altera, aprova ou publica perguntas.

## Verificação automática do tooling

Workflow [40126374927](https://github.com/luandev93/aprova/actions/runs/40126374927): **sucesso**. Os testes sintéticos do comparador foram aprovados para três situações: correspondência exata, texto/alternativas iguais com gabarito divergente e exportação vazia (rejeitada). O comparador continua sem conexão ao banco e só lê o CSV local.

## Procedimento em Cloud Shell

1. Faça checkout da branch `content/pmpe-harrison-section-i-complete` e use uma conta PostgreSQL **somente-leitura**. Não cole credenciais no chat nem grave a URL com senha em um arquivo versionado.
2. Configure a URL apenas no shell da sessão:
   ```bash
   export APROVA_READONLY_DATABASE_URL='postgresql://USUARIO_READONLY:***@HOST/DB?sslmode=require'
   ```
   Substitua os valores localmente. O usuário deve possuir permissões `SELECT` apenas nas tabelas necessárias.
3. Execute o snapshot:
   ```bash
   psql "$APROVA_READONLY_DATABASE_URL" -X -q -v ON_ERROR_STOP=1 \
     -f scripts/harrison_export_published_questions.sql \
     > "$HOME/aprova-published-questions.csv"
   ```
4. Confira que o arquivo não está vazio e execute a comparação local (em um ambiente Python com a biblioteca-padrão):
   ```bash
   python3 scripts/harrison_compare_published_export.py \
     --published-export "$HOME/aprova-published-questions.csv" \
     --output "$HOME/harrison-production-dedup-report.json"
   ```
5. Revise `summary`, `exact_pairs` e `top_100_pairs`. O JSON inclui IDs de questão publicados e nomes de curso/disciplina para facilitar a triagem. Mantenha CSV e relatório local; **não os adicione ao Git**. Para discussão, compartilhe somente métricas agregadas ou pares estritamente necessários, sem credenciais.

## Proteções e limites

- A consulta SQL inicia transação `READ ONLY` e apenas usa `COPY ... TO STDOUT`; não executa DDL/DML.
- Execute ainda assim com usuário de banco sem permissão de escrita.
- A exportação inclui todas as questões sob cursos publicados, estejam elas ativas ou inativas.
- A exportação é um snapshot no instante da consulta. Guarde o SHA-256 do arquivo no relatório para rastreabilidade.
- Similitude não prova duplicidade semântica. Todos os candidatos exigem decisão editorial; nenhum item é excluído automaticamente.
- Este procedimento não foi executado contra a base real, pois não há conexão somente-leitura disponibilizada neste checkpoint. A comparação com produção permanece pendente até ser executada localmente pelo responsável autorizado.

