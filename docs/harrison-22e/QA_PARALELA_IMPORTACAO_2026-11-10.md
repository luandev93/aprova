# Harrison 22E — frente paralela de QA da API e do leitor (10/11/2026)

## Execução independente enquanto o Codex importa o acervo

Esta frente **não** executa importação nem altera o banco Neon. O Codex, em PowerShell, permanece responsável pelos quatro ZIPs originais e pelos scripts de importação.

**Estado do banco no início desta frente**, conferido diretamente por SQL:
- Projeto Neon isolado `tiny-bonus-39356939`, `aprova_h22_staging`;
- 20 disciplinas reais, 505 capítulos bibliográficos, schema migration 31 íntegro;
- 0 leituras integrais até a última consulta desta frente;
- curso não publicado, módulo inativo e 0 usuários/concessões/progresso.

## Correção do leitor com base nos quatro ZIPs reais

A auditoria local dos 20 Markdown encontrou:
- **38.604** marcadores HTML `<br>` em tabelas clínicas;
- **5.842** linhas de tabela contendo esses marcadores;
- aproximadamente **1.259** linhas com lista numerada `1. ...`, distribuídas em 745 grupos consecutivos.

A versão anterior do leitor exibiria `<br>` literalmente, prejudicando tabelas e instruções. Foram realizadas correções somente no frontend `apps/web/src/components/harrison22e-reading.tsx`:
- marcadores `<br>` e `<br/>` reconhecidos como quebras visuais sem permitir a execução de HTML arbitrário;
- texto permanece escapado (sem `dangerouslySetInnerHTML`);
- listas clínicas numeradas renderizadas como `<ol>`, preservando o número inicial;
- ambos os leitores (administrador e aluno) usam esse componente comum.

**Teste de renderização React real:** `apps/web/scripts/test-harrison22e-markup.cjs`, executado pelo job `frontend-types` no GitHub Actions. Usa exclusivamente tabelas e instruções sintéticas; verifica 3 quebras, negrito, lista numerada e escape de `<script>`.

## API staging smoke test, pronto para uso após deploy isolado

Scripts:
- `scripts/harrison22e_staging_api_smoke.py`: realiza **somente requisições GET** e rejeita hosts de produção. Confere:
  1. `/health` com resposta OK;
  2. catálogo administrativo inacessível sem token (HTTP 401);
  3. catálogo de 20 partes e índice 1–505, todas as fronteiras editoriais não aprovadas;
  4. 20 primeiras páginas reais de leitura privada;
  5. 20 imagens originais por autenticação, com assinatura PNG e headers seguros;
  6. 20 saltos de capítulos marcados como aproximação;
  7. curso não publicado e módulo inativo.
- `scripts/test_harrison22e_staging_api_smoke.py`: testes com API e PNGs **inteiramente sintéticos**, respeitando a distribuição não sequencial dos ZIPs originais.

**Execução depois que o ambiente Next.js + Go de homologação estiver publicado, e após a importação real concluída pelo Codex:**

```powershell
py scripts/harrison22e_staging_api_smoke.py --api-base "https://URL-EXCLUSIVA-DO-APROVA-STAGING" --root "C:\Users\FARMACIA\Documents\LUAN\entrega_4_partes"
```

O script solicitará um token **temporário** de administrador Firebase de homologação pelo terminal com entrada oculta; nunca fornecer token no chat, logs ou GitHub. Como o banco atual não possui usuários, o teste positivo do painel administrativo só será possível depois de configurar uma conta **sintética** com privilégio administrativo estritamente em staging. Isso **não** exige ativar o curso ou liberar estudantes.

O script não aceita host de produção, não segue redirecionamentos, não altera o banco e não modifica nem copia as figuras. O ambiente staging precisa ter os quatro ZIPs originais montados como pasta privada/read-only e `APROVA_HARRISON22E_ZIP_DIR` configurado na API.

## Dependências ainda abertas

1. **Codex/PowerShell**: importação dos 20 textos reais no Neon e validação hash a hash. O índice 505 já está lá e não deve ser sobrescrito.
2. **Ambiente de homologação**: serviços Go e Next.js dedicados + Firebase de teste/admin sintético, sem tocar nos serviços da produção.
3. **Executar smoke test**: catálogo, 20 leituras, 20 imagens e 20 saltos no staging efetivo.
4. **Revisão editorial e direitos de distribuição**: 505 capítulos e 133 figuras triadas. A aprovação do CI e a carga no staging não autorizam publicação do material protegido.

**Separação de responsabilidades:** não executar duas importações em paralelo, não alterar códigos de importação que o Codex esteja editando e não ativar o curso para testar o acesso estudante; os cenários positivos de acesso estudante permanecem cobertos pelo PostgreSQL descartável do CI.
