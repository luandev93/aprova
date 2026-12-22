# Regressão da persistência do carrossel

Executar com Node 22.13+ ou 24, após `npm ci` em `apps/web`:

```bash
cd apps/web/tests/carousel
npm ci
npm test
```

As dependências ficam neste pacote de testes, fora das dependências do aplicativo.
O teste compila as páginas e componentes reais com esbuild e os renderiza com
React DOM em JSDOM. Firebase, API, navegação externa e shell são substituídos por
fixtures. Nenhum serviço ou banco real é acessado.

Cobertura: fechar/reabrir aula, trocar disciplina, mudar o filtro, recarregar a
página com dados do servidor, manter alternativa e correção, falha de envio,
envio lento, prevenção de clique duplicado, confirmação tardia, reset explícito
restrito à aula, simulados imediato/tradicional e aula toda respondida.

Esses testes não substituem o smoke test no navegador do canário.

`npm test` também executa `commercial.test.mjs`: preservação do cadastro histórico Exu com venda encerrada, exclusão da listagem, inclusão da PMPE e validação de ofertas antes de habilitar a compra. Preços e IDs usados são fixtures; nenhuma oferta real é criada.

`learning-path.test.mjs` confere a trilha de aprendizado e o selo "Mais cobrado"
contra o conteúdo real do ACS (`content/acs-trindade-pe-2026-v3.json`).

`topic-study.test.mjs` cobre o fluxo do Método APROVADO: abas de matéria, lista de assuntos na
ordem da trilha, carrossel direto ao escolher o assunto e conclusão automática do assunto.
