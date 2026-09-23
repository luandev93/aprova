# Plano — Médico Plantonista · Exu/PE 2026 (IGEDUC)

> Plano editorial e de implantação do 1º curso fora de Trindade/PE. Status vivo
> em [`medico-plantonista-exu-2026-handoff.md`](medico-plantonista-exu-2026-handoff.md).
> Data do plano: 23/09/2026. Prova: 18/10/2026 (25 dias).

## 1. Objetivo e restrições

- **Entregável:** curso `medico-plantonista-exu-pe-2026` com uma aula por
  tópico do edital e **1.200 questões inéditas** (mínimo de aceite: 1.000),
  no padrão IGEDUC, sem vícios de gabarito nem padrões que o aluno consiga
  explorar sem saber o conteúdo.
- **Restrições herdadas da produção** (não negociáveis):
  política aditiva (`content-authoring-handoff.md` §1), 0% de reuso literal
  entre cursos (`question-reuse-and-answer-key-policy.md`), calibração IGEDUC
  (`igeduc-question-calibration.md`), curso entra com `is_published: false` e
  só publica com autorização expressa.
- **Janela:** questões e aulas precisam estar no ar com pelo menos 10 dias de
  uso antes da prova. Data-alvo de publicação: **05/10/2026**.

## 2. O que a prova exige (e o que muda em relação a Trindade)

| | Trindade (cursos atuais) | Exu — Médico Plantonista |
|---|---|---|
| Banca | IGEDUC | IGEDUC |
| Questões | 50, 5 alternativas | 50, 5 alternativas |
| Pontuação | 1 ponto por questão | **CG 1,25 · CE 2,5** (25 + 75 = 100) |
| Corte | — | **≥ 70 pontos e nenhum grupo zerado** |
| Simulado APROVA | conta acertos | **precisa contar pontos, corte e grupo zerado** |

Consequência pedagógica que o produto deve mostrar ao aluno: Conhecimentos
Específicos valem 75% da nota. Exemplo: 25/30 em CE (62,5) + 6/20 em CG (7,5)
= 70 — aprovado. Já 20/30 em CE (50) exige 16/20 em CG. O banco e o simulado
são desenhados em cima disso.

## 3. Gate F0 — edital literal (bloqueante)

Nada de autoria antes de:

1. transcrever para `content/medico-plantonista-exu-pe-2026-curriculum.json`
   (formato `version: 2`, igual ao do Farmacêutico) o **conteúdo programático
   literal** de Conhecimentos Específicos do Médico Plantonista e dos
   Conhecimentos Gerais de nível superior, com página do PDF por tópico;
2. registrar a versão retificada vigente (URL + data), vagas, requisitos,
   jornada, e reconfirmar a data da prova;
3. registrar o `exam_blueprint`: quantas das 20 questões de CG vão para cada
   disciplina (define `exam_weight_percent`).

Estado: bloqueado por acesso de rede — ver handoff, "Ação necessária".

## 4. Dimensionamento do banco (1.200)

Distribuição por grupo, ponderando **pontos** (75/25) e **quantidade de itens
na prova** (60/40):

| Grupo | Itens na prova | Pontos | Questões no banco | Participação |
|---|---:|---:|---:|---:|
| Conhecimentos Específicos — Médico Plantonista | 30 | 75 | **780** | 65% |
| Conhecimentos Gerais (nível superior) | 20 | 25 | **420** | 35% |
| **Total** | 50 | 100 | **1.200** | |

- CG é repartido entre as disciplinas pela proporção de itens do Anexo (F0).
  420 questões garantem 21 simulados completos sem repetir item de CG.
- Dentro de cada disciplina: **piso de 16 questões por tópico** (um lote de
  calibração); o excedente vai por incidência IGEDUC × peso do tópico.
- Dificuldade alvo: **20% fácil · 45% médio · 35% difícil**. Mais difícil que a
  média de Trindade porque o público é médico e o corte é 70.
- Critério de aceite: nenhum tópico abaixo de 16; nenhuma disciplina fora de
  ±3 p.p. da cota; 1.000 é o piso para publicar, 1.200 é a meta.

## 5. Padrão das questões (calibração IGEDUC aplicada à Medicina)

Base: `docs/igeduc-question-calibration.md` (260 questões IGEDUC medidas).

| Métrica | Alvo |
|---|---|
| Enunciado | média ≥ 450 caracteres; ≥ 60% acima de 300; nenhum abaixo de 120 |
| Formato | ~77% "Considerando… assinale a correta"; **18–28% multi-item** (I–III/IV, combinações pospostas em ordem não crescente) |
| Pedido de alternativa incorreta | ≤ 5% |
| Alternativas | mediana ≈ 85 caracteres; distrator com erro nomeável |
| Explicação | justifica a correta **e** desmonta cada distrator |
| Norma/diretriz | citada quando couber, sempre com versão; nunca inventar artigo, dose ou valor de corte |

**Caso clínico.** A calibração mediu 7% de situação concreta nos cadernos de
saúde de nível médio/técnico. Para médico isso não se sustenta sem medição:
na F1, buscar provas **IGEDUC de Médico** (outros municípios, 2024–2026),
medir o percentual de vinheta clínica e registrar em
`igeduc-question-calibration.md`. Até lá, hipótese de trabalho: **30–40% de
vinhetas** em CE, com cenário coerente com a realidade do cargo — UPA/hospital
de pequeno porte do Sertão do Araripe, transferência inter-hospitalar,
regulação, SAMU, recursos limitados.

**Fontes clínicas permitidas** (registrar a versão usada no campo de
referência de cada questão): diretrizes AHA/ILCOR vigentes; ATLS vigente;
Surviving Sepsis Campaign vigente; protocolos e manuais do Ministério da Saúde
(PCDT, manejo de arboviroses, acidentes por animais peçonhentos, notificação
compulsória vigente); Código de Ética Médica (Resolução CFM nº 2.217/2018 e
alterações); normas CFM sobre declaração de óbito e prontuário. Onde houver
divergência entre diretriz internacional e protocolo do MS, a questão ou evita
o ponto ou declara a referência no enunciado.

## 6. Antivício e antipadrão — especificação

Um item com vício é aquele que o aluno acerta **sem saber a matéria**, ou que o
aluno reconhece como "fabricado" pela repetição de molde. As travas abaixo são
bloqueantes (o build falha), salvo quando marcado "aviso".

### 6.1 Pistas na alternativa correta

| # | Vício | Trava |
|---|---|---|
| V1 | Gabarito concentrado | 18–22% por letra em cada disciplina; repetição da letra anterior 14–26%; sequência máxima 3; sem periodicidade (já existe em `scripts/audit_question_bank.py`) |
| V2 | Correta é a mais longa | correta é a alternativa mais longa em **≤ 28%** das questões (acaso = 20%); razão correta/média das erradas ≤ 1,5 por questão |
| V3 | Correta é a mais curta | idem, ≤ 28% |
| V4 | Absolutos só nos distratores | "sempre", "nunca", "exclusivamente", "apenas", "em qualquer caso": taxa na correta ≥ 60% da taxa nos distratores (a correta também precisa ser absoluta quando o fato é absoluto) |
| V5 | Ressalvas só na correta | "em regra", "geralmente", "pode", "preferencialmente": taxa na correta ≤ 1,6× a dos distratores |
| V6 | Eco do enunciado | sobreposição lexical enunciado↔alternativa: a correta é a de maior sobreposição em ≤ 30% das questões |
| V7 | Valor numérico do meio | em alternativas numéricas (doses, escores, prazos), posição da correta na ordem numérica distribuída de modo uniforme (χ², p > 0,05) |
| V8 | Convergência em multi-item | o item romano mais frequente nas cinco combinações não pode prever o gabarito acima do acaso; combinações fora de ordem crescente |
| V9 | Pares opostos | no máximo 15% das questões com duas alternativas que são negação uma da outra |
| V10 | "Todas/nenhuma das anteriores" | proibido |

### 6.2 Padrões de molde (a "cara de IA")

| # | Padrão | Trava |
|---|---|---|
| P1 | Abertura repetida | nenhum 6-grama inicial em mais de 2% do banco; "Considerando" liberado, mas a continuação varia |
| P2 | Frases-muleta | lista de bloqueio: "é fundamental", "vale ressaltar", "nesse contexto", "desempenha papel crucial", "de forma holística", "abordagem multifacetada", "é importante destacar", excesso de travessão (> 1 por enunciado) |
| P3 | Paciente-molde | nenhum par (idade, sexo, queixa) repetido mais de 2 vezes; sem nomes próprios recorrentes; matriz de cenários (idade × sexo × comorbidade × local × sinais vitais) sorteada antes da redação |
| P4 | Quase-duplicata | similaridade de shingles (MinHash, k = 5) ≥ 0,80 bloqueia — dentro do curso **e contra todos os `content/*-v3.json`** |
| P5 | Distrator reciclado | o mesmo corpo de alternativa errada aparece no máximo 2 vezes no banco |
| P6 | Explicação-molde | nenhum 8-grama inicial de explicação em mais de 3% do banco |
| P7 | Vazamento entre questões | enunciado de uma questão não pode conter o fato-chave que responde outra da mesma aula (checagem pela revisão independente, amostral) |
| P8 | Aula copiada na correta | a correta não reproduz ≥ 12 palavras seguidas da aula (aviso) |

### 6.3 Testes cegos (a prova real de que não há pista)

1. **Teste sem enunciado:** um modelo independente vê **só as cinco
   alternativas** e escolhe uma. Taxa de acerto no banco inteiro deve ficar
   **≤ 30%** (acaso 20%); por disciplina, ≤ 33%. Questões acertadas de forma
   consistente (3 de 3 tentativas) sem enunciado vão para reescrita.
2. **Resolução cega com enunciado:** outro modelo, sem ver o gabarito, resolve
   a questão e justifica. Divergência do gabarito, ou duas alternativas
   defensáveis, **bloqueia** a questão até revisão.
3. **Revisão médica humana:** 10% estratificado por tópico + 100% das questões
   marcadas nos testes 1–2, por médico com CRM ativo. Recomendação forte do
   editorial: é conteúdo clínico com doses e condutas; a auditoria só por IA,
   adotada no Enfermeiro, não é suficiente aqui.

### 6.4 Como a ordem das alternativas nasce

A questão é redigida como conjunto (1 correta + 4 distratores com o erro
nomeado em metadado), **sem posição**. O builder atribui as posições por
embaralhamento com restrições (V1, V7, V8) usando semente fixa por questão —
reprodutível e sem o passo posterior `rebalance-answer-key.mjs`, cuja ordem de
execução já causou regressão (`content-authoring-handoff.md` §12).

## 7. Aulas

Uma aula por tópico do Anexo, 4.000–9.000 caracteres (menor aula do
Farmacêutico: 4.132), estrutura fixa:

1. o que o edital pede (tópico literal);
2. teoria objetiva, com quadros de conduta/algoritmos em texto;
3. **como a IGEDUC cobra** (formato e pegadinhas típicas do tópico);
4. armadilhas clínicas e distinções finas;
5. referências com versão.

Trava de alinhamento: todo fato-chave cobrado nas questões de uma aula precisa
estar na teoria dessa aula (checagem por IA na revisão independente). A aula é
escrita **antes** do lote de questões do tópico.

## 8. Linha de produção (IA + gates)

Para cada tópico, em lotes de 16:

```
matriz de slots (tópico × subtópico × dificuldade × formato × cenário)
  → aula
  → redação do lote (sem posição de gabarito)
  → travas automáticas V1–V10, P1–P6, P8   (script, bloqueante)
  → teste sem enunciado + resolução cega   (modelo independente)
  → revisão médica amostral                 (humano)
  → builder: posições, schema v3, manifesto
  → audit_question_bank.py contra todos os cursos
```

Formato do arquivo de autoria (`content/medico-plantonista-exu/<disciplina>-<nn>-<tópico>.json`):
aula + `questions[]` com `statement`, `correct`, `distractors[]` (cada um com
`body` e `error_type`: troca de conceito, extrapolação, inversão, dose/valor,
conduta fora de ordem…), `explanation`, `reference` (norma/diretriz + versão),
`difficulty`, `format` (`padrao` | `multi_item` | `caso_clinico`),
`scenario_slot`. O `id` segue a convenção do handoff de autoria (§5).

## 9. Implantação no APROVA

O APROVA nasceu para um único concurso. A implantação de Exu é o primeiro
teste de multiconcurso; o plano mantém tudo **aditivo** e com comportamento
de Trindade inalterado.

### 9.1 Identidade do módulo

Os slugs de módulo atuais são genéricos (`enfermeiro`, `farmaceutico`, `acs`).
Se Exu ganhar outro cargo com o mesmo nome, o slug colide. Convenção a partir
de agora: **slug de módulo inclui o concurso**.

- módulo: `medico-plantonista-exu-pe-2026` — "Médico Plantonista — Exu/PE 2026";
- curso: `medico-plantonista-exu-pe-2026`;
- `exam_date = 2026-10-18`.

Os slugs de Trindade não mudam (renomear quebra `module_slug` dos manifestos e
o entitlement).

### 9.2 Migrations (aditivas, no-op até o import)

**Numeração não reservada.** A linha de produção termina em `000021`, mas
`000022`–`000025` já existem em branches abertas: `content/auxiliar-administrativo-trindade-2026`
(+330 commits sobre a produção, contém `audit/aaa-product-ux` e
`feat/admin-student-monitoring`) usa `000022_student_payment_status` a
`000025_single_active_login`, e `feat/programa-parceiros-aprova` usa outro
`000022_legal_acceptances` — colisão que precisa ser resolvida por quem
integrar essas branches. O código de plataforma desta frente parte da linha
canônica **depois** dessa integração e usa os próximos números livres
(`N` e `N+1` abaixo). A `000024_mock_exam_feedback_mode` altera o simulado, então
a mudança de pontuação é construída em cima dela.

- `N_medico_plantonista_exu_module` — cria módulo, vincula curso, define
  `exam_date` e `exam_weight_percent` (modelo: `000016`).
- `N+1_exam_scoring` — colunas **nulas por padrão**:
  `subjects.points_per_question NUMERIC(5,2)`, `subjects.exam_group TEXT`,
  `modules.pass_min_points NUMERIC(6,2)`, `modules.fail_on_zero_group BOOLEAN
  DEFAULT false`. Com NULL, o simulado se comporta exatamente como hoje —
  Trindade não muda.

### 9.3 API e web

- `internal/httpserver/mock_exams.go`: quando o curso tiver pontuação
  configurada, `mockExamResult` passa a trazer `points`, `max_points`,
  `by_group[]` (acertos e pontos por grupo), `passed` e
  `eliminated_by_zero_group`. Campos opcionais no JSON — o front atual ignora.
- Web: tela de resultado do simulado mostra "72,5 / 100 — aprovado
  (corte 70)" e alerta de grupo zerado; painel mostra contagem regressiva a
  partir de `exam_date`.
- Testes: `admin_test.go`/testes de simulado cobrindo curso com e sem
  pontuação (regressão de Trindade).

### 9.4 Conteúdo

- Gerador próprio `content/tools/build-medico-plantonista-exu-manifest.mjs`
  lendo **só** `content/medico-plantonista-exu/` — fora do staging
  compartilhado, fora do mecanismo de congelamento e das camadas de expansão de
  Trindade. É o modelo do Professor Ensino Infantil, que "já nasce sem os
  vícios".
- Português de CG: **não** reaproveitar questões de Trindade (política de 0%
  de reuso literal — o mesmo aluno pode ter os dois módulos). Aulas podem
  reaproveitar estrutura conceitual, com texto próprio.
- `scripts/audit_question_bank.py` ganha as travas V2–V10 e P1–P6/P8 como
  modo `--strict` (aplicado ao curso novo; cursos de Trindade continuam no
  modo atual até decisão editorial).
- Depois do primeiro import, o curso entra em
  `content/question-expansion-baseline.json` para herdar a trava de
  "contagem nunca diminui".

### 9.5 Ida à produção

Segue `content-authoring-handoff.md` §10, com duas diferenças:

1. **Import sem `-replace`**: o slug é novo, então o import é puramente
   aditivo e não toca nenhum curso de Trindade.
2. **Depois de publicado, nunca `-replace`**: ele apaga histórico de aluno
   (`content-authoring-handoff.md` §10.1). Correção pós-publicação usa a
   desativação reversível de questões (`000021_question_active` e as
   ferramentas de retificação da GCM). Por isso a meta é publicar o banco
   **completo** de uma vez, e não em ondas.

Sequência: snapshot do disco → confirmar `schema_migrations` (versão e
`dirty = false`) → migrations de módulo e pontuação → release API/web
(`cloudbuild-release.yaml`) → dry-run → import → pesos e pontuação → conferir
contagens → smoke test com entitlement de admin → **autorização** →
`is_published = true` → liberar `user_modules` para compradores.

## 10. Cronograma

| Data | Marco |
|---|---|
| 23/09 | Plano e handoff (este commit) |
| até 25/09 | **F0**: Anexo transcrito, currículo JSON, blueprint de CG |
| 24–27/09 | F1: calibração em provas IGEDUC de Médico; matriz de slots; migrations de módulo e pontuação + API + testes |
| 26/09–03/10 | F2: aulas e questões, CE primeiro (75% da nota), ~150 questões/dia com gates |
| 27/09–04/10 | F4: travas antipadrão no script; testes cegos por lote; revisão médica amostral |
| 04/10 | Congelamento do banco: ≥ 1.000 aprovadas (meta 1.200), manifesto e dry-run |
| 05/10 | Produção: migrations, release, import, smoke test, publicação autorizada |
| 05–18/10 | Suporte: correções só por desativação reversível; simulados completos |

Caminho crítico: F0. Cada dia de atraso na transcrição do Anexo sai da janela
de uso do aluno antes da prova.

## 11. Riscos

| Risco | Mitigação |
|---|---|
| Anexo indisponível | ação do responsável (liberar domínio ou anexar PDF); sem isso não há autoria |
| Erro clínico (dose, conduta, diretriz desatualizada) | referência com versão obrigatória; resolução cega; revisão médica humana |
| Vício detectável pelo aluno | travas V/P bloqueantes + teste sem enunciado |
| Reuso com Trindade | P4 contra todos os manifestos; banco próprio |
| Regressão em Trindade | migrations com NULL = comportamento atual; testes com e sem pontuação; import sem `-replace` |
| Prazo | CE primeiro; 1.000 como piso de publicação; publicação única em 05/10 |
| Data da prova alterada | reconfirmar na F0 e na semana da prova; `exam_date` é só um UPDATE |
