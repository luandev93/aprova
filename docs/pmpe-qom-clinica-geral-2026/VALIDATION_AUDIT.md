# Diagnóstico de validação — checkpoint 035

Snapshot em 06/10/2026, derivado do corpus: 269 referências, 128 pareamentos definitivos históricos, zero verificadas/publicáveis. 62/62 tópicos têm candidatas; não significa suficiência nem curso concluído. Revisões independentes continuam NOT_RUN; gravidades null.

## Pendências registradas

| Controle | Referências |
|---|---:|
| Caderno primário não confirmado | 258 |
| Gabarito primário não confirmado | 208 |
| Anulação desconhecida | 139 |
| Atualização clínica PENDING | 92 |
| Atualização normativa PENDING | 122 |
| Direitos REVIEW_REQUIRED | 269 |

Contagens sobrepostas; não somar como total de itens. Anulação false em definitivo espelhado não certifica pareceres primários. 61 pareamentos têm key primário e 67 têm espelho; só 11 referências possuem ambos caderno e key primários, sendo uma anulada. Não contar a anulada nem usar IAUPE como calibração AOCP.

## Fila documental por prova

| Prova | Referências | Caderno primário | Key primário | Pareamento final | Anulação desconhecida |
|---|---:|---|---|---|---:|
| EXAM-PMGO-2022-CG | 50 | Pendente | Sim | Sim | 0 |
| EXAM-EBSERH-UFPA-2016-CM | 50 | Pendente | Pendente | Sim | 0 |
| EXAM-SESPE-2018-SANITARISTA | 40 | Pendente | Pendente | Pendente | 38 |
| EXAM-PMPE-IAUPE-2018-SOLDADO | 11 | Sim | Sim | Sim | 0 |
| EXAM-PMPE-AOCP-2024-SOLDADO | 10 | Pendente | Pendente | Pendente | 10 |
| EXAM-SESSC-2026-SANITARISTA | 12 | Pendente | Pendente | Pendente | 12 |
| EXAM-ENARE-2023-ODONTOLOGIA | 12 | Pendente | Pendente | Pendente | 12 |
| EXAM-PMDF-2023-ADMINISTRATIVO | 12 | Pendente | Pendente | Pendente | 12 |
| EXAM-ENARE-2023-ACESSO-DIRETO | 25 | Pendente | Pendente | Pendente | 25 |
| EXAM-EBSERH-UFPA-2016-ADMIN-HOSP | 16 | Pendente | Pendente | Sim | 0 |
| EXAM-IFPB-2025-ENFERMEIRO | 6 | Pendente | Pendente | Pendente | 6 |
| EXAM-SES-SC-2026-INFECTOLOGIA | 9 | Pendente | Pendente | Pendente | 9 |
| EXAM-ENARE-2023-SAUDE-COLETIVA | 8 | Pendente | Pendente | Pendente | 8 |
| EXAM-SES-SC-2026-MEDICO-AUDITOR | 7 | Pendente | Pendente | Pendente | 7 |
| EXAM-EBSERH-UFSCAR-2015-ADMIN | 1 | Pendente | Pendente | Sim | 0 |

## Ordem de trabalho

1. IAUPE 2018: dez candidatas não anuladas com caderno/key primários; aderência reconferida em IAUPE_REVIEW.md; concluir ocorrência/data, duplicação textual, revisão independente e direitos. Q36 anulada permanece excluída. É a fila documental mais completa, sem aprovação automática.
2. PMGO 2022: obter caderno primário; key e pareceres já localizados. Revisão médica atual, aderência e direitos obrigatórios. Não confundir pareamento histórico com resposta médica atual.
3. Demais provas: recuperar documentos próprios, versão final, tipo/cargo, pareceres e data. Concluir revisão independente HP-08 e conferir GS-20 aplicado à saúde. Não transferir respostas entre tipos/cargos.
4. Resolver programa de Português, retificações e capacidade ≥2.000 publicáveis antes do marco 1; não compensar a falta com autoria antecipada.

## Falha de controle corrigida

Fixture sintética foi aceita pelo validador anterior com normative_currency PENDING, apesar de todos os gates PASS. Novo controle rejeita revisão normativa não resolvida e dispensa em tópicos legais/políticas. Cinco testes adicionais totalizam 48. Nenhuma fixture foi salva no ledger real; zero aprovações mantidas.

## Limites da consulta documental

AOCP 714/588/671 e ENARE SRC-041 não expuseram arquivos na leitura disponível em 06/10/2026. Consulta negativa não comprova ausência de documentos ou retificações. Não houve autenticação nova, contato com banca ou mudança em produção.

## Avanço documental 034

Onze referências IAUPE têm P4–P7 PASS_DOCUMENTARY após reconferência textual; uma é anulada. Dez candidatas continuam sem P1–P3/P8–P13 concluídos. As pendências e contagens de aprovação acima permanecem. Quatro mapeamentos corrigidos, incluindo errata AOCP Q13; ver IAUPE_REVIEW.md e GAP_REVIEW.md.

## PMGO — reconciliação 035

[Conferência](PMGO_DOCUMENTARY_REVIEW.md) e [comparação por posição](pmgo-documentary-audit.json): 50 símbolos iguais nos documentos 09/08 e 19/08. Pareceres posteriores SRC-059 reconfirmam três anuladas, sem novas questões; 47 P8 PASS_DOCUMENTARY e três P8 FAIL. Caderno primário, clínica, revisão independente e direitos continuam pendentes. A rota AOCP 419 não foi confirmada como certame PMGO; há conflito com indexação CBMGO. Errata 034: AOCP Q13 retorna HP-05; HP-08 usa candidatas IAUPE Q41/Q45.

## Aderência de Gestão de Saúde — lote 037

Triagem de 25 candidatas GS (9 PMDF/16 UFPA): 9 com saúde explícita, 1 nas alternativas e 15 genéricas/policiais. Q39 UFPA retida por conflito conceitual missão/visão; gabarito histórico A preservado, sem inferir anulação. Revisão independente NOT_RUN; nenhuma aprovação. [Triagem e pendências](GS_SCOPE_REVIEW.md).
