# Auxiliar Administrativo — auditoria anti-padrão do gabarito

Atualizado: 2026-09-23.
Branch: `content/auxiliar-administrativo-trindade-2026`.
Status: **ORDEM DAS ALTERNATIVAS RANDOMIZADA / PRODUÇÃO INTACTA**.

## Regra editorial

Distribuição equilibrada e ordem do gabarito são problemas diferentes.

O curso pode manter aproximadamente 20% de respostas corretas em A, B, C, D e E no conjunto, mas **a sequência não pode ser construída como A-B-C-D-E, rotações fixas, compensações previsíveis ou alternância forçada**.

A partir deste marco:

- a posição da alternativa correta é embaralhada;
- as alternativas incorretas também são embaralhadas;
- o corpo da alternativa correta permanece ligado ao `is_correct=true`;
- IDs, enunciados, dificuldade e conteúdo das alternativas não mudam durante o shuffle;
- pequenas repetições como AA ou BBB são permitidas, pois podem ocorrer naturalmente;
- repetições curtas não são "corrigidas" artificialmente só para deixar o gabarito bonito;
- ciclos e periodicidades excessivas são rejeitados;
- explicações não devem depender de texto como “a alternativa C é correta”, pois a posição pode mudar.

## Resultado nos 900 itens tópicos já produzidos

### Língua Portuguesa — 240 questões
- distribuição: **A49 / B49 / C50 / D47 / E45**;
- maior sequência da mesma letra: **3**;
- repetição adjacente: **19,7%**;
- blocos consecutivos de 5 contendo exatamente uma A, B, C, D e E: **5/48 = 10,4%**;
- tipos de transição observados entre letras: **25/25**;
- coincidência por defasagem de 2 a 8 questões: **15,6% a 18,8%**, sem periodicidade dominante.

### Informática — 180 questões
- distribuição: **A36 / B36 / C36 / D36 / E36**;
- maior sequência da mesma letra: **3**;
- repetição adjacente: **15,1%**;
- blocos perfeitos A-E: **3/36 = 8,3%**;
- tipos de transição: **25/25**;
- coincidência por defasagem de 2 a 8: **12,8% a 17,6%**.

### Conhecimentos Profissionais — 480 questões
- distribuição: **A96 / B96 / C96 / D96 / E96**;
- maior sequência da mesma letra: **4**;
- repetição adjacente: **15,9%**;
- blocos perfeitos A-E: **4/96 = 4,2%**;
- tipos de transição: **25/25**;
- coincidência por defasagem de 2 a 8: **14,7% a 19,5%**.

## Lote de calibração — 50 questões

Antes da correção, os quatro arquivos de calibração tinham um vício evidente: **100% dos blocos de 5 continham exatamente uma resposta A, B, C, D e E**.

Após a randomização:
- Português 10: distribuição 2/2/2/2/2, blocos perfeitos **0%**;
- Informática 10: distribuição 2/2/2/2/2, blocos perfeitos **0%**;
- Conhecimentos Profissionais 15: distribuição 3/3/3/3/3, blocos perfeitos **0%**;
- Direito Administrativo 15: distribuição 3/3/3/3/3, blocos perfeitos **0%**.

## Travas adicionadas

Foram ajustados:
- `content/tools/rebalance-answer-key.mjs`: deixou de montar a sequência por escolha gulosa da maior cota restante e passou a embaralhar cotas por Fisher-Yates com salvaguardas anti-padrão;
- `content/tools/audit-answer-key-balance.mjs`: passou a auditar repetição adjacente, blocos A-E, periodicidade por lag e diversidade de transições;
- `content/tools/randomize-auxiliar-module-source-answer-order.mjs`: utilitário específico para randomizar os rascunhos do Auxiliar Administrativo preservando invariantes.

Também foram removidas referências explícitas à letra correta das explicações afetadas. Auditoria final dos 44 arquivos tópicos + 4 arquivos de calibração: **0 referências explícitas restantes a “alternativa A–E”, “opção A–E”, “letra A–E” ou “item A–E”**.

## Princípio importante

Não se deve exigir “nenhuma repetição”. Uma sequência verdadeiramente aleatória pode produzir A-A, B-B ou até três respostas iguais consecutivas. Proibir isso criaria outro padrão perceptível. O gate correto é: **sem ciclos determinísticos ou periodicidade explorável, com distribuição marginal saudável e repetições naturais permitidas**.

## Direito Administrativo em produção
- DA-01 a DA-08: **168 questões**;
- distribuição marginal: **A35/B35/C34/D32/E32**;
- todos os tópicos novos foram produzidos com ordem randomizada desde a origem;
- referências explícitas à letra correta nas explicações dos lotes DA-01 a DA-08: **0**.

## Segurança

Nenhum registro de produção foi tocado. Não houve migration, importação, publicação ou deploy.
