# APROVA — Handoff de autoria de conteúdo

Como acrescentar **questões** e **material de estudo (aulas)** aos cursos, gerar os
manifestos e levar isso à produção sem perder conteúdo nem quebrar o app.

Estado de referência deste documento: commit `b7a38b1`, branch
`claude/aprova-app-structure-build-sjjy5p`, seis cursos importados e publicados.

---

## 1. Regra que governa tudo

A política de conteúdo é **estritamente aditiva**:

- questão existente se **preserva**;
- questão nova se **acrescenta**;
- remover, substituir ou rebaixar questão antiga é **proibido**;
- contagem por curso **nunca** pode diminuir.

Toda trava do repositório existe para garantir isso. Se uma trava barrar seu
trabalho, entenda o que ela protege antes de mexer nela — em geral o certo é
ajustar a forma do conteúdo, não desligar a verificação.

---

## 2. Onde o conteúdo mora

Quatro camadas, e confundi-las é a causa mais comum de trabalho perdido:

| Camada | Caminho | O que é |
|---|---|---|
| Staging | `content/staging/*.json` | Aula + banco de questões, uma por tópico do edital. É aqui que se escreve na maior parte dos casos. |
| Cópia de módulo | `content/module-source/<curso>/*.json` | **Cópia separada** do staging para ACE, Farmacêutico e Técnico. Editar só o staging não alcança esses três. |
| Camada autoral | `content/question-expansion-authored/*.json` | Os 1.080 itens `DIFICIL` da expansão de 30%. Entram nos manifestos por um passo próprio. |
| Bancos do Professor I | `content/professor-i/*-bank.json` | Fonte **generativa**: o gerador do Professor I reescreve o staging a partir daqui. Editar o staging dele é inútil. |

O produto final de tudo isso são os seis manifestos schema v3 em `content/*-v3.json`.
**Só o manifesto é importado para o banco.** Staging nunca é importado direto.

---

## 3. Qual curso lê de onde

Esta é a tabela que evita a maior parte dos erros:

| Curso | Gerador | Lê de | Reescreve o manifesto? |
|---|---|---|---|
| ACS | `build-acs-manifest.mjs` | `content/staging/` | Sim |
| Enfermeiro | `build-enfermeiro-manifest.mjs` | `content/staging/` | Sim |
| ACE | `build-added-module-manifests.mjs` | `content/module-source/ace/` | **Não** (congelado) |
| Farmacêutico | `build-added-module-manifests.mjs` | `content/module-source/farmaceutico/` | **Não** (congelado) |
| Técnico de Enfermagem | `build-added-module-manifests.mjs` | `content/module-source/tecnico-enfermagem/` | **Não** (congelado) |
| Professor I | `build-professor-i-anos-iniciais-manifest.mjs` | `content/professor-i/*-bank.json` | Sim (e reescreve o staging) |
| Professor Ensino Infantil | `build-professor-ensino-infantil-manifest.mjs` | `content/professor-infantil/*.json` | Sim — curso próprio, mesclado em `87a5fa1` (seção 15); já nasce sem os vícios de gabarito/comprimento, não passa pelo `rebalance-answer-key.mjs` |

### O mecanismo de congelamento

`build-added-module-manifests.mjs` considera congelado todo curso listado em
`content/question-expansion-baseline.json` — hoje os seis. Para ACE, Farmacêutico e
Técnico ele então **apenas valida** o manifesto existente e o reporta como
`PRESERVED_FROZEN_BASELINE`, sem reescrever. Isso protege a expansão aplicada, mas
significa que **conteúdo novo nesses três módulos não chega ao manifesto por esse
gerador**. É uma inconsistência conhecida da arquitetura: ACS e Enfermeiro não têm
essa guarda e por isso incorporam conteúdo novo normalmente.

Consequência prática hoje: as 176 questões da camada aditiva de Saúde Pública estão
em ACS e Enfermeiro, mas **não** em ACE e Técnico, apesar de os arquivos de origem já
estarem sincronizados nas duas cópias.

### Blocos compartilhados

Alguns blocos servem vários cursos ao mesmo tempo — mexer neles rende muito:

- `content/staging/saude-publica-*.json` (15 aulas) → ACS, ACE, Enfermeiro, Técnico
- `content/staging/portugues-*.json`, `informatica-*.json` → ACS
- Farmacêutico tem Saúde Pública própria (`farmaceutico-saude-publica-*.json`)
- Professor I não tem Saúde Pública

---

## 4. Ordem obrigatória de regeneração

Rodar fora de ordem **descarta as 1.080 questões da expansão sem emitir erro**.

```bash
cd ~/aprova
node content/tools/build-acs-manifest.mjs
node content/tools/build-enfermeiro-manifest.mjs
node content/tools/build-added-module-manifests.mjs
node content/tools/build-professor-i-anos-iniciais-manifest.mjs
node content/tools/sanitize-professor-i-public-references.mjs
node content/tools/apply-authored-question-expansion.mjs   # sempre depois dos builds
node content/tools/rebalance-answer-key.mjs                # SEMPRE por último
```

`apply-authored-question-expansion.mjs` remove as questões marcadas
`[EXPANSAO_DIFICIL_30]` dos tópicos que vai tocar e reinsere as versões curadas da
camada autoral. Questões **sem** esse marcador ele preserva — é por isso que a camada
aditiva sobrevive ao passo.

O passo `sanitize-professor-i-public-references.mjs` é obrigatório depois do gerador do
Professor I: o build injeta no markdown as evidências de calibração (incluindo
referências a prova de outro município) e o sanitize as remove do conteúdo público.
Rodar o build sem o sanitize publica essas referências para o aluno.

`rebalance-answer-key.mjs` corrige o vício de gabarito concentrado numa letra
(ver seção 8, trava "Equilíbrio de gabarito"): reordena as 5 alternativas de cada
questão — sem tocar em enunciado, explicação ou corpo de alternativa — para que o
gabarito fique perto de 20% por letra em cada disciplina **e** nenhuma letra se
repita mais de 3 vezes seguidas na ordem aula a aula (cota balanceada sozinha não
evita sequência longa por acaso). É determinístico (mesma entrada produz a mesma
saída) e por isso precisa ser o **último** passo: qualquer gerador ou aplicador que
rode depois dele reintroduz questões na ordem original e desfaz o rebalanceamento
delas.

---

## 5. Formato de um arquivo de staging

```json
{
  "version": 1,
  "curriculum": {
    "discipline": "Saúde Pública",
    "topic": "Sistema Único de Saúde (SUS)",
    "position": 12,
    "source_section": "II.I",
    "course_slug": "acs-trindade-pe-2026"
  },
  "lesson": {
    "title": "Aula 12 — Sistema Único de Saúde (SUS)",
    "objective": "Uma frase sobre o recorte da aula.",
    "content_markdown": "# Aula 12 — ...\n\n## 1. Seção\nTexto...",
    "question_pool_policy": { "minimum_target": 26 },
    "questions": [
      {
        "id": "APROVA-SP-SUS-101",
        "source_type": "INEDITA_APROVA_VALIDADA",
        "difficulty": "MEDIO",
        "statement": "Enunciado completo, com comando de prova.",
        "options": [
          { "position": 1, "body": "Alternativa A", "is_correct": true },
          { "position": 2, "body": "Alternativa B", "is_correct": false },
          { "position": 3, "body": "Alternativa C", "is_correct": false },
          { "position": 4, "body": "Alternativa D", "is_correct": false },
          { "position": 5, "body": "Alternativa E", "is_correct": false }
        ],
        "explanation": "Por que a correta está certa e por que a pegadinha falha.",
        "topic_tags": ["Sistema Único de Saúde (SUS)", "Constituição Federal"]
      }
    ]
  }
}
```

Invariantes que as travas cobram:

- exatamente **5 alternativas**, posições 1–5, **um único** `is_correct: true`;
- `difficulty` ∈ `FACIL` | `MEDIO` | `DIFICIL`;
- `source_type` ∈ `INEDITA_APROVA_VALIDADA` | `OFICIAL_IGEDUC` | `OFICIAL_OUTRA_BANCA` | `LEGADO_NAO_OFICIAL`;
- `explanation` não vazia;
- `id` único no arquivo (e, na prática, no curso);
- `curriculum.discipline` e `curriculum.topic` precisam bater **exatamente** com o
  título da disciplina e do tópico no `*-curriculum.json` do curso — o gerador dos
  módulos adicionados valida isso e falha se divergir;
- questão com `source_type` oficial exige `board`, `exam_title`, `organization`,
  `question_ref`, `source_url` e `exam_year` dentro de `source` (ver
  `content/tools/question-source.mjs`).

### Convenção de `id`

Baseline usa `APROVA-<CURSO>-<DISC>-<SIGLA>-001..NNN`. Camadas aditivas posteriores
usam a **faixa 101+** na mesma família, para nunca colidir com a baseline. Exemplo:
baseline `APROVA-SP-SUS-001..010`, camada aditiva `APROVA-SP-SUS-101..116`.

---

## 6. Padrão de qualidade da questão

O item **3.1.7 do Edital 001/2026** diz que as questões podem envolver textos,
gráficos, imagens ou **situações-problema relacionadas às atribuições do cargo**. É
esse o nível a perseguir.

O que caracteriza uma questão no nível da banca:

1. **Enunciado é frase completa com comando de prova** ("assinale a alternativa
   correta", "identifique a afirmação incorreta"), não um tronco solto terminado em
   dois-pontos;
2. **Distratores plausíveis** — cada alternativa errada erra por um motivo
   nomeável (troca competência de ente federado, inverte princípio, extrapola regra,
   confunde dois conceitos próximos). Alternativa descartável à primeira leitura é
   desperdício;
3. **Situação-problema** sempre que o tópico permitir: um caso concreto do cotidiano
   do cargo, e a pergunta sobre a conduta correta;
4. **Explicação que também desmonta a pegadinha**, não só afirma a correta;
5. **Distinções finas nas difíceis** — equidade × igualdade, participar × executar,
   complementar × substitutiva, vigilância sanitária × ambiental × epidemiológica.

Distribuição usada na camada aditiva de Saúde Pública: 3 `FACIL`, 7 `MEDIO`,
6 `DIFICIL` por aula.

**Antipadrão real, ainda presente na baseline** (preservado pela regra aditiva, mas
não imite): enunciados como `Anvisa:`, `A ESF é:`, `Saúde é:` com distratores do tipo
"favor municipal", "produto privado apenas". Há 189 questões nesse formato no bloco
compartilhado de Saúde Pública.

**Referência de bom padrão:** as 16 questões de
`content/staging/saude-publica-12-sistema-unico-saude-sus.json` na faixa de id 101+,
e qualquer questão do Professor I.

---

## 7. Material de estudo (a aula)

A aula é o `content_markdown` do arquivo de staging. Regra que o projeto segue: **a
aula tem que sustentar as questões** — se você acrescenta uma questão sobre a
periodicidade da Conferência de Saúde, a aula precisa dizer que é a cada quatro anos.

Formato que funciona bem (é o das aulas existentes de Saúde Pública):

```markdown
# Aula 12 — Sistema Único de Saúde (SUS)

## 1. Direito constitucional
Parágrafo curto e denso, com o conceito e o erro comum.

## 2. Relevância pública
...

## 10. Prova
O que memorizar e o que rejeitar.
```

Seções curtas e numeradas, uma ideia por seção, e uma seção final de fechamento para
prova. Evite parágrafos longos: o markdown é renderizado no app por
`apps/web/src/components/lesson-markdown.tsx`.

**Nunca** inclua no `content_markdown` referência a prova de outro município usada
como calibração. Para o Professor I isso é removido automaticamente pelo sanitize; nos
demais cursos é responsabilidade de quem escreve.

---

## 8. As travas e o que cada uma exige

| Trava | Comando | O que cobra |
|---|---|---|
| Regras de fonte | `node --test content/tools/question-source.test.mjs` | Metadados obrigatórios em questão de fonte oficial |
| Expansão | `node content/tools/validate-question-expansion.mjs --final` | Baseline intacta por fingerprint; cotas de 30%; qualidade das questões novas |
| Integridade editorial | `node content/tools/audit-question-expansion-integrity.mjs` | Zero reuso textual, zero fragmento copiado, zero linguagem de meta |
| Qualidade editorial | `node content/tools/audit-question-expansion-quality.mjs` | Enunciados degenerados, alternativas duplicadas |
| Baseline congelada | `node content/tools/audit-question-expansion-baseline.mjs` | Recalcula o retrato da baseline |
| Equilíbrio de gabarito | `node content/tools/audit-answer-key-balance.mjs` | Nenhuma disciplina com letra concentrando mais de 30% do gabarito nem com a mesma letra se repetindo mais de 3 vezes seguidas; avisa (sem falhar) sobre alternativa correta sistematicamente mais longa |
| Importador | `cd apps/api && go test ./internal/contentimport` | Validação de schema v3 |
| Dry-run | `go run ./cmd/content-import -file ../../content/<curso>-v3.json -dry-run` | Manifesto válido, sem tocar o banco |

### O fingerprint da baseline não depende mais da ordem das alternativas

`validate-question-expansion.mjs`, `audit-question-expansion-baseline.mjs` e
`extend-question-expansion-baseline.mjs` identificam "isto é uma questão da baseline
congelada" por um hash (`questionFingerprint`) do conteúdo da questão. Antes da
correção do vício de gabarito (ver `content/tools/rebalance-answer-key.mjs`), esse hash
incluía o array `options` na ordem em que aparecia no arquivo — então reordenar as
alternativas de uma questão da baseline, mesmo sem mudar uma letra de texto, fazia a
trava acusar "questão removida ou alterada". O hash agora ordena as alternativas pelo
corpo e descarta a posição antes de calcular — a mesma questão em qualquer ordem produz
o mesmo fingerprint. `content/question-expansion-baseline.json` foi migrado para o novo
formato uma única vez, batendo 1:1 com o conteúdo pré-migração (verificado por curso:
651/574/660/640/480/590 fingerprints, zero sem correspondência). Se você tiver um script
próprio que recalcule fingerprint de questão fora desses três arquivos, ele também
precisa ignorar a posição das alternativas.

### A regra das duas camadas no validador

`validate-question-expansion.mjs` distingue, entre as questões que não estão na
baseline congelada:

- **camada da expansão** — marcadas `[EXPANSAO_DIFICIL_30]` em `source.notes`:
  obrigatoriamente `DIFICIL`, e são as **únicas** que contam para as cotas de 30%;
- **outras camadas aditivas** — aceitam `FACIL`, `MEDIO` e `DIFICIL`, sujeitas a todas
  as demais exigências (enunciado único, não duplicar a baseline, 5 alternativas,
  gabarito único, explicação, `source_type` válido, `topic_keys` dentro dos tópicos
  oficiais do edital).

Separar as cotas é essencial: se qualquer questão acrescentada contasse para a meta de
30%, uma camada de conteúdo não relacionada poderia mascarar uma falta real da
expansão.

As guardas de contagem em `build-acs-manifest.mjs` e `build-enfermeiro-manifest.mjs`
são **pisos** (`>=`), não igualdades — numa política aditiva o risco a barrar é perda,
não crescimento.

---

## 9. Receitas

### 9.1. Acrescentar questões a uma aula existente

**ACS ou Enfermeiro** (ou bloco compartilhado):

1. Edite `content/staging/<arquivo>.json`, **anexando** ao array `questions` (ids na
   faixa 101+, ou 201+ se a 101 já estiver usada);
2. Se o arquivo é do bloco compartilhado, sincronize as cópias:
   ```bash
   for mod in ace tecnico-enfermagem; do
     cp content/staging/<arquivo>.json content/module-source/$mod/<arquivo>.json
   done
   ```
3. Regenere na ordem da seção 4;
4. Rode as travas da seção 8;
5. Confirme que nenhuma contagem caiu (seção 9.4).

**ACE, Farmacêutico ou Técnico:** depende do que você está acrescentando.

- **Questões novas chegam ao manifesto mesmo com o curso congelado.** Escreva-as em
  `content/question-expansion-authored/` (seção 9.5) — `apply-authored-question-expansion.mjs`
  insere direto no manifesto e não depende do builder.
- **Teoria de aula (`content_markdown`) não chega.** Editar
  `content/module-source/<curso>/<arquivo>.json` mantém a fonte em dia, mas o manifesto
  **não será reescrito** enquanto o curso estiver congelado; para isso é preciso decidir
  uma das saídas da seção 11.

**Professor I:** há três caminhos, com finalidades distintas.

- **Questão inédita nova:** use `content/question-expansion-authored/professor-*.json`
  (seção 9.5). É o caminho normal.
- **Teoria e base generativa:** edite o bank correspondente em `content/professor-i/`
  (`portugues-`, `legislacao-`, `profissionais-` ou `pedagogicos-bank.json`). O gerador
  monta as questões a partir de `truths`, `myths` e `igeduc_focus` de cada aula,
  exigindo no mínimo 5 verdadeiras e 5 falsas. Não edite o staging do Professor I: ele
  é sobrescrito.
- **`content/professor-i/official-questions-additive.json` não serve para questão
  inédita.** Sua política é `official_questions_only: true`, e
  `apply-professor-i-official-additions.mjs` exige `source_type` oficial
  (`OFICIAL_IGEDUC` ou `OFICIAL_OUTRA_BANCA`) com `board`, `exam_title`,
  `organization`, `exam_year`, `question_ref` e `source_url` preenchidos. É o canal de
  questão oficial com fonte verificável, não de autoria própria.

### 9.2. Criar uma aula nova (tópico novo do edital)

1. Acrescente o tópico em `content/<curso>-curriculum.json`, com `position`,
   `title` **idêntico ao texto do edital** e `staging_file`;
2. Crie o arquivo de staging no formato da seção 5, com `curriculum.discipline` e
   `curriculum.topic` batendo exatamente com o currículo;
3. Se o curso for um dos três de `module-source`, crie o arquivo lá também;
4. Regenere, valide, confira contagens.

Atenção: acrescentar tópico muda a cobertura oficial. Tópico que **não** está na matriz
do cargo deve entrar como `COMPLEMENTAR` em `curriculum_topics.priority`, não como
oficial — ver seção 11.

### 9.3. Criar um curso novo

1. `content/<curso>-curriculum.json` transcrito do Anexo II do edital;
2. Arquivos de staging de todos os tópicos;
3. Gerador dedicado, ou entrada nova em `build-added-module-manifests.mjs`;
4. Migration criando o módulo (`INSERT INTO modules ... ON CONFLICT DO NOTHING`),
   vinculando o curso e definindo `exam_weight_percent` — modelo: `000015` a `000018`;
5. `module_slug` do manifesto **precisa ser igual** ao slug criado na migration;
6. Dry-run, import, pesos, entitlement, teste.

### 9.4. Provar que não houve regressão

```bash
# contagem por curso nos manifestos
python3 - <<'PY'
import json, glob
for f in sorted(glob.glob("content/*-trindade-pe-2026-v3.json")):
    d = json.load(open(f))
    n = sum(len(l["questions"]) for s in d["subjects"] for l in s["lessons"])
    print(f"{f.split('/')[-1]:<52}{n}")
PY
```

Pisos atuais, que **nunca** podem baixar:

| Curso | Piso |
|---|---:|
| ACS | 1039 |
| Enfermeiro | 1003 |
| Professor I | 922 |
| ACE | 832 |
| Técnico | 767 |
| Farmacêutico | 624 |

Atualize esta tabela sempre que um lote novo entrar — o piso é o total **depois** do
lote, não antes.

E, contra o commit anterior, nenhum enunciado pode desaparecer:

```bash
python3 - <<'PY'
import json, subprocess, glob
for p in sorted(glob.glob("content/*-trindade-pe-2026-v3.json")):
    old = json.loads(subprocess.run(["git","show",f"HEAD:{p}"],capture_output=True,text=True).stdout)
    new = json.load(open(p))
    o = [q["statement"].strip() for s in old["subjects"] for l in s["lessons"] for q in l["questions"]]
    n = {q["statement"].strip() for s in new["subjects"] for l in s["lessons"] for q in l["questions"]}
    print(f"{p.split('/')[-1]:<52} perdidas={len([x for x in o if x not in n])}")
PY
```

---

### 9.5. Escrever no canal autoral (`question-expansion-authored/`)

É o canal de maior alcance: chega aos **seis** cursos, inclusive ACE, Farmacêutico e
Técnico, cujos manifestos estão congelados. Use-o para toda questão inédita nova.

Um arquivo por par (curso, disciplina), com esta forma:

```json
{
  "version": 1,
  "course_slug": "enfermeiro-trindade-pe-2026",
  "subject_title": "Saúde Pública",
  "batches": [
    {
      "topic_title": "Vigilância epidemiológica",
      "required_new_hard_questions": 8,
      "questions": [
        {
          "statement": "...",
          "options": [{ "position": 1, "body": "...", "is_correct": false }],
          "explanation": "...",
          "difficulty": "DIFICIL",
          "topic_keys": ["edital-14"]
        }
      ]
    }
  ]
}
```

Regras que o aplicador impõe, cada uma capaz de abortar a aplicação:

- `subject_title` e `topic_title` precisam bater (por normalização) com a disciplina e
  com o **tópico raiz** do manifesto — descubra os títulos exatos lendo o manifesto, não
  o edital;
- **um lote por tópico.** Para acrescentar questões a um tópico que já tem lote,
  **estenda o array `questions` do lote existente** e atualize
  `required_new_hard_questions` para o novo total. Dois lotes para o mesmo tópico são
  rejeitados;
- toda questão precisa ser `DIFICIL`, com exatamente 5 alternativas de corpos distintos
  (após normalização) e gabarito único;
- `topic_keys[0]` precisa resolver para o mesmo tópico raiz do lote;
- não preencha `source`: o aplicador sobrescreve com o marcador
  `[EXPANSAO_DIFICIL_30] [AUTORIA_CURADA]`.

**O comportamento que mais surpreende:** ao aplicar um lote, o aplicador **remove todas
as questões marcadas daquele tópico** e insere as do lote. Questão de baseline (sem
marcador) nunca é tocada — mas questão autoral anterior que você não repetir no lote
**desaparece sem aviso**. Daí a regra de estender o lote em vez de substituí-lo.

Calibre o lote por `docs/igeduc-question-calibration.md` e rode o verificador de lote
que está na seção "Como validar um lote novo" daquele documento — inclusive a conferência
de distribuição do gabarito entre A e E.

## 10. Levar à produção

O Postgres é privado (VM `aprova-db`, sem IP público). Só se alcança por túnel IAP, do
Cloud Shell ou de máquina com `gcloud` autenticado no projeto `aprova-33`.

```bash
# 1. Snapshot antes de qualquer escrita
gcloud compute disks snapshot aprova-db \
  --project=aprova-33 --zone=us-central1-a \
  --snapshot-names=aprova-db-pre-import-$(date +%Y%m%d-%H%M%S) \
  --storage-location=us

# 2. Repo na versão certa
cd ~/aprova && git fetch origin
git reset --hard origin/claude/aprova-app-structure-build-sjjy5p
git log --oneline -1        # confira o hash antes de seguir

# 3. Túnel e conexão (o segredo traz o IP interno; reescreva para localhost)
gcloud compute start-iap-tunnel aprova-db 5432 --local-host-port=localhost:5432 \
  --zone=us-central1-a --project=aprova-33 &
export DATABASE_URL=$(gcloud secrets versions access latest --secret=DATABASE_URL \
  --project=aprova-33 | sed -E 's#@[^:/]+:#@localhost:#')

# 4. Registre o ANTES
psql "$DATABASE_URL" -c "
SELECT c.slug, count(q.id) AS questoes, c.is_published
FROM courses c
LEFT JOIN subjects s ON s.course_id = c.id
LEFT JOIN questions q ON q.subject_id = s.id
GROUP BY c.slug, c.is_published ORDER BY c.slug;"

# 5. Importe (sem || break, para ver todos os erros de uma vez)
cd ~/aprova/apps/api
for f in acs agente-endemias enfermeiro farmaceutico professor-i-anos-iniciais tecnico-enfermagem; do
  echo "########## $f ##########"
  go run ./cmd/content-import -file ../../content/${f}-trindade-pe-2026-v3.json -replace
  echo "exit=$?"
done

# 6. Reaplique os pesos — obrigatório depois de TODO import com -replace
#    (o SQL completo está na seção 10.2)

# 7. Confira o DEPOIS com a mesma query do passo 4
```

Contagens esperadas depois do import (as mesmas dos dry-runs; se alguma vier menor,
pare e volte pelo snapshot):

| slug | questões |
|---|---:|
| `acs-trindade-pe-2026` | 1039 |
| `enfermeiro-trindade-pe-2026` | 1003 |
| `professor-i-anos-iniciais-trindade-pe-2026` | 922 |
| `agente-endemias-trindade-pe-2026` | 832 |
| `tecnico-enfermagem-trindade-pe-2026` | 767 |
| `farmaceutico-trindade-pe-2026` | 624 |
| `guarda-civil-municipal-trindade-pe-2026` | 1300 |

`questions` liga em `subjects` pela coluna `subject_id`. **Não existe**
`questions.lesson_id` — a relação com aula é a tabela de junção `lesson_questions`.

### 10.1. O que `-replace` destrói e o que sobrevive

`Import(..., replace=true)` executa `DELETE FROM courses WHERE id = ...` e recria a
árvore inteira. Com `ON DELETE CASCADE`:

**Destruído:** disciplinas, aulas, questões, alternativas e todo o histórico do aluno
naquele curso — `student_answers`, `mock_exam_questions`, conclusão de aula, progresso.
Também zera `subjects.exam_weight_percent`, porque as disciplinas são novas.

**Preservado:** `is_published` (o importador lê o valor atual e o mantém — não
despublica), `modules` e seu `exam_date`, e o entitlement em `user_modules`, que
referencia `modules` e não `courses`.

### 10.2. Pesos por disciplina

Rode **depois de cada import**. Cada bloco deve responder `UPDATE 4`.

```sql
UPDATE subjects s SET exam_weight_percent=w.p, updated_at=now() FROM (VALUES
 ('Língua Portuguesa',20.00),('Informática',20.00),('Conhecimentos Profissionais — Agente Comunitário de Saúde',30.00),('Saúde Pública',30.00)) AS w(t,p)
WHERE s.title=w.t AND s.course_id=(SELECT id FROM courses WHERE slug='acs-trindade-pe-2026');

UPDATE subjects s SET exam_weight_percent=w.p, updated_at=now() FROM (VALUES
 ('Língua Portuguesa',20.00),('Informática',20.00),('Conhecimentos Profissionais — Agente de Combate às Endemias',30.00),('Saúde Pública',30.00)) AS w(t,p)
WHERE s.title=w.t AND s.course_id=(SELECT id FROM courses WHERE slug='agente-endemias-trindade-pe-2026');

UPDATE subjects s SET exam_weight_percent=w.p, updated_at=now() FROM (VALUES
 ('Língua Portuguesa',20.00),('Legislação em Saúde',20.00),('Conhecimentos Profissionais — Enfermagem',30.00),('Saúde Pública',30.00)) AS w(t,p)
WHERE s.title=w.t AND s.course_id=(SELECT id FROM courses WHERE slug='enfermeiro-trindade-pe-2026');

UPDATE subjects s SET exam_weight_percent=w.p, updated_at=now() FROM (VALUES
 ('Língua Portuguesa',20.00),('Legislação em Saúde',20.00),('Conhecimentos Profissionais — Farmácia',30.00),('Saúde Pública',30.00)) AS w(t,p)
WHERE s.title=w.t AND s.course_id=(SELECT id FROM courses WHERE slug='farmaceutico-trindade-pe-2026');

UPDATE subjects s SET exam_weight_percent=w.p, updated_at=now() FROM (VALUES
 ('Língua Portuguesa',20.00),('Legislação para Professores',20.00),('Conhecimentos Profissionais',30.00),('Conhecimentos Pedagógicos',30.00)) AS w(t,p)
WHERE s.title=w.t AND s.course_id=(SELECT id FROM courses WHERE slug='professor-i-anos-iniciais-trindade-pe-2026');

UPDATE subjects s SET exam_weight_percent=w.p, updated_at=now() FROM (VALUES
 ('Língua Portuguesa',20.00),('Informática',20.00),('Conhecimentos Profissionais — Técnico de Enfermagem',30.00),('Saúde Pública',30.00)) AS w(t,p)
WHERE s.title=w.t AND s.course_id=(SELECT id FROM courses WHERE slug='tecnico-enfermagem-trindade-pe-2026');

UPDATE subjects s SET exam_weight_percent=w.p, updated_at=now() FROM (VALUES
 ('Língua Portuguesa',20.00),('Informática',20.00),('Conhecimentos Profissionais — Guarda Civil Municipal',30.00),('Legislação Complementar',30.00)) AS w(t,p)
WHERE s.title=w.t AND s.course_id=(SELECT id FROM courses WHERE slug='guarda-civil-municipal-trindade-pe-2026');
```

### 10.3. Critérios de bloqueio

Pare a operação se: alguma contagem diminuir, um arquivo de conteúdo desaparecer, uma
questão da baseline mudar, disciplina ou aula desaparecer, `topic_key` ficar inválido,
schema v3 falhar, dry-run falhar, integridade editorial falhar, questão da expansão
deixar de ser `DIFICIL`, ou um conflito de merge que você não entendeu. O snapshot do
passo 1 é o caminho de volta.

---

## 11. Pendências conhecidas

1. **ACE, Farmacêutico e Técnico não recebem teoria nova no manifesto.** São
   congelados por `question-expansion-baseline.json`, e o builder apenas valida seus
   manifestos em vez de reconstruí-los.

   **Questões já não são afetadas:** a saída (b) — escrever pelo formato de
   `content/question-expansion-authored/` — foi verificada e funciona, porque
   `apply-authored-question-expansion.mjs` grava direto no manifesto, sem passar pelo
   builder. O que continua bloqueado é **`content_markdown` de aula**, que só é
   reescrito por rebuild.

   Saídas para a parte que resta: (a) permitir rebuild controlado desses cursos e
   reaplicar a camada autoral por cima; (c) eliminar a duplicação `module-source` e
   fazer os três lerem `content/staging/`. A (c) é a que resolve a causa raiz.

2. **`exam_weight_percent` guarda a proporção de questões, não o peso na nota.**
   Gravamos 20/20/30/30 (10/10/15/15 de 50 questões). O item 3.1.5 do edital define
   pontuação por questão: Língua Portuguesa 10×2,0 = 20 pontos; demais gerais
   10×1,4 = 14; Conhecimentos Profissionais 15×2,7 = 40,5; demais específicos
   15×1,7 = 25,5. Ou seja, o peso real é **20 / 14 / 40,5 / 25,5**. Para gerar
   simulado com a composição da prova, a proporção de questões está correta; como
   "peso na prova" exibido ao aluno, está errada e subestima Conhecimentos
   Profissionais. São dois conceitos ocupando uma coluna só.

3. **Regra de eliminação não está no app.** Item 3.1.6: elimina-se quem fizer menos de
   50 pontos **ou** zerar qualquer disciplina.

4. **189 questões-tronco fracas na baseline** do bloco compartilhado de Saúde Pública,
   preservadas pela regra aditiva. Melhorá-las exige decisão editorial explícita, já
   que reescrever enunciado de questão existente é vedado pela política atual.

5. **Camada aditiva de Saúde Pública incompleta:** 11 das 15 aulas. Faltam educação em
   saúde, políticas públicas, programas de saúde pública e vigilância ambiental.

6. **Alternativa correta sistematicamente mais longa que as erradas — parcialmente
   corrigido.** Medido por questão (não só por disciplina), 780 das 5.187 questões da
   base (15%) tinham a correta com mais de 2,5× o tamanho médio das erradas — o caso
   mais explorável, onde "chutar a alternativa mais comprida" batia direto no gabarito.
   Diferente do vício de posição (seção 8, puro reordenamento sem tocar texto), este
   exigia reescrever texto de questão existente, o que a regra aditiva veda por padrão
   (item 4 acima trata do mesmo limite para enunciado fraco) — mas o dono do produto deu
   decisão editorial explícita para esse recorte específico. A correção aplicada, por
   autorização expressa, reescreveu **apenas 1 das 4 alternativas erradas por questão**
   (a mais curta), como distrator "quase certo": mesma estrutura sintática da correta,
   comprimento entre 70–110% dela, mudando um fato/conceito-chave para ficar
   inequivocamente errada — nunca tocando enunciado, alternativa correta ou as outras 3
   erradas. Resultado: questões com razão >2,5× caíram de 780 para 37 (0,7%); a razão
   média da base caiu de 1,74 para 1,57. Como a mudança altera texto real de ~706
   questões que pertenciam à baseline congelada (não só ordem), os fingerprints dessas
   questões específicas em `content/question-expansion-baseline.json` foram migrados
   pontualmente para o novo conteúdo — mesmo mecanismo da seção 8, mas desta vez
   reconhecendo uma alteração de conteúdo real, deliberada e verificada, não uma
   reordenação neutra.

   As ~2.100 questões restantes com razão entre 1,5× e 2,5× permanecem como pendência:
   o mesmo tipo de correção (reescrever 1 alternativa por questão) resolveria, mas em
   volume maior — decisão de fazer ou não fica para quando houver orçamento editorial
   para isso. Diretriz para conteúdo **novo** continua valendo: escreva distratores com
   extensão comparável à da alternativa correta (calibração IGEDUC, regra 5: mediana de
   ~85 caracteres, sem cauda maior na correta).

---

## 12. Armadilhas já pagas

Não repita:

- **`module_slug` divergente.** O manifesto do ACE vinha com `ace`, mas o módulo no
  banco é `agente-endemias`; o import falha com "module slug does not exist". O
  dry-run **não** pega isso, porque não conecta ao banco.
- **`|| break` no loop de import** esconde erros: o primeiro curso entra, o segundo
  falha, os quatro seguintes nem tentam, e a contagem final engana.
- **Repositório desatualizado na hora do import.** Confira `git log --oneline -1`
  antes. Já aconteceu importar manifesto de um commit anterior ao da correção.
- **Gerador que varre `content/staging/` por prefixo.** Um gerador antigo do ACE
  filtrava por `portugues-`/`informatica-` e capturava silenciosamente os arquivos
  genéricos do ACS. Sempre resolva o arquivo pelo `staging_file` do currículo.
- **`DATABASE_URL` do Secret Manager traz o IP interno** (`10.10.0.2`), que não é
  alcançável pelo Cloud Shell. Reescreva o host para `localhost` depois de subir o
  túnel, e refaça isso a cada aba nova.
- **`questions.lesson_id` não existe.** Conte por `q.subject_id = s.id`.
- **Regenerar sem `apply-authored-question-expansion.mjs`** descarta 1.080 questões
  sem erro nenhum.
- **Build do Professor I sem o sanitize** publica referências de calibração de prova
  de outro município no conteúdo do aluno.
- **Rodar `rebalance-answer-key.mjs` antes de outro gerador/aplicador** desfaz o
  rebalanceamento: cada passo posterior reescreve o array `options` na ordem original
  de autoria. Ele é sempre o último da seção 4.
- **Recalcular fingerprint de questão sem ignorar a posição da alternativa** volta a
  acusar toda a baseline como "removida ou alterada" assim que `rebalance-answer-key.mjs`
  reordenar qualquer coisa — foi exatamente o que quebrou `validate-question-expansion.mjs`
  e `audit-question-expansion-baseline.mjs` na primeira aplicação da correção (seção 8).

---

## 13. Rastreabilidade

| Commit | Conteúdo |
|---|---|
| `f7d22ff` | Camada aditiva de Saúde Pública: +176 questões, baseline 150/150 preservada |
| `2559e6d` | Merge da expansão de 1.080 questões `DIFICIL` na branch canônica |
| `b7a38b1` | Trava aceita camadas de dificuldade mista; correção do `module_slug` do ACE |
| `46c53a5` | Correção do vício de gabarito concentrado numa letra em todos os módulos (`rebalance-answer-key.mjs`); fingerprint da baseline passa a ignorar a ordem das alternativas |
| `762c3c4` | Correção do caso mais extremo do vício de comprimento de alternativa (780 questões, razão >2,5x); migração pontual de fingerprint das ~706 questões de baseline tocadas |
| `4f23dc3` | Novo importador aditivo (`ImportChallengeQuestions`) para questão só-em-simulado, sem `-replace` |
| `4836624` | 1.000 questões `DIFICIL` inéditas no canal desafio, nascidas sem os vícios de gabarito/comprimento (seção 14) |
| `f99339c` | Correção de sequência longa de mesma letra no gabarito (`buildTargets` guloso, máx. 3 seguidas) em todos os módulos; nova trava em `audit-answer-key-balance.mjs` |
| `c7c230c` | `ReorderAnswerKey` (`reorder.go`, CLI `reorder-answer-key`): leva a correção de gabarito acima aos cursos já publicados sem apagar histórico de aluno; validado só localmente, ainda não rodou em produção (seção 15) |
| `def3c01` | Descoberta em dry-run real contra produção: texto de produção está congelado em `4acde66` (nem `46c53a5` nem `762c3c4` chegaram lá); corrige `reorder.go` para não travar em questão com alternativa de texto duplicado quando ela não precisa mudar de posição; achado à parte: curso `professor-ensino-infantil` existe em produção fora desta branch (seção 15) |
| `87a5fa1` | Merge de `feat/professor-ensino-infantil-trindade-2026-work` (ancestral comum `4acde66`, sem conflito): traz o 7º curso para esta branch. Auditado antes do merge — já sem vício de gabarito nem de comprimento, não precisou de correção (seção 15) |

Documentos relacionados: `docs/content-import.md` (schema v3 e uso do importador),
`docs/question-expansion-30pct-plan.md` (plano da expansão),
`docs/app-handoff.md`, `docs/infra-handoff.md`, e os handoffs por curso em `docs/`.

---

## 14. Canal desafio (questões novas só no simulado, sem reimportar o curso)

Todos os canais das seções 2-3 e 9 acabam no manifesto schema v3, que só chega ao banco
por `content-import`. Esse importador só sabe duas coisas: criar um curso do zero, ou
`-replace` — que executa `DELETE FROM courses WHERE id = ...`, e por `ON DELETE CASCADE`
apaga junto todo o histórico do aluno naquele curso (`student_answers`,
`mock_exam_questions`, conclusão de aula — seção 10.1). Para os seis cursos, hoje já
todos publicados e com alunos reais, isso torna `-replace` caro demais só para
acrescentar questão nova.

O canal **desafio**, em `content/desafio-simulado/<curso>.json`, resolve isso indo direto
ao banco sem passar pelo manifesto:

- `apps/api/internal/contentimport/challenge.go` (`ImportChallengeQuestions`) só faz
  `INSERT` em `questions`/`question_options` num curso **já importado**. Nunca cria ou
  apaga `courses`/`subjects`/`lessons`/`lesson_questions`, nunca toca questão existente.
  Reexecução é segura: questão com o mesmo enunciado na mesma disciplina é pulada.
- A questão nova **não** recebe linha em `lesson_questions` — de propósito. A tela de
  aula (`course_study.go`) exige esse vínculo para mostrar uma questão; o simulado
  (`mock_exams.go`, `selectRandomQuestionIDs`) sorteia direto por `subject_id`, sem
  passar por `lesson_questions`. Resultado: a questão nova é invisível na aula e só
  aparece no simulado.
- CLI: `apps/api/cmd/insert-challenge-questions` (`-file`, `-dry-run`, `-database-url`,
  `-timeout`, mesmo padrão do `content-import`).

Formato do arquivo (um por curso, `course_slug` + `batches` por disciplina):

```json
{
  "course_slug": "farmaceutico-trindade-pe-2026",
  "batches": [
    {
      "subject_title": "Saúde Pública",
      "questions": [
        {
          "statement": "...",
          "options": [
            {"position": 1, "body": "...", "is_correct": false},
            {"position": 2, "body": "...", "is_correct": true},
            {"position": 3, "body": "...", "is_correct": false},
            {"position": 4, "body": "...", "is_correct": false},
            {"position": 5, "body": "...", "is_correct": false}
          ],
          "explanation": "...",
          "difficulty": "DIFICIL"
        }
      ]
    }
  ]
}
```

`subject_title` precisa bater exatamente com uma disciplina já existente no curso —
o importador só lê, nunca cria disciplina. `topic_hint` por questão é aceito no arquivo
mas ignorado no import (é só anotação editorial de qual aula inspirou a questão).

### Levar à produção

Mesmo cuidado de sempre — snapshot antes, túnel IAP, conferir contagem antes/depois
(seção 10), mas sem `-replace` e sem risco ao histórico do aluno:

```bash
cd ~/aprova/apps/api
for f in acs agente-endemias enfermeiro farmaceutico professor-i-anos-iniciais tecnico-enfermagem; do
  echo "########## $f ##########"
  go run ./cmd/insert-challenge-questions -file ../../content/desafio-simulado/${f}-trindade-pe-2026.json
done
```

### Lote de 2026-09: 1.000 questões DIFICIL, uma por curso

Primeira aplicação do canal: 1.000 questões inéditas, todas `DIFICIL`, escritas já
calibradas pelo padrão IGEDUC e sem os dois vícios das seções 8/11 (gabarito
pré-sorteado e balanceado por disciplina antes da redação; as 5 alternativas de cada
questão escritas com comprimento comparável entre si) — nascem corrigidas, em vez de
precisar de correção depois.

Distribuição por curso (peso 20/20/30/30 dentro de cada um, seguindo a grade oficial de
cada edital):

| Curso | Novas | Total antes | Total depois |
|---|---:|---:|---:|
| ACS | 90 | 1039 | 1129 |
| Agente de Combate às Endemias | 190 | 832 | 1022 |
| Enfermeiro | 90 | 1003 | 1093 |
| Farmacêutico | 260 + 116 (complemento) | 624 | **1000** |
| Professor I | 130 | 922 | 1052 |
| Técnico de Enfermagem | 240 | 767 | 1007 |

A distribuição inicial de 1.000 seguiu pesos proporcionais entre cursos, não o cálculo
de "quanto falta para 1.000" de cada um — por isso o Farmacêutico, que tinha o maior
déficit (624, precisava de 376), recebeu só 260 no primeiro lote e ficou 116 questões
abaixo da marca. Corrigido no mesmo dia com um segundo lote de 116, mesmo processo
(gabarito pré-balanceado, dedup contra as 884 já existentes no curso — as 624 originais
mais as 260 do primeiro lote), mesclado no mesmo arquivo
`content/desafio-simulado/farmaceutico-trindade-pe-2026.json`. Os outros cinco cursos já
tinham cruzado 1.000 no primeiro lote. **Todos os 6 cursos hoje têm 1.000+ questões.**

Verificado no total de 1.116 questões do canal: 0 erros de schema, gabarito geral
próximo de 20% por letra em cada lote, enunciado médio acima de 400 caracteres — dentro
do padrão medido em `docs/igeduc-question-calibration.md`. Ressalva conhecida: no lote
original do Técnico de Enfermagem, 169 das 240 questões ficaram abaixo dos 400
caracteres-alvo (a maioria 230-380) — não viola nenhuma das travas de vício, é só uma
extensão de enunciado mais curta que o ideal.

---

## 15. Levar a correção de sequência de gabarito (seção 8) às questões já publicadas

**Status em 2026-09-17: aplicado em produção nos 6 cursos (ACS, ACE, Enfermeiro,
Farmacêutico, Professor I, Técnico de Enfermagem).** Snapshot do disco antes; contagens
de questões/alternativas/tentativas idênticas antes e depois nos 7 cursos (o 7º,
`professor-ensino-infantil`, não precisou de nada — seção abaixo); streak confirmado ao
vivo (ex.: ACE/Informática, que tinha 97% das respostas na letra A e sequência de 124,
ficou em ~20% por letra e sequência máxima 2). O texto abaixo documenta como se chegou
lá e por que o manifesto do HEAD sozinho não bastou — mantido como registro, não
repita o passo de reconstrução a partir de `4acde66` sem necessidade: os 6 cursos já
estão corrigidos.

`rebalance-answer-key.mjs` (commits `46c53a5` e a correção de sequência da seção 8) só
reescreve `content/*-v3.json`. Os seis cursos já publicados com alunos reais mantêm, no
banco de produção, a ordem de alternativas de quando foram importados — o
`content-import` não tem caminho de atualização parcial (seção 14: só cria do zero ou
`-replace`, que apaga histórico via cascade). Até este passo rodar em produção, o
gabarito viciado (concentração numa letra e sequências longas) que a auditoria descreve
na seção 8 continua visível para o aluno, mesmo com o manifesto já corrigido no repositório.

`apps/api/internal/contentimport/reorder.go` (`ReorderAnswerKey`) fecha essa lacuna sem
o custo do `-replace`:

- Só executa `UPDATE` em `question_options.position` e
  `user_question_attempts.selected_position` de linhas que **já existem**. Nunca
  `INSERT`, nunca `DELETE`, nunca toca `is_correct` (grade nunca dependeu de posição,
  só de qual alternativa carrega `is_correct` — nota e resultado de simulado não mudam).
- Casa questão do manifesto com questão do banco por `(subject_id, statement)`, igual
  ao canal desafio (seção 14) — mas um punhado de questões da baseline compartilha
  enunciado genérico ("Assinale a alternativa correta:") entre questões diferentes na
  mesma disciplina (achado real ao validar contra os 6 manifestos: 5 pares
  disciplina/enunciado, todos com 2-3 questões). Por isso a checagem final é por
  enunciado **e** pelo conjunto das 5 alternativas: só reordena quando existe
  exatamente um candidato cujas alternativas batem 1:1 com o manifesto; aborta a
  questão (e a transação inteira) se sobrar mais de um candidato ambíguo, ou nenhum.
- Se o corpo de uma alternativa não bate com nenhuma opção existente da questão — sinal
  de que o "reorder" na verdade mudaria conteúdo, não só posição — aborta antes de
  escrever qualquer coisa.
- Remapeia `user_question_attempts.selected_position` usando a alternativa que o aluno
  realmente escolheu (por identidade, não por número de posição), então a tela de
  revisão (`course_study.go`, `student_subjects.go`, `mock_exams.go`) continua
  mostrando corretamente "você marcou X" mesmo depois da reordenação.
- Roda inteiro numa transação por curso; `-dry-run` executa as mesmas queries e faz
  `ROLLBACK` no final, sem gravar nada — usa isso para conferir o relatório antes de
  aplicar de verdade.
- Idempotente: rodar de novo sem o manifesto ter mudado não move nada
  (`QuestionsUnchanged` cobre o caso).

CLI: `apps/api/cmd/reorder-answer-key` (`-file`, `-dry-run`, `-database-url`,
`-timeout`, mesmo padrão do `content-import`).

Validado localmente (Postgres 16 local, as 18 migrations reais) contra os seis
manifestos reais: 5.187 questões processadas, 0 erro de correspondência (inclusive os 5
pares de enunciado duplicado), posição final no banco idêntica posição a posição ao
manifesto corrigido (comparação exaustiva, 0 divergência), tentativa de aluno simulada
preservando corpo da alternativa escolhida e `is_correct` depois da reordenação. Também
coberto por `apps/api/internal/contentimport/reorder_test.go` (remapeamento de
tentativa, idempotência, rollback do dry-run, desambiguação de enunciado duplicado,
rejeição de drift de conteúdo).

### O texto de produção não é o texto de `content/*-v3.json` do HEAD atual

Descoberto rodando o primeiro dry-run real contra produção (2026-09-17): passar o
manifesto do HEAD direto pro `reorder-answer-key` falha em todos os 6 cursos, sempre no
mesmo padrão — "content drift, not just reorder" na primeira questão de Língua
Portuguesa cujo texto de alternativa `762c3c4` reescreveu. Motivo: `762c3c4` (seção 8,
correção do vício de comprimento) reescreve o **texto** de ~780 alternativas, e essa
mudança nunca chegou ao banco pelo mesmo motivo da seção 15 inteira — não existe
`-replace` seguro para curso com aluno real. Conferido por amostragem (`farmaceutico`,
disciplina "Legislação em Saúde", questão "Constitui diretriz constitucional do SUS:"):
o texto em produção bate byte a byte com o commit `4acde66` — o baseline original,
**anterior também** a `46c53a5` (a própria correção de posição desta seção nunca rodou
em produção; a auditoria feita contra o HEAD subestimava o problema porque já testava
conteúdo parcialmente corrigido). Streak real em produção antes de qualquer correção:
até **124 respostas seguidas na mesma letra** numa única disciplina.

Rodar o `reorder-answer-key` correto contra produção exige então um manifesto com **o
texto de `4acde66`** e **a posição já corrigida** — não o `content/*-v3.json` do HEAD
(texto novo demais) nem o `4acde66` cru (posição não corrigida). Reconstrua assim, sem
sujar os arquivos versionados:

```bash
cd ~/aprova
mkdir -p /tmp/prod-reorder/content
for f in acs agente-endemias enfermeiro farmaceutico professor-i-anos-iniciais tecnico-enfermagem; do
  git show 4acde66:content/${f}-trindade-pe-2026-v3.json > /tmp/prod-reorder/content/${f}-trindade-pe-2026-v3.json
done
cd /tmp/prod-reorder && node ~/aprova/content/tools/rebalance-answer-key.mjs
node ~/aprova/content/tools/audit-answer-key-balance.mjs   # tem que sair PASS
```

Isso gera manifestos em `/tmp/prod-reorder/content/` com o texto exatamente igual ao de
produção e a posição já balanceada + sem sequência >3. **Se a auditoria de conteúdo
(seção 8) rodar de novo no futuro e `762c3c4` (ou equivalente) for finalmente levado à
produção**, esse passo de reconstrução a partir de `4acde66` fica obsoleto — use direto
`content/*-v3.json` do HEAD dali em diante.

### Achado adicional: duplicata de texto pré-existente

O primeiro dry-run com o manifesto reconstruído travou o curso ACS inteiro numa questão
("Assinale a alternativa que apresenta somente grafias corretas...") com duas
alternativas de texto idêntico — erro de digitação pré-existente, não causado por nada
desta seção. Corrigido em `def3c01`: a ferramenta agora só exige texto único entre as 5
alternativas quando a questão **realmente precisa mudar de posição**; se já está no
lugar certo (como esta, que também é excluída do rebalanceamento por citar "a
alternativa A" na explicação), passa direto.

### Sétimo curso: `professor-ensino-infantil` — investigado e mesclado (2026-09-17)

`professor-ensino-infantil-trindade-pe-2026` (690 questões, 0 tentativas de aluno em
2026-09-17) existia em produção sem manifesto em nenhum `content/*.json` desta branch —
foi importado a partir de `feat/professor-ensino-infantil-trindade-2026-work` (commit
`a428fdb`, 20 commits próprios, fontes oficiais "Terra Nova", migration própria
`000019_professor_ensino_infantil_module`), nunca mesclada aqui.

**Auditado com `audit-answer-key-balance.mjs`: PASS, zero avisos.** Ao contrário dos
outros 6 cursos, este já nasceu sem os dois vícios — distribuição de gabarito
perfeitamente balanceada (ex.: 30/30/30/30/30 em Língua Portuguesa), sequência máxima
de 1-2, e nem o aviso de comprimento de alternativa aparece. Confirmado por
amostragem que o texto em produção bate byte a byte com o manifesto desta branch.
**Não precisou de nenhuma correção de gabarito.**

Mesclado nesta branch pelo merge commit `87a5fa1` — ancestral comum era `4acde66` (o
mesmo commit onde o texto de produção dos outros 6 cursos está congelado, seção acima),
e nenhum arquivo foi tocado nos dois lados desde então, então o merge não teve conflito.
Traz: `content/professor-ensino-infantil-trindade-pe-2026-v3.json` e as fontes que o
geram (`content/professor-infantil/`), as ferramentas de build/sanitização próprias, a
migration `000019` (seed do módulo) e o workflow de CI
`validate-professor-ensino-infantil.yml`. Agora coberto por
`audit-answer-key-balance.mjs` e `rebalance-answer-key.mjs` (glob por
`*-trindade-pe-2026-v3.json`) igual aos outros 6 — não precisou rodar o rebalance porque
já passa na auditoria como está.

**Curso não tocado em produção** — o merge só trouxe arquivos para o repositório; nada
foi importado nem alterado no banco. Como já está correto, não há necessidade de rodar
`content-import` de novo nele (rodar com `-replace` seria destrutivo e desnecessário).

### Rodar

```bash
cd ~/aprova/apps/api
for f in acs agente-endemias enfermeiro farmaceutico professor-i-anos-iniciais tecnico-enfermagem; do
  echo "########## $f ##########"
  go run ./cmd/reorder-answer-key -file /tmp/prod-reorder/content/${f}-trindade-pe-2026-v3.json -dry-run
done
```

Conferir o relatório de cada curso, snapshot do banco antes (seção 10), janela sem
tráfego se possível, e só então remover `-dry-run` — sempre com autorização expressa,
igual às outras seções que tocam produção.
