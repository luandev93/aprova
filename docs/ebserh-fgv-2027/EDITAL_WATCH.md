# EDITAL_WATCH — EBSERH / HU Brasil 2027

## Objetivo
Detectar a publicação do novo edital e impedir que hipóteses pré-edital continuem sendo tratadas como válidas após a fonte oficial surgir.

## Superfícies a monitorar
1. HU Brasil / EBSERH — concursos e seleções;
2. FGV Conhecimento — concursos EBSERH/HU Brasil;
3. Diário Oficial da União;
4. comunicados oficiais da HU Brasil.

## Evento de disparo
Qualquer novo edital de abertura, anexo programático, retificação ou ato oficial que altere cronologia/escopo do Concurso Nacional 2027.

## HARD STOP ao detectar edital
Interromper autoria automática e executar, nesta ordem:
1. baixar/registrar a fonte oficial;
2. registrar URL, data/hora de coleta e checksum;
3. arquivar anexos e versões;
4. pesquisar retificações existentes;
5. comparar com `OFFICIAL_STATUS.md` e hipóteses pré-edital;
6. invalidar previsões incompatíveis;
7. criar/reconstruir `EDITAL_MATRIX.md` literalmente;
8. criar/reconstruir `CURRICULUM_MAP.md`;
9. atualizar `RETIFICATION_LOG.md`;
10. atualizar STATUS/HANDOFF;
11. somente liberar autoria após os gates documentais.

## Critérios de detecção
Não considerar como novo edital:
- convocação do concurso 2024/2025;
- resultado/convocação do concurso médico 01/2026;
- notícia secundária sem documento de abertura;
- projeção orçamentária;
- postagem preparatória da comissão.

## Estado atual
`PRE_EDITAL`. Nenhum edital definitivo do concurso nacional 2027 foi localizado na varredura de 2026-10-06.
