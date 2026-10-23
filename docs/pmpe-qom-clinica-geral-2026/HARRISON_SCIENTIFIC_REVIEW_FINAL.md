# Harrison 20e — revisão científica consolidada final

Data de fechamento: 23/10/2026

Branch: `content/pmpe-harrison-section-i-complete`

## Fechamento

O PDF original em inglês foi utilizado como fonte canônica para revisar todas as seções do Harrison Self-Assessment 20e incluídas no projeto APROVA.

- Total final confirmado no PDF: **1.281 questões**.
- Revisadas: **1.281/1.281 (100%)**.
- Perdidas/descartadas: **0**.
- Seções: **10/10 concluídas**.

O inventário inicial de 1.278 estava incompleto. Foram recuperadas três questões durante a leitura direta do PDF:

- `III-286`;
- `VI-45`;
- `VI-46`.

O total correto passou para **1.281**.

## Distribuição editorial final

| Status | Total |
|---|---:|
| KEEP | **782** |
| MODERNIZE | **343** |
| REPAIR | **20** |
| REBUILD | **135** |
| HISTORICAL_BONUS | **1** |
| **TOTAL** | **1.281** |

### Por seção

| Seção | Questões | KEEP | MODERNIZE | REPAIR | REBUILD | HISTORICAL_BONUS |
|---|---:|---:|---:|---:|---:|---:|
| I | 156 | 76 | 46 | 17 | 16 | 1 |
| II | 95 | 38 | 34 | 0 | 23 | 0 |
| III | 286 | 168 | 85 | 3 | 30 | 0 |
| IV | 171 | 129 | 31 | 0 | 11 | 0 |
| V | 95 | 62 | 22 | 0 | 11 | 0 |
| VI | 46 | 31 | 12 | 0 | 3 | 0 |
| VII | 118 | 72 | 32 | 0 | 14 | 0 |
| VIII | 95 | 64 | 24 | 0 | 7 | 0 |
| IX | 123 | 81 | 33 | 0 | 9 | 0 |
| X | 96 | 61 | 24 | 0 | 11 | 0 |
| **TOTAL** | **1.281** | **782** | **343** | **20** | **135** | **1** |

## Classificação contra o edital

Classificação provisória preservada após correções de inventário:

- **917 EDITAL médico**;
- **13 TRANSVERSAL**;
- **351 BONUS**;
- total **1.281**;
- descartadas: **0**.

A classificação de aderência é independente do status científico/editorial. Um item pode ser `EDITAL_CE` e ainda estar marcado `MODERNIZE` ou `REBUILD`.

## O que esta revisão significa

`KEEP` significa conceito cientificamente aproveitável, ainda sujeito a edição própria do APROVA, deduplicação e auditoria de imagem.

`MODERNIZE` significa conceito útil, mas com diretriz, terapia, nomenclatura, epidemiologia, diagnóstico ou framing que deve ser atualizado antes da publicação.

`REPAIR` significa problema localizado de chave, nomenclatura, alternativa, tradução ou explicação que pode ser corrigido sem reconstruir o item inteiro.

`REBUILD` significa que o item não deve ser publicado em seu formato atual, por resposta múltipla/ambiguidade, conduta desatualizada, alternativas inadequadas, dependência problemática de figura ou mudança substancial do padrão de cuidado.

`HISTORICAL_BONUS` preserva conteúdo de interesse histórico fora do fluxo principal atual.

Nenhum desses estados equivale a `PREPARED` ou `APPROVED`.

## Grandes grupos de atualização identificados

A revisão encontrou mudanças relevantes desde 2021 em praticamente todas as áreas, incluindo:

- rastreamentos e imunizações;
- antibióticos, resistência antimicrobiana e infectologia;
- oncologia molecular e hematologia;
- anticoagulação, fibrilação atrial, insuficiência cardíaca, valvopatias e TEP;
- ARDS, sepse, DPOC, asma e pós-parada;
- CKD, anemia renal, ADPKD e litíase;
- *H. pylori*, IBD, hepatites, MASLD/MASH, varizes e pancreatite;
- SLE/lúpus nefritis, APS, RA, vasculites, miopatias inflamatórias e gota;
- diabetes, obesidade, adrenal, tireoide, osso e reprodução;
- stroke 2026, Alzheimer disease-modifying therapy, MG, ME/CFS, PTSD e cessation/addiction.

## Próxima etapa obrigatória

A próxima fase deve transformar revisão em corpus publicável:

1. corrigir todos os `REPAIR`;
2. modernizar os `MODERNIZE` com fontes atuais;
3. reconstruir os `REBUILD` como questões originais APROVA;
4. auditar figuras e substituir/recriar itens dependentes quando necessário;
5. deduplicar contra o banco atual;
6. revisar dificuldade, distratores, justificativa e matriz do edital;
7. gerar artefato importável;
8. validar em staging;
9. canário + smoke test;
10. só depois considerar produção.

## Segurança

**Produção permaneceu intocada durante toda a revisão.**
