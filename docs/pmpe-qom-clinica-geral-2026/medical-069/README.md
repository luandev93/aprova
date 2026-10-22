# Checkpoint médico 069 — fontes oficiais e chave PMGO

Data: 22/10/2026. Foco mantido exclusivamente em especialidade médica.

## Avanço efetivo

O lote PMGO 2022 já existente foi endurecido documentalmente com o **gabarito pós-recursos definitivo publicado pelo Governo de Goiás/SEAD**. A prova canônica de `2º Tenente QOS - Oficial Médico Clínica Geral` possui 50 itens; o recorte médico é Q11–Q50 (40 itens). No gabarito definitivo, Q24, Q25 e Q28 estão anuladas, portanto permanecem **37 questões médicas utilizáveis** neste lote.

Foi criado `staging/sources/pmgo-2022-final-key.json` com as quatro versões oficiais do gabarito e a PROVA 1 como numeração canônica. O controle `scripts/verify_pmgo_official_key.py` valida 50/50 símbolos contra `past-question-references.json`, exige versão FINAL/primária e confirma 40 médicas, 37 utilizáveis e 3 anuladas.

Este checkpoint **não aumenta artificialmente a contagem**: as questões PMGO já estavam no banco em preparação. Clínica Geral continua `160/1000` em preparação, `0/1000` aprovadas; total continua `344/2200`, `0/2200` aprovadas. Faltam 96 novas questões até a revisão acumulada obrigatória em 440.

## Fila oficial priorizada

1. **CBMGO Edital 005/2022 — 2º Tenente Oficial Médico, Clínica Médica, Instituto AOCP.** A página oficial do Governo de Goiás mantém o certame e o gabarito preliminar. É o próximo candidato de alta aderência, mas nenhuma questão deve ser importada como definitiva antes de localizar/adjudicar o caderno e o gabarito pós-recursos correspondente.
2. **Ministério da Saúde — PCDT Hipertensão Arterial Sistêmica (2025).** Fonte oficial para expansão clínica e atualização de comentários.
3. **Ministério da Saúde — PCDT Diabetes Mellitus tipo 2 (2026).** Fonte oficial para expansão clínica e revisão de manejo.
4. **Conselho Federal de Medicina — Código de Ética Médica.** Fonte primária para tópicos de ética médica quando aderentes ao programa.

Os endereços e estados de uso ficam registrados em `medical-069/sources.json`.

## Regra de eficiência

- Priorizar prova oficial + gabarito oficial antes de espelhos secundários.
- Preferir mesma banca e cargo médico de perfil semelhante (AOCP / oficial médico / Clínica Médica).
- Separar `preliminary_key` de `FINAL`; preliminar não conta como adjudicação definitiva.
- Não contar questão anulada como questão utilizável.
- Não promover item para VALIDADA sem revisão clínica/editorial independente.
- Não criar inéditas antes do marco editorial já definido.
- Ao somar 96 novas questões médicas, parar em 440 e executar a revisão acumulada antes de continuar.

## Comandos de controle

```bash
python3 scripts/verify_pmgo_official_key.py
python3 scripts/pmpe_pmgo_staging.py
python3 scripts/pmpe_medical_lessons.py --check
```

Nenhuma alteração de produção, banco ativo ou módulo Exu foi feita neste checkpoint.
