# Auxiliar Administrativo — auditoria da calibração 001

Atualizado: 2026-09-22.
Branch: `content/auxiliar-administrativo-trindade-2026`.
Lote: `AUX-CAL-001`.

## Objetivo

Validar um lote pequeno antes da produção em escala. A amostra reproduz o perfil de cobrança observado no corpus IGEDUC — linguagem, contexto de repartição, questões diretas, assertivas, julgamento lógico, situações-problema e distratores — sem copiar enunciados, alternativas ou combinações distintivas das provas históricas.

Os arquivos permanecem com `importable: false` e as questões continuam `PENDENTE`. Nada deste lote foi enviado ao PostgreSQL.

## Arquivos

- `content/auxiliar-administrativo-trindade-2026/calibracao-lote-001-portugues.json`
- `content/auxiliar-administrativo-trindade-2026/calibracao-lote-001-informatica.json`
- `content/auxiliar-administrativo-trindade-2026/calibracao-lote-001-conhecimentos-profissionais.json`
- `content/auxiliar-administrativo-trindade-2026/calibracao-lote-001-direito-administrativo.json`

## Contagem e cobertura

| Disciplina | Questões | Tópicos oficiais tocados |
|---|---:|---:|
| Língua Portuguesa | 10 | 9/9 |
| Informática | 10 | 15/15 |
| Conhecimentos Profissionais | 15 | 20/20 |
| Direito Administrativo | 15 | 15/15 |
| **Total** | **50** | **59/59** |

A distribuição 10/10/15/15 replica a estrutura objetiva do edital. Alguns itens de Informática e Direito foram conscientemente ligados a mais de um tópico quando a operação cognitiva realmente cobre ambos; não foram usadas tags apenas para inflar cobertura.

## Integridade estrutural

Resultado da auditoria automática:
- 50/50 questões com exatamente cinco alternativas;
- 50/50 com exatamente uma correta;
- posições A–E completas e sem duplicidade;
- 50/50 com explicação pedagógica;
- 50/50 com tópico válido entre os 59 oficiais;
- 50/50 com `review_status=PENDENTE`;
- 50/50 com `source_type=INEDITA_APROVA_VALIDADA`;
- zero enunciados duplicados dentro do lote;
- zero alternativas duplicadas dentro da mesma questão;
- zero falhas estruturais encontradas.

## Distribuição de dificuldade

- Fácil: 15/50 = **30%**;
- Médio: 20/50 = **40%**;
- Difícil: 15/50 = **30%**.

A amostra atinge exatamente a meta 30/40/30. A dificuldade foi atribuída por demanda cognitiva e combinação de regras, não por redação obscura.

## Distribuição de gabarito

- A: 10;
- B: 10;
- C: 10;
- D: 10;
- E: 10.

Cada letra representa exatamente 20% da amostra. Isso serve como trava de calibração, não como padrão de alternância para os lotes grandes.

Sequência atual:
`CAEBDBADCEDCBEAADEBCEBDACDCAEBABCDEBEACDCDBAEDABCE`

Maior sequência da mesma letra: 2.

## Viés por tamanho da alternativa correta

A primeira versão apresentou alertas em itens profissionais e jurídicos porque a correta era visivelmente mais longa que os distratores.

Foram retificados:
- AUX-CAL-CP-011;
- AUX-CAL-CP-012;
- AUX-CAL-CP-013;
- AUX-CAL-CP-014;
- AUX-CAL-DA-011;
- AUX-CAL-DA-012;
- AUX-CAL-DA-014;
- AUX-CAL-DA-015.

Também foi corrigida uma ambiguidade de pontuação em AUX-CAL-POR-001.

O objetivo foi reduzir pista visual sem simplificar o fundamento correto. O lote deve continuar passando por essa trava nos lotes seguintes.

## Unicidade contra o acervo versionado

Baseline principal atualmente acessível na branch:
- **8 manifests schema v3**;
- **7.753 questões principais**;
- **38.765 alternativas**;
- **459 aulas**;
- **3.761 tópicos versionados**.

Banco adicional:
- **1.116 questões** em `content/desafio-simulado`.

Universo versionado comparado: **8.869 questões**.

Resultados da calibração:
- duplicatas exatas normalizadas dentro do lote: **0**;
- duplicatas exatas contra os manifests principais: **0**;
- duplicatas exatas contra `desafio-simulado`: **0**;
- candidatos com Jaccard de tokens >= 0,55 no enunciado contra os manifests principais: **0**;
- maior similaridade observada nos manifests: **0,423**, em um item sobre ransomware;
- candidatos com Jaccard >= 0,55 contra `desafio-simulado`: **0**;
- maior similaridade observada em `desafio-simulado`: **0,293**.

A similaridade automática é triagem, não certificação semântica. O gate final continua exigindo revisão humana e comparação contra o PostgreSQL de produção.

## Achado do legado

No acervo principal versionado, a normalização de enunciados encontrou:
- 7.753 questões;
- 6.216 enunciados normalizados únicos;
- 1.015 grupos de repetição;
- 896 grupos repetidos entre cursos;
- 119 grupos repetidos dentro do mesmo curso;
- 2.228 questões pertencentes a grupos de repetição entre cursos.

O novo Auxiliar Administrativo não deve repetir esse padrão legado. Trocar nomes, números, cargo ou ordem de alternativas não será aceito como originalidade.

## Fontes e revisão factual

Direito Administrativo foi confrontado com fontes oficiais vigentes:
- Constituição Federal compilada;
- Lei nº 8.429/1992, texto compilado;
- Lei nº 9.784/1999;
- Lei nº 14.133/2021;
- CTN, art. 78, para poder de polícia;
- Código Civil, nos itens de bens públicos.

Informática usa documentação oficial da Microsoft quando o comportamento depende de produto/versão:
- Explorador de Arquivos / Windows + E;
- Word;
- Excel;
- OneDrive;
- atalhos do Windows.

Retificação específica:
- AUX-CAL-DA-007 passou a usar o CTN como base normativa primária do conceito de poder de polícia.

## Gate deste lote

**Produzidas:** 50.  
**PENDENTE:** 50.  
**VALIDADA para o gate de 1.000:** 0.  
**BLOQUEADA:** 0.  
**Cobertura da matriz na amostra:** 59/59.  
**Importável:** não.  
**Escrita no banco de produção:** não.

### Resultado

**CALIBRAÇÃO ESTRUTURAL APROVADA PARA SERVIR DE PADRÃO DE PRODUÇÃO.**

Antes de promover qualquer item a `VALIDADA`:
1. executar revisão editorial final;
2. comparar com a exportação real do PostgreSQL de produção;
3. executar auditoria semântica dos candidatos próximos;
4. transformar os aprovados em lotes finais/manifesto schema v3.

A Fase 2 continua aberta porque a sessão ainda não possui acesso ao PostgreSQL privado de produção. O script somente-leitura de baseline já está versionado e pronto para execução sem dados pessoais.
