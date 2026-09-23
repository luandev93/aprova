# Handoff — Médico Plantonista · Exu/PE 2026

> Documento de status do workstream. **Todo commit desta frente atualiza este
> arquivo**: a tabela "Registro de progresso" ganha uma linha e os contadores
> de "Estado atual" são revisados. O plano de referência está em
> [`medico-plantonista-exu-2026-plano.md`](medico-plantonista-exu-2026-plano.md).

- **Branch:** `claude/questoes-ia-concursos-m8jn5d`, reiniciada a partir da linha
  de produção `claude/aprova-app-structure-build-sjjy5p` (`cf961c2`). O único
  commit anterior da branch (`0254b13`, timer de estudo) já existe equivalente
  na produção e continua preservado em `claude/aprova-gcp-infrastructure-5wia6r`.
- **Produção:** não alterada. Nenhuma migration aplicada, nenhum import, nenhuma
  publicação.
- **Frente paralela:** outra sessão desenvolve outro cargo ao mesmo tempo.
  Regras de convivência no plano, §9.6 — em resumo: esta frente só toca
  arquivos com `medico-plantonista-exu` no caminho (mais
  `scripts/audit_antipadrao.py` e seu teste) e não reserva número de migration.

## Estado atual

| Frente | Status | Contador |
|---|---|---|
| F0 — Edital confirmado | **Concluída** | 5 disciplinas, 82 tópicos transcritos e conferidos |
| F1 — Calibração e matriz de slots | Não iniciada | 0 lotes-piloto |
| F2 — Aulas | Não iniciada | 0 / 82 |
| F2 — Questões | Não iniciada | 0 / 1.200 (mínimo 1.000) |
| F3 — Plataforma (módulo, pontuação) | Não iniciada; aguarda integração das branches abertas (plano §9.2) | 0 / 2 migrations |
| F4 — Ferramentas antipadrão | **Concluída**: auditoria + builder, com testes; manifesto aceito pelo importador Go (dry-run) | 2 / 2 |
| F5 — Import e publicação | Não iniciada | — |

### Cota por disciplina (fonte: `content/medico-plantonista-exu-pe-2026-curriculum.json`)

| Disciplina | Prova | Tópicos | Aulas | Questões |
|---|---:|---:|---:|---:|
| Língua Portuguesa | 10 × 1,25 | 15 | 0 / 15 | 0 / 200 |
| História e Geografia de Exu (PE) | 5 × 1,25 | 10 | 0 / 10 | 0 / 110 |
| Direito Administrativo | 5 × 1,25 | 9 | 0 / 9 | 0 / 110 |
| Conhecimentos Profissionais — Médico Plantonista | 15 × 2,5 | 30 | 0 / 30 | 0 / 480 |
| Saúde Pública | 15 × 2,5 | 18 | 0 / 18 | 0 / 300 |
| **Total** | **50 / 100 pts** | **82** | **0 / 82** | **0 / 1.200** |

## Edital — fonte e fatos

Fonte: PDF consolidado do Edital nº 001/2026 enviado pelo responsável pelo
produto em 23/09/2026 — 52 páginas, versão com as atualizações de 03/08 a
15/09/2026, SHA-256 `e729961324c6903f49329bb0762d84cc4f5f9123d0e9b94be941e5a7d894bf0e`.
O PDF não é versionado no repositório; o currículo registra hash e páginas.

| Fato | Valor | Página |
|---|---|---:|
| Banca | Instituto IGEDUC | 1 |
| Vagas | 321 em 49 cargos (após retificações) | 1 |
| Médico Plantonista | 2 vagas (1 AC + 1 PcD); R$ 2.200,00 por plantão; 24 h semanais | 3 |
| Requisito | Graduação em Medicina + CRM ativo na posse | 25 |
| Prova | 50 questões, 5 alternativas; Gerais 20 × 1,25; Específicos 30 × 2,5 | 8 |
| Eliminação | < 70 pontos **ou** 0,0 em qualquer disciplina (item 3.1.5) | 8 |
| Horário | Domingo à tarde, 14h–18h (nível superior) | 9 |
| Títulos | Classificatória, até 5 pontos, nível superior | 10 |
| Data da prova | 18/10/2026; CCI até 09/10; inscrições até 02/10; boleto até 05/10 | 49–50 |
| Gerais (II.A) | Português (10), História e Geografia de Exu (5), Direito Administrativo (5) | 31 |
| Específicos | Conhecimentos Profissionais (15), Saúde Pública (15) | 41 |

Correção sobre o que as notícias diziam (e que o commit 1 registrou): a
eliminação é por **disciplina** zerada, não por grupo; e os Conhecimentos
Gerais de nível superior são Português, História e Geografia de Exu e Direito
Administrativo — não Matemática, Informática ou Raciocínio Lógico.

## Registro de progresso

| # | Data | Commit | O que mudou | Próximo passo |
|---|---|---|---|---|
| 1 | 2026-09-23 | `a61153b` | Branch alinhada à produção; handoff criado com fatos do edital confirmados por notícias e pendências | Publicar o plano editorial e de implantação |
| 2 | 2026-09-23 | `cd35340` | Plano publicado: dimensionamento, calibração IGEDUC para Medicina, travas antivício/antipadrão + testes cegos, implantação multiconcurso, cronograma até 05/10 | F0: obter o Anexo do edital |
| 3 | 2026-09-23 | `5f38d81` | **F0 concluída** com o PDF enviado: currículo com 82 tópicos literais, cotas por tópico (1.200), pontuação e regras de eliminação. Plano corrigido (5 disciplinas, disciplina zerada, riscos de História e Geografia de Exu), regras de convivência com a frente paralela e critérios de gabarito alinhados aos dela | F4: `scripts/audit_antipadrao.py` e builder do manifesto, com testes |
| 4 | 2026-09-23 | `9f2830e` | `scripts/audit_antipadrao.py` (V1–V11, P1–P6, P8, calibração) + 11 testes; reaproveita `audit_question_bank.py` por import, sem alterá-lo; 4 s contra os 6.553 itens dos outros cursos. Achado P4 no Farmacêutico registrado acima | Builder do manifesto com embaralhamento restrito |
| 5 | 2026-09-23 | *este commit* | `content/tools/build-medico-plantonista-exu-manifest.mjs` + 6 testes: valida o arquivo de autoria (4 distratores com `error_type`, referência, cenário no caso clínico, sem citar letra, aula ≥ 4.000 caracteres), atribui gabarito por disciplina com cotas equilibradas e sem padrão, semente fixa. Manifesto de exemplo com os 82 tópicos passou no `content-import -dry-run`. Formato de autoria e ciclo por lote documentados no plano §8 | F1: lote-piloto de 16 questões em um tópico de Conhecimentos Profissionais e calibração |

## Achado fora do escopo desta frente (para o responsável pelo produto)

Rodando `scripts/audit_antipadrao.py` sobre o manifesto já auditado do
Farmacêutico (1.200 questões), a trava P4 encontrou **62 enunciados idênticos
ou quase idênticos a questões de outros cursos** — 54 deles do Enfermeiro
(ex.: Português, Aula 01, questão 8: Jaccard 1,00). O auditor atual
(`audit_question_bank.py`) não os vê porque compara enunciado **e**
alternativas juntos: mesmo enunciado com alternativas diferentes passa. A
política de 0% de reuso literal fala em "enunciado, cenário, distratores e
explicação próprios", então isso é reuso pela regra. Nada foi alterado nos
cursos de Trindade; relatório reproduzível com
`python3 scripts/audit_antipadrao.py content/farmaceutico-trindade-pe-2026-v3.json --content-dir content`.

## Pontos de atenção para quem continuar

- Esta branch parte de `cf961c2`. Há 330 commits em
  `content/auxiliar-administrativo-trindade-2026` ainda fora da linha de
  produção, incluindo `000024_mock_exam_feedback_mode`, que mexe no simulado.
  O conteúdo desta frente não conflita com isso; o código de pontuação (F3)
  deve ser escrito sobre a linha canônica depois dessa integração.
- Colisão já existente: `000022_student_payment_status` (auxiliar/audit) e
  `000022_legal_acceptances` (programa-parceiros). Não é desta frente, mas
  bloqueia qualquer migration nova até ser resolvida.
- História e Geografia de Exu é a disciplina de maior risco factual: exige
  fonte primária citada em cada questão (plano §4).
