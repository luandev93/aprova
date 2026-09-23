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
| Disciplinas | 4 | **5**: Português, História e Geografia de Exu, Direito Administrativo (Gerais); Conhecimentos Profissionais, Saúde Pública (Específicos) |
| Pontuação | 1 ponto por questão | **Gerais 1,25 · Específicos 2,5** (25 + 75 = 100) |
| Corte | — | **≥ 70 pontos e nenhuma disciplina zerada** (item 3.1.5) |
| Horário | — | domingo à tarde, 14h–18h (4 horas) |
| Simulado APROVA | conta acertos | **precisa contar pontos, corte e disciplina zerada** |

Consequência pedagógica que o produto deve mostrar ao aluno: Conhecimentos
Específicos valem 75% da nota. Exemplo: 25/30 em Específicos (62,5) + 6/20 em
Gerais (7,5) = 70 — aprovado. Já 20/30 em Específicos (50) exige 16/20 em
Gerais. E o risco escondido: História e Geografia de Exu e Direito
Administrativo têm **só 5 questões cada** — errar as cinco elimina o candidato
mesmo com 90 pontos. O banco e o simulado são desenhados em cima disso.

## 3. Gate F0 — edital literal ✅ concluído em 23/09/2026

Transcrito em [`content/medico-plantonista-exu-pe-2026-curriculum.json`](../content/medico-plantonista-exu-pe-2026-curriculum.json)
a partir do PDF consolidado (52 páginas, última atualização 15/09/2026,
SHA-256 registrado no arquivo). Os 82 títulos de tópico foram conferidos
automaticamente contra o texto do edital — todos literais.

| Disciplina | Grupo | Questões | Pontos | Tópicos | Página |
|---|---|---:|---:|---:|---:|
| Língua Portuguesa | Gerais | 10 | 12,5 | 15 | 31 |
| História e Geografia de Exu (PE) | Gerais | 5 | 6,25 | 10 | 31 |
| Direito Administrativo | Gerais | 5 | 6,25 | 9 | 31 |
| Conhecimentos Profissionais — Médico Plantonista | Específicos | 15 | 37,5 | 30 | 41 |
| Saúde Pública | Específicos | 15 | 37,5 | 18 | 41 |
| **Total** | | **50** | **100** | **82** | |

Cargo: 2 vagas (1 ampla concorrência + 1 PcD), R$ 2.200,00 por plantão,
24 horas semanais; requisito: graduação em Medicina e CRM ativo na posse.
Prova confirmada para **18/10/2026**; CCI até 09/10.

## 4. Dimensionamento do banco (1.200)

Distribuição por disciplina, ponderando **pontos**, **quantidade de itens na
prova** e **número de tópicos** (cada tópico precisa de cobertura mínima):

| Disciplina | Itens na prova | Tópicos | Questões no banco | Por tópico |
|---|---:|---:|---:|---|
| Língua Portuguesa | 10 | 15 | **200** | 12–20 (interpretação 20, concordância 16) |
| História e Geografia de Exu (PE) | 5 | 10 | **110** | 11 |
| Direito Administrativo | 5 | 9 | **110** | 12–13 |
| Conhecimentos Profissionais — Médico Plantonista | 15 | 30 | **480** | 16 |
| Saúde Pública | 15 | 18 | **300** | 16–17 |
| **Total** | 50 | 82 | **1.200** | |

- Específicos somam 780 (65%) e Gerais 420 (35%), mais peso onde está a nota.
- A menor disciplina (110) garante 22 simulados completos sem repetir item.
- A cota por tópico está no campo `target_questions` do currículo.
- Dificuldade alvo global: **aprox. 30% fácil · 40% médio · 30% difícil**. A classificação decorre do nível cognitivo: item difícil deve exigir integração de regras, exceções, aplicação clínica ou diferenciação entre conceitos próximos; não basta alongar o enunciado.
- Critério de aceite: nenhum tópico abaixo da cota menos 2; nenhuma disciplina
  fora de ±3 p.p. da cota; 1.000 é o piso para publicar, 1.200 é a meta.

### Riscos específicos de disciplina

- **História e Geografia de Exu:** o maior risco de erro factual do banco.
  Não existe literatura consolidada como em Medicina ou Direito, e é
  exatamente onde a IA inventa. Regra: **toda questão cita a fonte primária**
  (IBGE Cidades, site e leis municipais de Exu, Assembleia/Governo de PE,
  Fundaj, IPHAN, Condepe/Fidem) e nenhum dado numérico entra sem fonte com
  data. Tópico sem fonte suficiente fica com cota menor, sem enchimento.
  A base de fatos conferidos está em
  [`content/medico-plantonista-exu/fontes/historia-geografia-exu-fatos.json`](../content/medico-plantonista-exu/fontes/historia-geografia-exu-fatos.json):
  só fatos `CONFIRMADO_*` podem virar gabarito, e toda questão da disciplina
  exige conferência humana na página oficial antes de `VALIDADA`. Nenhuma
  prova anterior cobrou História de Exu; a IGEDUC cobrou "História e
  Geografia do município" em Pombos (2023) e Itapissuma (2024). Essas provas
  não trazem conteúdo de Exu: mostram **que tipo de fato e que fonte a banca
  usa para qualquer município** — limite por direção, dado do IBGE cobrado
  por faixa ("superior a 25 mil habitantes"), unidades de paisagem no
  vocabulário dos diagnósticos do SGB/CPRM, arranjo produtivo regional e
  fato estadual ligado ao município (Revolução de 1817). Para Exu, isso
  aponta para IBGE (Histórico e Panorama), diagnóstico do SGB e o elo
  Bárbara de Alencar–1817. O edital de Exu não indica material oficial para
  a disciplina (ao contrário de Itapissuma, que publicou e-books).
- **Saúde Pública:** mesmos temas da Saúde Pública de Trindade. A regra de 0%
  de reuso literal vale; a trava P4 compara contra todos os manifestos.
- **Direito Administrativo:** base na Constituição, nas Leis 8.429/1992
  (redação da Lei 14.230/2021), 9.784/1999, 8.987/1995 e na doutrina
  majoritária. A Lei 14.133/2021 só entra quando o tópico pedir.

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
`igeduc-question-calibration.md`. Até haver amostra específica suficiente de Médico, prevalece a calibração editorial observada da banca: **situações clínicas com parcimônia, sem transformar o banco em coleção de vinhetas**. Em lote de 16, 2–4 casos concretos são suficientes quando o tópico comportar; os demais formatos variam entre regra/exceção, pergunta direta, aplicação curta e multi-item.

**Fontes clínicas permitidas** (registrar a versão usada no campo de
referência de cada questão): diretrizes AHA/ILCOR vigentes; ATLS vigente;
Surviving Sepsis Campaign vigente; protocolos e manuais do Ministério da Saúde
(PCDT, manejo de arboviroses, acidentes por animais peçonhentos, notificação
compulsória vigente); Código de Ética Médica (Resolução CFM nº 2.217/2018 e
alterações); normas CFM sobre declaração de óbito e prontuário. Onde houver
divergência entre diretriz internacional e protocolo do MS, a questão ou evita
o ponto ou declara a referência no enunciado.

### 5.1 Norma editorial obrigatória — atualização de 23/09/2026

- **Originalidade absoluta:** provas reais/IGEDUC servem para calibrar estrutura, extensão, pegadinha e nível cognitivo; copiar literalmente ou fazer paráfrase superficial é proibido. Fidelidade é cognitiva e estrutural, não textual.
- **Cinco alternativas exatas:** uma correta e quatro distratores distintos, plausíveis e profissionalmente defensáveis até a análise do ponto-chave. Distrator absurdo, palavra inventada ou erro caricatural não passa no gate editorial.
- **Dificuldade global 30/40/30:** difícil exige integração, exceção, caso concreto ou conceitos próximos; tamanho não define dificuldade.
- **Explicação pedagógica:** fundamenta a correta e desmonta as armadilhas relevantes, sem citar letra de gabarito.
- **Gabarito sem padrão detectável:** equilíbrio global é desejável, mas não se força alternância, rotação ou compensação; repetições naturais são permitidas e auditadas por sequência, adjacência, blocos, lag e transições.
- **Variação de formato:** evitar dezenas de itens idênticos. Usar pergunta direta, regra/exceção, aplicação, caso concreto, assertivas e outros formatos compatíveis com a banca.
- **Perfil IGEDUC acima de criatividade livre:** questões inéditas devem parecer da mesma família editorial das provas medidas, sem reproduzir texto-fonte.
- **Fonte primária vigente:** fatos técnicos mutáveis usam diretriz, norma ou manual oficial vigente; não se inventam referências, doses, artigos ou valores.
- **Cobertura e legislação:** só tópicos do edital; nenhuma lei federal é transportada automaticamente para regime municipal sem fundamento aplicável.
- **Anti-reuso entre cursos:** zero reuso literal e bloqueio de quase-duplicata; além da auditoria lexical, o editor-chefe revisa semelhança semântica e troca de contexto superficial.
- **Classificação e status:** questão original segue como `INEDITA_APROVA_VALIDADA` no manifesto técnico legado, mas seu `review_status` autoral permanece `PENDENTE` até revisão. “Produzida” não significa validada editorialmente.
- **Gate semântico do editor-chefe:** bloqueia ambiguidade, duas respostas defensáveis, pegadinha injusta, dado desatualizado, distrator impossível, explicação incompleta ou diferença irrelevante entre opções.
- **Qualidade prevalece sobre volume:** 1.000+ é piso de quantidade, não licença para repetição ou superficialidade.

### 5.2 Calibração específica em provas médicas IGEDUC — anexos de 23/09/2026

Foram medidos os blocos profissionais de três cadernos reais anexados pelo responsável pelo produto, sem incorporar texto das questões ao banco:

| Caderno | Questões profissionais medidas | Média do enunciado | Mediana | >300 caracteres | Multi-item/assertivas |
|---|---:|---:|---:|---:|---:|
| Médico — Altos/PI | 30 | 754 | 709 | 83% | 67% |
| Médico Plantonista — Salgueiro/PE | 15 | 110 | 103 | 0% | 0% |
| Médico Plantonista — Jati/CE | 30 | 717 | 785 | 70% | 67% |

**Leitura editorial:** o perfil médico da IGEDUC é bimodal. Altos e Jati usam preâmbulos longos e forte presença de assertivas; Salgueiro usa perguntas diretas e curtas. Portanto, não reproduzir um único caderno. Em lotes de 16, alternar itens diretos, 4–6 multi-item e 2–4 situações clínicas quando o tópico comportar, mantendo o alvo global de dificuldade e as travas antipadrão. O alvo de média ≥400 continua conservador porque preserva carga de leitura sem eliminar o estilo direto observado em Salgueiro. A originalidade permanece absoluta: a amostra serve somente para estrutura e nível cognitivo.

## 6. Antivício e antipadrão — especificação

Um item com vício é aquele que o aluno acerta **sem saber a matéria**, ou que o
aluno reconhece como "fabricado" pela repetição de molde. As travas abaixo são
bloqueantes (o build falha), salvo quando marcado "aviso". Travas estatísticas
(distribuições e proporções) só bloqueiam a partir de 50 questões na
disciplina; abaixo disso, com lotes ainda pequenos, geram aviso. Travas por
questão bloqueiam sempre.

### 6.1 Pistas na alternativa correta

| # | Vício | Trava |
|---|---|---|
| V1 | Gabarito concentrado ou em sequência previsível | 18–22% por letra em cada disciplina; repetição da letra anterior 14–26%; sequência máxima 3; sem periodicidade; blocos de 5 com exatamente A–E ≤ 15%; coincidência por defasagem de 2 a 8 ≤ 30%; ≥ 20 dos 25 tipos de transição entre letras |
| V11 | Explicação ou enunciado cita a letra | "alternativa C", "letra B", "opção D": proibido — a posição é atribuída depois da redação |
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
| P2 | Frases-muleta | lista de bloqueio: "é fundamental", "vale ressaltar", "nesse contexto", "desempenha papel crucial", "de forma holística", "abordagem multifacetada", "é importante destacar"; mais de um travessão por enunciado gera aviso |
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

Formato do arquivo de autoria — caminho exato no campo `authoring_file` de
cada tópico do currículo (ex.: `content/medico-plantonista-exu/cp-01-acidente-vascular-cerebral-avc.json`),
validado por `content/tools/build-medico-plantonista-exu-manifest.mjs`:

```json
{
  "topic_key": "cp-01",
  "lesson": { "title": "Aula — …", "content_markdown": "≥ 4.000 caracteres" },
  "questions": [{
    "id": "cp-01-001",
    "format": "padrao | multi_item | caso_clinico",
    "difficulty": "FACIL | MEDIO | DIFICIL",
    "review_status": "PENDENTE | VALIDADA | BLOQUEADA",
    "statement": "…",
    "correct": "…",
    "distractors": [{ "body": "…", "error_type": "troca de conceito | extrapolação | inversão | dose/valor | conduta fora de ordem | …" }],
    "explanation": "justifica a correta e desmonta cada distrator, sem citar letra",
    "reference": "norma ou diretriz com versão",
    "scenario": { "age": 58, "sex": "M", "complaint": "…", "setting": "UPA" }
  }]
}
```

`distractors` tem exatamente 4 itens; `scenario` é obrigatório em
`caso_clinico`; `multi_item` exige itens `I.` e `II.` em linhas próprias. O
builder acrescenta a referência ao fim da explicação e atribui as posições.

Ciclo por lote:

```bash
node content/tools/build-medico-plantonista-exu-manifest.mjs
python3 scripts/audit_antipadrao.py content/medico-plantonista-exu-pe-2026-v3.json \
  --content-dir content --authoring-dir content/medico-plantonista-exu
python3 scripts/audit_question_bank.py content/medico-plantonista-exu-pe-2026-v3.json content
(cd apps/api && go run -mod=vendor ./cmd/content-import -file ../../content/medico-plantonista-exu-pe-2026-v3.json -dry-run)
```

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
  `modules.pass_min_points NUMERIC(6,2)`, `modules.fail_on_zero_subject BOOLEAN
  DEFAULT false`. Com NULL, o simulado se comporta exatamente como hoje —
  Trindade não muda. Valores de Exu: 1,25 (três disciplinas Gerais), 2,5 (duas
  Específicas), corte 70, eliminação por disciplina zerada.

### 9.3 API e web

- `internal/httpserver/mock_exams.go`: quando o curso tiver pontuação
  configurada, `mockExamResult` passa a trazer `points`, `max_points`,
  pontos em cada item de `by_subject[]`, `by_group[]`, `passed` e
  `zeroed_subjects[]`. Campos opcionais no JSON — o front atual ignora.
- Web: tela de resultado do simulado mostra "72,5 / 100 — aprovado
  (corte 70)" e alerta de disciplina zerada ("0/5 em Direito Administrativo:
  eliminado mesmo com nota acima de 70"); painel mostra contagem regressiva a
  partir de `exam_date`; duração padrão do simulado completo 240 minutos.
- Testes: `admin_test.go`/testes de simulado cobrindo curso com e sem
  pontuação (regressão de Trindade).

#### O simulado é 100% do cargo? Estado verificado no código (`cf961c2`)

**Conteúdo: sim.** O simulado é gerado por curso (um curso por cargo), só
depois de checar o acesso do aluno ao módulo. O modo completo sorteia apenas
entre as disciplinas do curso, só questões ativas e só questões ligadas a
tópicos `OFICIAL` do edital (`selectRandomQuestionIDs`, `officialOnly`). No
curso de Exu os 82 tópicos são `OFICIAL`, e nenhuma questão de Trindade
pode entrar.

**Proporção: sim, com os pesos gravados.** Com 50 questões e pesos
20/10/10/30/30, sai exatamente 10/5/5/15/15. Sem pesos gravados, o sistema
divide igualmente, com 10 por disciplina. Isso está provado em
`apps/api/internal/httpserver/mock_exams_medico_exu_test.go`. Os pesos
entram na migration do módulo e precisam ser **reaplicados depois de todo
import com `-replace`**, que os zera.

**Fidelidade à prova: ainda não.** Lacunas, todas para a F3:

| Lacuna | Hoje | Alvo para Exu |
|---|---|---|
| Quantidade | aluno escolhe; padrão 20 | 50 no "simulado oficial do cargo" |
| Tempo | padrão 60 min; máximo 120 | 240 min (14h–18h) |
| Nota | conta acertos | pontos 1,25/2,5, corte 70, eliminação por disciplina zerada |
| Ordem | disciplinas embaralhadas | agrupadas por disciplina, na ordem do Anexo II |
| Correção | imediata | modo "tradicional", só no fim — a frente paralela já implementa (`000024_mock_exam_feedback_mode`) |
| Questões não revisadas | o app filtra só `is_active`, não `review_status` | o builder deste curso exclui `BLOQUEADA` e o build de publicação exige tudo `VALIDADA` |

Proposta: um botão "Simulado oficial do cargo" que preenche esses valores a
partir do curso (quantidade, duração e pontuação vindas da migration de
pontuação), mantendo os modos livres atuais para treino.

### 9.4 Conteúdo

- Gerador próprio `content/tools/build-medico-plantonista-exu-manifest.mjs`
  lendo **só** `content/medico-plantonista-exu/` — fora do staging
  compartilhado, fora do mecanismo de congelamento e das camadas de expansão de
  Trindade. É o modelo do Professor Ensino Infantil, que "já nasce sem os
  vícios".
- Português de CG: **não** reaproveitar questões de Trindade (política de 0%
  de reuso literal — o mesmo aluno pode ter os dois módulos). Aulas podem
  reaproveitar estrutura conceitual, com texto próprio.
- As travas V1–V10 e P1–P6/P8 ficam em um script **novo**,
  `scripts/audit_antipadrao.py`, que importa as funções do
  `audit_question_bank.py` sem modificá-lo (a frente paralela do Auxiliar
  Administrativo também mexe nas ferramentas de gabarito; ver 9.6). Aplica-se
  ao curso novo; cursos de Trindade continuam no modo atual até decisão
  editorial.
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

### 9.6 Convivência com a frente paralela

Outra sessão desenvolve outro cargo ao mesmo tempo (hoje a branch ativa é
`content/auxiliar-administrativo-trindade-2026`). Regras para as duas
avançarem sem conflito:

- **Namespace próprio.** Esta frente só cria ou altera arquivos com
  `medico-plantonista-exu` no caminho, mais os dois scripts novos
  (`scripts/audit_antipadrao.py` e seu teste). Não altera
  `mock_exams.go`, `rebalance-answer-key.mjs`, `audit-answer-key-balance.mjs`,
  `audit_question_bank.py`, `content-import.md` nem os handoffs gerais — a
  frente paralela mexe nos quatro primeiros.
- **Migrations só na integração.** Nenhuma das frentes deve reservar número
  de migration antes de integrar na linha canônica; quem integra por último
  renumera. A colisão `000022` já existente é o exemplo do que evitar.
- **Critério de gabarito compatível.** As travas de sequência de gabarito
  deste plano incorporam as da frente paralela (blocos A–E perfeitos,
  coincidência por defasagem de 2 a 8, diversidade de transições, proibição
  de citar a letra na explicação), para que um único critério valha para
  todos os cursos quando as frentes se encontrarem.
- **Se a outra frente for um cargo de Exu de nível superior**, Português,
  História e Geografia de Exu, Direito Administrativo e (nos cargos de saúde)
  Saúde Pública são idênticos no edital. Nesse caso, combinar uma camada
  comum `content/exu-pe-2026-comum/` em vez de duas equipes escrevendo o mesmo
  tópico; até a combinação, cada frente escreve só no seu namespace.

### 9.7 Isolamento entre Trindade e Exu no app do aluno

Verificado no código de produção (`cf961c2`) e na branch paralela.

**Aluno com um só módulo (só Trindade ou só Exu): não há contaminação.**

- Toda rota do aluno filtra pelo acesso (`user_modules`) e por curso
  publicado: lista de cursos, módulos, disciplinas, aulas, questões,
  simulados, painel e progresso.
- O frontend não tem nada fixo de Trindade nem de Exu: nomes, datas e
  disciplinas vêm do módulo e do curso.
- O conteúdo de Exu fica em arquivos próprios; os manifestos de Trindade não
  mudam, e as ferramentas de gabarito de Trindade não leem o arquivo de Exu.
- As mudanças de plataforma previstas (pontuação por disciplina, simulado
  oficial) usam colunas nulas por padrão: curso sem configuração se comporta
  como hoje. Testes de regressão com e sem pontuação são obrigatórios (9.3).

**Aluno com os dois módulos: três pontos a tratar.**

| Ponto | Hoje | Situação |
|---|---|---|
| Painel e Matérias | enviam o módulo selecionado; o painel sem `module_id` somaria os módulos e usaria a maior data de prova | ok: o frontend sempre envia o módulo |
| Desempenho por tópico (Perfil) | no código de `cf961c2`, agrupava por **título** em todos os módulos | **resolvido**: o filtro por módulo do Perfil já está em produção (confirmado pelo responsável em 23/09) |
| Zerar respostas e zerar simulados (Perfil) | no código de `cf961c2`, apagam o histórico da conta inteira | a confirmar se o filtro novo também limita o "zerar" ao módulo; se não, corrigir o escopo depois da integração |
| Tempo de estudo | por conta | aceitável: é o tempo da pessoa, não do cargo |

**Risco operacional:** o acesso é concedido pelo admin por módulo. Liberar o
módulo errado mostra o curso errado. Na liberação de Exu, conferir o slug
`medico-plantonista-exu-pe-2026`.

## 10. Cronograma

| Data | Marco |
|---|---|
| 23/09 | Plano e handoff; **F0 concluída** (edital enviado pelo responsável) |
| 23–24/09 | F4 (ferramentas): `audit_antipadrao.py` e builder com embaralhamento restrito, com testes |
| 24–26/09 | F1: calibração em provas IGEDUC de Médico; matriz de slots; lote piloto de 16 questões |
| 25/09–03/10 | F2: aulas e questões, Específicos primeiro (75% da nota), ~150 questões/dia com gates |
| 26/09–04/10 | Testes cegos por lote; revisão médica amostral; F3 (plataforma) após integração das branches |
| 04/10 | Congelamento do banco: ≥ 1.000 aprovadas (meta 1.200), manifesto e dry-run |
| 05/10 | Produção: migrations, release, import, smoke test, publicação autorizada |
| 05–18/10 | Suporte: correções só por desativação reversível; simulados completos |

Caminho crítico agora: revisão (testes cegos + revisão médica) de ~1.200
itens em 10 dias, e a F3 depender da integração das branches paralelas.

## 11. Riscos

| Risco | Mitigação |
|---|---|
| Erro factual em História e Geografia de Exu | fonte primária citada em toda questão; cota menor em vez de enchimento |
| Aluno eliminado por disciplina zerada (5 questões) | simulado mostra o risco por disciplina; treino dirigido nas duas disciplinas de 5 questões |
| Conflito com a frente paralela | namespace próprio e migrations só na integração (9.6) |
| Erro clínico (dose, conduta, diretriz desatualizada) | referência com versão obrigatória; resolução cega; revisão médica humana |
| Vício detectável pelo aluno | travas V/P bloqueantes + teste sem enunciado |
| Reuso com Trindade | P4 contra todos os manifestos; banco próprio |
| Regressão em Trindade | migrations com NULL = comportamento atual; testes com e sem pontuação; import sem `-replace` |
| Prazo | Específicos primeiro; 1.000 como piso de publicação; publicação única em 05/10 |
| Data da prova alterada | reconfirmar com o CCI (até 09/10) e na semana da prova; `exam_date` é só um UPDATE |
