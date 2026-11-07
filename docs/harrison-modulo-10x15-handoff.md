# Medicina Harrison — montagem do AVA (10 seções / 15 arquivos Markdown)

Esta integração é **privada e não publicada**. A organização em **10 seções e 15 arquivos `.md`** foi definida pelo responsável pelo APROVA; não confundir com o sumário editorial da fonte original, cujo inventário registra 20 partes e 58 seções internas.

## Implementado nesta branch

- O módulo `medicina-harrison` já possui migration de registro, mas não concede acesso automaticamente.
- O importador v3 aceita aulas **somente teóricas exclusivamente nesse módulo**, sem criar questões falsas e sem afrouxar as validações dos demais cursos.
- As consultas da API mantêm essas aulas visíveis mesmo sem questões; a leitura é autorizada por módulo ativo, concessão ao usuário e curso publicado.
- A lista de aulas do Harrison omite corpos extensos, carregando somente a aula selecionada por uma rota autenticada. A interface conserva progresso, anterior/próxima e apresenta tabelas e referências de imagens Markdown.
- A publicação continua desativada. **Nenhum conteúdo foi importado em produção nem houve substituição de curso.**

## Preparação dos 15 arquivos corretos

Os arquivos recebidos em dois lotes no chat anterior foram identificados pelo próprio usuário como possivelmente incorretos. **Não foram associados às 10 seções, não foram importados e não foram considerados revisados.**

Crie um arquivo JSON privado de mapeamento, com exatamente dez objetos em `sections`, contendo **15 caminhos `.md` distintos no total**:

```json
{
  "schema_version": 1,
  "course": {
    "title": "Medicina Harrison",
    "slug": "medicina-harrison",
    "description": "Biblioteca de estudo de medicina em português brasileiro"
  },
  "sections": [
    {"title": "TÍTULO REAL DA SEÇÃO 01", "files": [{"path": "NOME_REAL_01.md", "title": "TÍTULO DO ARQUIVO"}]}
  ]
}
```

O exemplo acima é **ilustrativo e propositalmente incompleto**: é obrigatório preencher os dez nomes reais e distribuir os quinze arquivos entre eles. Não inferir o mapeamento por números de arquivos, sumário antigo ou material com tradução não revisada.

## Gerar e validar o manifesto de importação

```bash
python3 -m unittest discover -s scripts -p 'test_build_harrison_module.py' -v
python3 scripts/build_harrison_module.py \
  --mapping content/medicina-harrison/module-map-10x15.json \
  --input-root content/medicina-harrison/inputs-validados \
  --output content/medicina-harrison/staging/curso-harrison-v3.json \
  --audit content/medicina-harrison/staging/curso-harrison-auditoria.json
cd apps/api && go run ./cmd/content-import \
  -file ../../content/medicina-harrison/staging/curso-harrison-v3.json -dry-run
```

O gerador não lê `DATABASE_URL`, não escreve no PostgreSQL, não substitui cursos e rejeita a sobrescrita de saídas. O manifesto v3 possui `is_published: false` e `module_slug: medicina-harrison`. A distribuição automática de texto ocorre em limites de capítulos detectáveis e parágrafos. Cabe à revisão editorial verificar se todos os trechos mantiveram a sequência correta, sem quebras indevidas de tabelas.

**Atenção:** executar uma importação real (sem `-dry-run`) exige autorização, conexão privada e banco homologado. **Não usar `-replace`** para atualizar qualquer curso que contenha progresso real de alunos: a implementação atual remove e recria a árvore do curso, o que ameaça vínculos e histórico. Para uma atualização segura, é necessária rotina de atualização incremental com preservação de IDs, matrículas, progresso e tentativas de questões.

## Pendências de fechamento

1. Identificar e receber os **15 arquivos corretos**, com vínculo explícito às **10 seções**, ou recuperar um mapa inequívoco existente.
2. Reconstruir lacunas da tradução da Parte 02, em especial o corpo ausente do Capítulo 63; traduzir e reconciliar o trecho final ainda pendente. Preservar os arquivos já traduzidos em staging.
3. Disponibilizar e validar os PNGs físicos (as referências `imagens/parte_XX/...` do Markdown não garantem presença do arquivo). Para serem servidos pelo frontend, os recursos precisam existir em `apps/web/public/medicina-harrison/imagens/parte_XX/...`.
4. Revisar terminologia médica, tabelas, fórmulas, continuidade e direitos de publicação/distribuição da obra.
5. Executar testes Go e Next.js, homologação e avaliação de acesso; publicar apenas com autorização expressa.

**Não declarar o módulo pronto para alunos até concluir essas etapas.**
