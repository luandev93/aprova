# PMGO 2022 — conteúdo integrado ao programa PMPE

**Atualização048:**410 referências,268 pareamentos históricos e zero aprovadas.97 questões completas;37 PMGO agora comentadas com185 análises,60 PMRN sem comentário. [Lote004](CLINICAL_REVIEW_BATCH_004.md) · [Bancas ampliadas](EXPANDED_BOARDS_RESEARCH.md). Contagens de checkpoints anteriores abaixo são históricas.


Checkpoint 046 · 17/10/2026. O [manifesto schema v3](../../content/pmpe-qom-clinica-geral-2026/staging/pmgo-2022.json) contém **37 questões médicas completas, 185 alternativas e uma resposta histórica por item**, organizadas por tema da matriz PMPE. É um lote editorial versionado, não o curso completo nem conteúdo já publicado no banco de produção.

## Refinamento pelo edital

| Destino | Questões | Tratamento |
|---|---:|---|
| Tema explícito do programa CE | 28 | Vínculo oficial provisório; revisão de aderência pendente |
| Aderência ampla/contextual | 9 | Tópicos filhos COMPLEMENTAR, sem atribuir cobertura oficial |
| Anuladas | 3 | Q24, Q25 e Q28 excluídas do manifesto |
| Português | 8 | Preservadas na extração, sem integrar curso enquanto o programa não for confirmado |
| Realidade de Goiás | 2 | Q9 e Q10 fora do programa PMPE |

As complementares são Q12, Q14, Q17, Q18, Q32, Q33, Q37, Q38 e Q50. O vínculo de asma/DPOC não é apresentado como tema explicitamente nomeado no CE-03. Nenhuma questão foi reescrita para parecer aderente ao edital. A discursiva da prova enviada não foi transformada em múltipla escolha. A matriz oficial permanece NOT_FROZEN.

## Gabarito e revisão

A imagem SRC-105 foi lida visualmente e suas 50 posições coincidem com o definitivo histórico SRC-006 previamente pareado. X24/25/28 são anulações; não são alternativas corretas. A imagem não fornece, sozinha, prova de versão definitiva. O vínculo FINAL decorre da fonte primária já catalogada, não do upload.

Foram reutilizados os 20 comentários médicos e 100 análises A–E dos lotes 001–003, com suas ressalvas e fontes. Q34–50 (17 questões) ainda não têm comentário; seus campos explanation ficam vazios em vez de receber respostas inventadas. Dificuldade é estimativa editorial provisória, sem calibração. A letra is_correct no manifesto representa a resposta histórica, não certificação da medicina atual.

Todas as 37 questões têm review_status BLOQUEADA e o curso tem is_published false, com slug editorial próprio. Zero itens passam a contar como aprovados/publicáveis. Persistem revisão clínica independente, unicidade das respostas, proveniência, direitos e os demais gates P1–P13. Não foi executada importação de banco, deploy ou publicação. O schema aceita explanation vazia, por isso o dry-run técnico não substitui completude pedagógica.

## Proveniência e reprodução

A [extração fonte](../../content/pmpe-qom-clinica-geral-2026/staging/sources/pmgo-2022-extracted.json) preserva as 50 questões únicas, texto-base, destaques e correspondências dos quatro tipos. Não foi alterada para incorporar gabaritos, preservando a distinção entre PDF sem respostas e imagem separada. A [auditoria por questão](pmgo-staging-audit.json) registra o destino de todas as 50, hashes, fontes, aderência, comentários pendentes e identificação canônica. Não são referências novas: o corpus continua com 270.

```bash
python3 scripts/pmpe_pmgo_staging.py --write
python3 scripts/pmpe_pmgo_staging.py
cd apps/api
go run ./cmd/content-import --file ../../content/pmpe-qom-clinica-geral-2026/staging/pmgo-2022.json --dry-run
```

O CI usa o importador Go real em job próprio, sem DATABASE_URL. O modo dry-run retorna antes de criar conexão e apenas decodifica/valida o manifesto. Go não está instalado no ambiente local desta preparação; a execução real cabe ao CI. O gerador local confere reconciliação do gabarito, anulações, deduplicação, contagens e atualização dos arquivos derivados. Ele nunca escreve no banco nem promove revisão.
