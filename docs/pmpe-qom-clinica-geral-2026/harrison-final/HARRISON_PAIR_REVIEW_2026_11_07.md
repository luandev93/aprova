# Harrison's 20th — revisão dirigida de duas sobreposições semânticas

Data: 07/11/2026  
Branch: `prep/pmpe-harrisons-20th-2026-11-07`  
Escopo: quatro objetos do corpus `PREPARED_QA` efetivamente conferidos nos lotes ativos. **Nenhum item foi apagado, fundido, aprovado ou publicado.**

## I-134 × VII-28 — sobreposição clínica relevante

**Fonte versionada:**
- `BATCH_024_KEEP_SECTION_I_PART3.json`, ID `I-134`;
- `BATCH_031_KEEP_SECTION_VII_PART1.json`, ID `VII-28`.

Ambas as questões solicitam diretamente o **diagnóstico de pioderma gangrenoso** a partir de úlcera dolorosa com borda violácea em pessoa com colite ulcerativa. A primeira acrescenta **trombose venosa profunda e uso de varfarina**, exigindo o diferencial com necrose cutânea medicamentosa; a segunda cobra reconhecimento mais direto do quadro e tem explicação que menciona patergia. Apesar dos distratores diferentes, o gabarito e o objetivo principal de reconhecimento da condição coincidem.

**Decisão de QA:** `CLINICAL_OBJECTIVE_OVERLAP_CONFIRMED`. Manter ambas com IDs e rastreabilidade. Antes de ativar, comparar as perguntas de origem no PDF 20e e escolher entre: (a) manter a repetição conscientemente em seções diferentes, com justificativa pedagógica, ou (b) adaptar uma para outra competência realmente derivada do item original. **Não alterar a competência cobrada apenas para reduzir similaridade sem conferir a fonte.**

## IV-148 × IX-28 — associação temática com operações distintas

**Fonte versionada:**
- `BATCH_028_KEEP_SECTION_IV_PART4.json`, ID `IV-148`;
- `BATCH_033_KEEP_SECTION_IX_PART1.json`, ID `IX-28`.

O primeiro item exige identificar a **associação NÃO clássica** de feocromocitoma (síndrome de Liddle), contrapondo-a a associações genéticas conhecidas. O segundo exige reconhecer **duas associações hereditárias clássicas**, MEN2 e von Hippel–Lindau. Há interseção no conteúdo médico, mas o primeiro discrimina uma causa alternativa de hipertensão e o segundo reconhece combinações sindrômicas.

**Decisão de QA:** `DISTINCT_OPERATION_WITH_THEME_OVERLAP`. Manter os dois em `PREPARED_QA`, documentando a distinção entre diagnóstico diferencial negativo e reconhecimento positivo. A avaliação de fidelidade de cada `source_id` contra o PDF original continua obrigatória; esta análise não substitui revisão médica final.

## Consequência no release

- Nenhum dos quatro itens foi excluído ou modificado.
- Não interpretar estes vereditos como aprovação clínica/editorial final.
- O par `I-134/VII-28` exige decisão pedagógica e checagem do objetivo original antes de publicar.
- A deduplicação contra o banco **real já publicado** segue pendente, mesmo após a auditoria interna.
- Preservar o vínculo às figuras descritas no inventário da 20ª edição, sem importar imagens não autorizadas da obra.
