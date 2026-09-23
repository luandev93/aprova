# Runbook de continuidade — Médico Plantonista · Exu/PE 2026

> Documento único e autossuficiente para **quem assumir esta frente a partir
> daqui, até o release em produção**, sem depender de contexto de conversa
> anterior nem de nenhuma ferramenta específica (Claude Code, Cursor, ChatGPT
> com execução de código, ou um humano com terminal — qualquer um deve
> conseguir seguir só com este arquivo, o repositório e um shell).
>
> Escrito em 23/09/2026. Se você está lendo isso depois dessa data, confira
> primeiro se `docs/medico-plantonista-exu-2026-handoff.md` tem commits mais
> recentes do que os listados na seção 1 — se tiver, **aquele arquivo manda**,
> este pode estar desatualizado em detalhes (mas a estrutura do processo
> continua valendo).

## 0. Ponto de situação em uma frase

Curso novo (`medico-plantonista-exu-pe-2026`) para um segundo concurso, Exu/PE,
sendo escrito em cima da mesma plataforma que atende os oito cursos de
Trindade/PE em produção. Faltam **82 de 82 aulas completar e ~1.121 de 1.200
questões**, mais o trabalho de plataforma (pontuação por disciplina) que
ainda não foi iniciado, para publicar até **05/10/2026** (a prova é em
18/10/2026).

## 1. Onde exatamente as coisas estão

- **Repositório:** `luandev93/aprova`.
- **Branch de trabalho:** `claude/questoes-ia-concursos-m8jn5d`, já enviada
  (`git push`) para o remoto. Ela parte do commit `cf961c2`, que é a ponta
  atual da linha de produção `claude/aprova-app-structure-build-sjjy5p`.
- **Commits desta frente, em ordem** (14 até aqui — confira
  `git log --oneline cf961c2..HEAD` para a lista real e atualizada):
  handoff inicial → plano → currículo transcrito do edital → auditoria
  antipadrão → builder do manifesto → piloto Anafilaxia → prova de que o
  simulado é do cargo → registro de isolamento Trindade/Exu → matriz de
  fatos de História de Exu (v1, por busca) → matriz v2 (com texto oficial
  colado) → aula/questões de Emancipação (hg-03) → aula/questões de Sepse
  (cp-20) → aula/questões de TCE (cp-26, antes de sepse na numeração de
  commit mas depois no tempo — a ordem real está no `git log`) → aula/
  questões de PCR/RCP (cp-19).
- **Nada foi importado, publicado ou alterado em produção.** Zero
  migrations aplicadas, zero `content-import` real (só `-dry-run`), zero
  `is_published = true`.
- **Frente paralela ativa:** outra sessão de IA trabalha, ao mesmo tempo, em
  `content/auxiliar-administrativo-trindade-2026` (outro cargo, dentro de
  Trindade). Ela já tem 330+ commits acima da linha de produção e continua
  avançando. **Nunca tente integrar essa branch nem editar os arquivos que
  ela toca** (lista exata na seção 8). Isso é do dono do produto decidir
  quando, não desta frente.

## 2. O documento vivo que você deve manter

A partir de agora, **todo commit seu atualiza**
[`docs/medico-plantonista-exu-2026-handoff.md`](medico-plantonista-exu-2026-handoff.md):
acrescente uma linha na tabela "Registro de progresso" e atualize os
contadores de "Estado atual". Esse é o arquivo que qualquer pessoa (humana
ou IA) vai ler primeiro para saber onde a frente está — não deixe ele
desatualizar. O plano detalhado, com todas as regras editoriais e de
implantação, está em
[`docs/medico-plantonista-exu-2026-plano.md`](medico-plantonista-exu-2026-plano.md).
**Leia os dois antes de escrever a primeira linha.** Este runbook resume o
essencial para começar a trabalhar, mas o plano tem a especificação
completa das 18 travas antivício/antipadrão, da calibração IGEDUC e das
regras de implantação — não repita esse trabalho, só siga.

## 3. O que já está resolvido (não reabra)

- **Edital confirmado por PDF oficial** (não por notícia): 5 disciplinas,
  82 tópicos, pontuação 1,25/2,5, eliminação por disciplina zerada (não por
  grupo), prova 18/10/2026 domingo à tarde. Tudo em
  `content/medico-plantonista-exu-pe-2026-curriculum.json`.
- **Fatos de História e Geografia de Exu conferidos** contra fonte oficial
  (IBGE, Prefeitura, Câmara, SGB/CPRM) em
  `content/medico-plantonista-exu/fontes/historia-geografia-exu-fatos.json`.
  Use essa matriz — não pesquise essa disciplina do zero.
- **Ferramentas prontas e testadas:** auditoria antipadrão
  (`scripts/audit_antipadrao.py`) e builder do manifesto
  (`content/tools/build-medico-plantonista-exu-manifest.mjs`), ambos com
  suíte de testes. Não recrie essas ferramentas.
- **O simulado do APROVA já entrega só questões do curso do cargo**, na
  proporção certa se os pesos estiverem gravados (prova em
  `apps/api/internal/httpserver/mock_exams_medico_exu_test.go`). O que falta
  é pontuação em pontos (não acertos) — ver seção 6.

## 4. Como escrever um tópico novo (o ciclo que você vai repetir ~77 vezes)

### 4.1 Escolha o tópico

Abra `content/medico-plantonista-exu-pe-2026-curriculum.json`, ache um
tópico com `"status": "PENDENTE"`. Priorize por peso:
**Conhecimentos Profissionais (30 tópicos, 480 questões, 37,5% da prova)**
primeiro, depois **Saúde Pública (18 tópicos, 300 questões)**, depois
Português, Direito Administrativo e História/Geografia de Exu (5 questões
cada na prova, mas ainda contam para o mínimo de publicação).

Dentro de Conhecimentos Profissionais, os já feitos são: `cp-02` Anafilaxia,
`cp-19` PCR/RCP, `cp-20` Sepse, `cp-26` TCE. Os de maior incidência clínica
ainda pendentes: `cp-21` ACLS, `cp-22` BLS, `cp-08` Dor Torácica/SCA, `cp-05`
Choque, `cp-09` Emergências Cardiovasculares, `cp-01` AVC, `cp-17`
Intoxicações Exógenas.

### 4.2 Escreva o arquivo de autoria

Caminho exato: o campo `authoring_file` do próprio tópico no currículo (ex.:
`content/medico-plantonista-exu/cp-21-suporte-avancado-de-vida-acls.json`).
**O nome do arquivo tem que bater exatamente com esse campo**, senão o
builder não o encontra (já aconteceu nesta frente — ver commit `c67b74e`).

Formato:

```json
{
  "topic_key": "cp-21",
  "lesson": {
    "title": "Aula — <título do tópico>",
    "content_markdown": "conteúdo em Markdown, no mínimo 4.000 caracteres"
  },
  "questions": [
    {
      "id": "cp-21-001",
      "format": "padrao | multi_item | caso_clinico",
      "difficulty": "FACIL | MEDIO | DIFICIL",
      "review_status": "PENDENTE",
      "statement": "enunciado, 300-700+ caracteres, com preâmbulo e comando de prova",
      "correct": "corpo da alternativa correta, SEM posição — o builder sorteia",
      "distractors": [
        {"body": "distrator 1", "error_type": "troca de conceito | extrapolação | inversão | dose/valor | conduta fora de ordem | ..."},
        {"body": "distrator 2", "error_type": "..."},
        {"body": "distrator 3", "error_type": "..."},
        {"body": "distrator 4", "error_type": "..."}
      ],
      "explanation": "justifica a correta E desmonta cada distrator; nunca cita a letra da alternativa",
      "reference": "diretriz/norma com versão e ano, nunca genérica",
      "scenario": {"age": 45, "sex": "M", "complaint": "...", "setting": "UPA"}
    }
  ]
}
```

`scenario` só é obrigatório em `format: "caso_clinico"`. `distractors`
sempre tem exatamente 4 itens. `multi_item` exige itens `I.` e `II.` (no
mínimo) em linhas próprias no `statement`.

**Meta por lote: ~16 questões por tópico** (cota exata está em
`target_questions` de cada tópico no currículo), mistura de dificuldade
aprox. 30% fácil / 40% médio / 30% difícil, ~20–25% multi-item e casos clínicos com parcimônia conforme a calibração IGEDUC
em Conhecimentos Profissionais (a calibração exata está no plano, §5).

**Referências clínicas permitidas** (citar sempre com ano/versão): AHA/ILCOR
vigente, ATLS, Surviving Sepsis Campaign, Brain Trauma Foundation, PCDTs e
manuais do Ministério da Saúde, Código de Ética Médica (CFM 2.217/2018).
**Nunca invente dose, artigo de lei ou valor de corte.** Se não tiver
certeza de um número, não cite o número — descreva a conduta sem ele.

### 4.3 Gate editorial obrigatório antes da auditoria

Além das travas automáticas, aplique a norma editorial do plano §5.1: **originalidade absoluta**, cinco alternativas plausíveis, dificuldade cognitiva real, explicação que desmonta distratores, fontes primárias vigentes, anti-reuso lexical e semântico e revisão de ambiguidade/mais de uma resposta defensável. A questão permanece `PENDENTE` até revisão completa. Não aumente volume sacrificando qualidade.

### 4.4 Regra de ouro: comprimento da alternativa correta

Em **todos os lotes escritos até aqui**, a correta saiu como a alternativa
mais longa em mais da metade das questões na primeira versão — mesmo
escrevendo com atenção a isso. É o vício mais persistente. **Depois de
escrever o lote, meça antes de rodar a auditoria:**

```bash
python3 -c "
import json
d = json.load(open('content/medico-plantonista-exu/SEU_ARQUIVO.json'))
for q in d['questions']:
    if q['format'] == 'multi_item': continue
    c = len(q['correct']); ds = [len(x['body']) for x in q['distractors']]
    tag = 'MAIS LONGA' if c > max(ds) else ('mais curta' if c < min(ds) else '')
    print(q['id'], c, ds, tag)
"
```

Se mais de ~3 em 16 (25%) saírem "MAIS LONGA", **encurte a correta** (não
alongue os distratores só para empatar — isso também é detectável). O
distrator deve ter a mesma estrutura sintática e extensão comparável à
correta, mudando um fato-chave.

### 4.5 Rode o ciclo de validação (nesta ordem, sempre)

```bash
# 1. Gera o manifesto a partir de todos os arquivos de autoria existentes
node content/tools/build-medico-plantonista-exu-manifest.mjs

# 2. Auditoria antivício/antipadrão (a que importa mais)
python3 scripts/audit_antipadrao.py content/medico-plantonista-exu-pe-2026-v3.json \
  --content-dir content --authoring-dir content/medico-plantonista-exu

# 3. Auditoria antiga (reuso entre cursos, gabarito por disciplina)
python3 scripts/audit_question_bank.py content/medico-plantonista-exu-pe-2026-v3.json content

# 4. Confirma que o importador de produção aceita o manifesto (não grava nada)
cd apps/api && go run -mod=vendor ./cmd/content-import \
  -file ../../content/medico-plantonista-exu-pe-2026-v3.json -dry-run
cd ../..
```

`audit_antipadrao.py` retorna código de saída 1 se houver **BLOQUEIO** (para
o commit) e imprime **AVISO** para coisas estatísticas que só valem a partir
de 50 questões na disciplina — com poucas questões, avisos são esperados e
não bloqueiam. Se um **BLOQUEIO** aparecer e você não entender por quê, leia
a mensagem: ela é específica (ex.: "correta com 1.92× o comprimento médio
das erradas"). Não ignore, não desative a trava — ajuste o texto.

**Um caso especial já resolvido:** se a auditoria bloquear por "termos
absolutos em 0.0% das corretas" quando a disciplina passa de 50 questões, é
porque nenhuma resposta correta acumulada usa palavras como "sempre",
"nunca", "somente" — só os distratores usam. Solução: reescreva 1-2
corretas **de questões já existentes** (não a do lote novo necessariamente)
para usar esse tipo de termo **só onde o fato é genuinamente absoluto**
(exemplo real: "Nunca se usa bicarbonato para hiperlactatemia com pH ≥
7,2" — é a recomendação categórica da diretriz). Não force um termo absoluto
em um fato que tem exceção.

### 4.6 Marque o tópico e faça o commit

```bash
python3 -c "
import json
p = 'content/medico-plantonista-exu-pe-2026-curriculum.json'
d = json.load(open(p))
for s in d['subjects']:
    for t in s['topics']:
        if t['key'] == 'cp-21':  # troque pelo tópico que você escreveu
            t['status'] = 'AUTORADO_AGUARDANDO_REVISAO'
json.dump(d, open(p, 'w'), ensure_ascii=False, indent=2)
open(p, 'a').write('\n')
"
```

Depois **atualize `docs/medico-plantonista-exu-2026-handoff.md`**: incremente
os contadores da tabela "Estado atual" e acrescente uma linha em "Registro
de progresso" descrevendo o que mudou. Só então commit:

```bash
git add content/medico-plantonista-exu/<seu-arquivo>.json \
  content/medico-plantonista-exu-pe-2026-v3.json \
  content/medico-plantonista-exu-pe-2026-curriculum.json \
  docs/medico-plantonista-exu-2026-handoff.md
git commit -m "content(medico-exu): adiciona aula e questões de <tópico>

<1-2 frases sobre o conteúdo e qualquer achado da auditoria>"
git push origin claude/questoes-ia-concursos-m8jn5d
```

Nunca faça commit com o manifesto (`-v3.json`) desatualizado em relação aos
arquivos de autoria — sempre rode o builder (passo 4.4.1) antes de
`git add`.

## 5. Critério de aceite do banco (quando parar de escrever)

Do plano, §4: **1.000 questões é o piso para publicar, 1.200 é a meta.**
Nenhum tópico abaixo da cota menos 2; nenhuma disciplina fora de ±3 pontos
percentuais da sua cota. Antes de considerar o banco pronto para revisão
final, rode:

```bash
node content/tools/build-medico-plantonista-exu-manifest.mjs --require-complete
```

A flag `--require-complete` falha se algum tópico não tiver arquivo, ou se
alguma questão não estiver com `review_status: "VALIDADA"` — que é o
próximo gate (seção 7).

## 6. O trabalho de plataforma que ainda não começou (F3)

Hoje o simulado do APROVA só conta acertos. A prova de Exu pontua 1,25 por
questão de Conhecimentos Gerais e 2,5 por questão de Conhecimentos
Específicos, com corte de 70 pontos e eliminação se qualquer disciplina
ficar zerada. Isso é trabalho de código Go + TypeScript, especificado em
detalhe no plano (`§9.2` a `§9.3`). Resumo:

- Duas migrations novas: módulo do curso (`INSERT INTO modules...`, no
  padrão de `apps/api/db/migrations/000016_farmaceutico_module.up.sql`) e
  colunas de pontuação, **todas com `DEFAULT NULL` para não alterar o
  comportamento de Trindade**.
- **Não reserve número de migration ainda.** A produção termina em
  `000021`; `000022` a `000025` já existem em duas branches abertas
  diferentes (uma delas com 330+ commits, incluindo mudança no próprio
  simulado). Numerar antes da integração garante colisão. Espere a
  integração, ou pergunte ao responsável pelo produto se deve prosseguir
  mesmo assim.
- Endpoint de simulado (`apps/api/internal/httpserver/mock_exams.go`) ganha
  cálculo de pontos, corte e disciplina zerada — só quando o curso tiver
  essa configuração; sem ela, comportamento idêntico ao atual (teste de
  regressão obrigatório, com e sem pontuação).
- Front (`apps/web/src/app/simulados/`) ganha um botão "Simulado oficial do
  cargo" com quantidade/tempo/pontuação pré-preenchidos do curso.

**Recomendação:** só comece a F3 depois que o banco de questões estiver
avançado (pelo menos umas 400-500 questões, para não desperdiçar esforço se
o formato do currículo precisar de ajuste). Priorize conteúdo até lá.

## 7. Revisão antes de publicar (não pule)

Toda questão nasce `PENDENTE`. Antes de qualquer uma virar `VALIDADA` (e,
portanto, elegível para o build de publicação), o plano (§6.3) exige:

1. **Teste sem enunciado:** um segundo modelo, vendo só as 5 alternativas,
   tenta acertar. Taxa de acerto no banco deve ficar ≤30% (o acaso é 20%).
2. **Resolução cega:** outro modelo resolve com o enunciado, sem ver o
   gabarito; divergência do gabarito bloqueia a questão.
3. **Revisão médica humana com CRM ativo:** 10% do banco por amostragem
   estratificada + 100% das questões sinalizadas nos testes 1 e 2. Isto é
   **fortemente recomendado** e ainda não está confirmado com o responsável
   pelo produto — pergunte antes de dar o banco por pronto. Há dose,
   conduta e referência clínica em cada questão de Conhecimentos
   Profissionais; auditoria só por IA (o padrão usado no curso de Enfermeiro
   de Trindade) não é considerada suficiente para este curso.

Só depois disso, mude `review_status` de `"PENDENTE"` para `"VALIDADA"` nas
questões aprovadas (ou `"BLOQUEADA"` nas reprovadas — o builder já exclui
`BLOQUEADA` do manifesto automaticamente, sem precisar apagar o item).

## 8. Convivência com a frente paralela (não pise aqui)

Enquanto você trabalha, outra sessão de IA avança em
`content/auxiliar-administrativo-trindade-2026` (outro cargo). Regras
(plano, §9.6):

- **Você só cria ou altera arquivos com `medico-plantonista-exu` no
  caminho**, mais `scripts/audit_antipadrao.py` e seu teste,
  `content/tools/build-medico-plantonista-exu-manifest.mjs` e seu teste, e
  `apps/api/internal/httpserver/mock_exams_medico_exu_test.go`.
- **Nunca edite:** `mock_exams.go`, `content/tools/rebalance-answer-key.mjs`,
  `content/tools/audit-answer-key-balance.mjs`,
  `scripts/audit_question_bank.py`, `docs/content-authoring-handoff.md`, nem
  qualquer manifesto (`*-v3.json`) que não seja o de Exu. A outra frente
  mexe nesses arquivos ativamente; editá-los cria conflito de merge que não
  é desta frente para resolver.
- **Nunca reserve número de migration** antes da integração das branches
  (seção 6). Já existe colisão real: dois arquivos diferentes chamados
  `000022` em branches diferentes — isso não é problema seu, mas não
  aumente o problema.
- Se em algum momento o outro cargo também for de Exu (mesmo edital), pare
  e avise o responsável pelo produto antes de escrever Português, História
  e Geografia de Exu, Direito Administrativo ou Saúde Pública — esses
  tópicos podem ser idênticos entre cargos do mesmo edital, e duplicar o
  esforço seria desperdício. Até lá, cada frente escreve só no seu
  namespace de arquivos.

## 9. Ida à produção (F5 — só depois de tudo acima)

Segue exatamente `docs/content-authoring-handoff.md`, §10, com duas
diferenças específicas desta frente:

1. **Import sem `-replace`**: o slug `medico-plantonista-exu-pe-2026` é
   novo, então o import é puramente aditivo — não toca nenhum curso de
   Trindade. Não existe motivo para usar `-replace` na primeira importação.
2. **Depois de publicado, nunca use `-replace`** neste curso: ele apaga
   todo o histórico de aluno (respostas, simulados, progresso). Correção
   pós-publicação usa desativação reversível de questão (padrão de
   `000021_question_active` e das ferramentas de retificação da GCM
   referenciadas em `docs/gcm-trindade-retificacao-producao.md`). Por isso a
   meta é publicar o banco **completo de uma vez só**, não em ondas — deixe
   o banco passar no critério de aceite (seção 5) antes de importar.

Sequência resumida (detalhe completo, incluindo os comandos de túnel IAP e
o SQL de pesos por disciplina, em `docs/content-authoring-handoff.md §10`):

```
snapshot do disco (gcloud compute disks snapshot)
  → confirmar schema_migrations (versão certa, dirty=false)
  → aplicar as duas migrations novas (módulo + pontuação, seção 6)
  → release da API/web (cloudbuild-release.yaml)
  → dry-run do import (já vem fazendo isso a cada lote — repita no banco final)
  → import real, SEM -replace
  → aplicar pesos de exam_weight_percent por disciplina (SQL no §10.2 do handoff de autoria)
  → conferir contagens batem com o esperado
  → smoke test com usuário de teste com entitlement no módulo
  → AUTORIZAÇÃO EXPRESSA do responsável pelo produto — não pule esta etapa
  → is_published = true
  → liberar user_modules para os primeiros compradores
```

**Nunca rode o import real sem confirmar antes, por escrito, com o
responsável pelo produto.** O plano inteiro pressupõe `is_published: false`
até autorização explícita — isso vale também para quem assumir esta frente.

## 10. Decisões em aberto que só o responsável pelo produto pode tomar

Repita estas perguntas se ainda não tiverem resposta quando você começar:

1. **Revisão médica humana** (seção 7, item 3) — há um médico com CRM
   disponível? Sem isso, a publicação de conteúdo clínico fica sem a camada
   de segurança que o plano recomenda.
2. **O outro cargo em desenvolvimento paralelo é de Exu?** Se for, há
   sobreposição de conteúdo a coordenar (seção 8).
3. **Prazo:** confirmar se 05/10/2026 continua sendo a data-alvo de
   publicação, e se 18/10/2026 continua sendo a data da prova (o CCI, com
   local e horário, sai até 09/10 — é a última confirmação oficial antes da
   prova).

## 11. Se algo neste runbook não bater com o repositório

Este documento descreve o estado em 23/09/2026, commit `c67b74e`. Se
`docs/medico-plantonista-exu-2026-handoff.md` tiver commits mais recentes
que este runbook não conhece, **o handoff manda**. Se algum comando aqui
falhar porque um arquivo foi renomeado ou uma ferramenta mudou de
assinatura, confira primeiro `git log -- <arquivo>` para entender o que
mudou antes de tentar contornar — é mais provável que o processo tenha
evoluído do que que este runbook esteja simplesmente errado.
