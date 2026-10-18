# Expansão difícil +30% — escopo de seis módulos

## Escopo oficial da branch

A branch `feat/expand-hard-questions-30pct` passa a abranger os seis módulos exibidos no APROVA e previstos no Edital nº 001/2026 de Trindade/PE:

1. Agente Comunitário de Saúde — ACS
2. Agente de Combate às Endemias — ACE
3. Enfermeiro
4. Farmacêutico
5. Professor I dos Anos Iniciais (1º ao 5º Ano)
6. Técnico de Enfermagem

O Anexo II do edital é a fonte de verdade para o conteúdo programático. Nenhum tópico complementar fora do edital pode ser usado para cumprir a meta quantitativa.

## Baseline congelada

| Módulo | Baseline | +30% mínimo | Meta final |
| --- | ---: | ---: | ---: |
| ACS | 651 | 196 | 847 |
| ACE | 640 | 192 | 832 |
| Enfermeiro | 574 | 173 | 747 |
| Farmacêutico | 480 | 144 | 624 |
| Professor I | 660 | 198 | 858 |
| Técnico de Enfermagem | 590 | 177 | 767 |
| **TOTAL** | **3.595** | **1.080** | **4.675** |

As três baselines originais permanecem intactas. ACE, Farmacêutico e Técnico de Enfermagem foram acrescentados de forma aditiva ao mesmo arquivo de baseline.

## Currículos adicionais

### ACE

Currículo editorial: `content/agente-endemias-trindade-pe-2026-curriculum.json`.

Estrutura de prova: Língua Portuguesa (10), Informática (10), Conhecimentos Profissionais — ACE (15) e Saúde Pública (15). O currículo possui 64 tópicos/aulas e baseline de 640 questões.

### Farmacêutico

Currículo editorial: `content/farmaceutico-trindade-pe-2026-curriculum.json`.

Estrutura de prova: Língua Portuguesa (10), Legislação em Saúde (10), Conhecimentos Profissionais — Farmácia (15) e Saúde Pública (15). O currículo possui 48 tópicos/aulas e baseline de 480 questões.

### Técnico de Enfermagem

Currículo editorial: `content/tecnico-enfermagem-trindade-pe-2026-curriculum.json`.

Estrutura de prova: Língua Portuguesa (10), Informática (10), Conhecimentos Profissionais — Técnico de Enfermagem (15) e Saúde Pública (15). O currículo possui 59 tópicos/aulas e baseline de 590 questões.

## Regra editorial

As mesmas travas da expansão original se aplicam aos seis módulos: expansão estritamente aditiva, novas questões `DIFICIL`, cinco alternativas A–E, gabarito único, explicação, vínculo com tópico oficial, prioridade por peso/incidência e bloqueio de conteúdo sintético/mecânico até reautoria curada.

Questões oficiais somente podem ser classificadas como `OFICIAL_IGEDUC` ou `OFICIAL_OUTRA_BANCA` quando houver metadados e gabarito definitivo verificáveis. Caso contrário, questões autorais seguem `INEDITA_APROVA_VALIDADA`.

## Segurança de publicação

Esta branch não realiza merge automático, importação em produção nem deploy. Os manifests expandidos só podem ser materializados após a trava de integridade editorial ficar verde.
