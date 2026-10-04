# Handoff — PMPE QOM · Clínica Geral

## Checkpoint atual 007

100 referências permanecem sem aprovação. UFPA: 50 posições pareadas com definitivo espelhado, todas iguais ao preliminar, sem X na seção; confirmação primária/pareceres ainda pendentes. PMGO: 50 posições com definitivo primário. O corpus não ganhou questões novas neste lote. Onze testes de integridade; nova regra impede VERIFIED com gabarito final sem primária.

CI lote 006: https://github.com/luandev93/aprova/actions/runs/37203103914 . Próximo: corpus HP/GS/SP, confirmação primária UFPA e pendências PMPE; nenhuma autoria inédita antes do marco 1. Os blocos abaixo preservam estados históricos.


## Estado atual — checkpoint 006

100 referências de pesquisa; 0 verificadas/publicáveis; 0 inéditas. 65 CE/4 GS com temas candidatos. PMGO: 50 posições de definitivo; UFPA: preliminar isolado, final/anulações pendentes. Dez testes de integridade. CI lote 005 success (37202525340).

Primária PMPE obtida por consulta pública CEPE (SRC-015): anexo comparado; Português e GS-11 continuam questões oficiais abertas. Busca posterior limitada, retificações INCOMPLETE. Ler atualizações 006 em EDITAL_AUDIT, RETIFICATION_LOG e SOURCE_LEDGER antes dos blocos históricos abaixo. O próximo passo está no status.json; não iniciar autoria.

## Começar aqui

Ler README raiz → docs/STATUS.md → docs/HANDOFF.md → SPEC.md (incluindo SPEC_SOURCE.txt). Depois REPOSITORY_AUDIT, EDITAL_AUDIT/MATRIX, RETIFICATION_LOG e PAST_EXAMS_CORPUS. Não reiniciar planejamento nem escrever questões antes do marco 1.

Branch `content/pmpe-qom-clinica-geral-2026`; base `5f2e24a433a014fe30b86ebb00a7071363b424c1` (`fix/question-carousel-persistence`). Commit deste checkpoint: resolver `git log -1 --format=%H -- docs/pmpe-qom-clinica-geral-2026/HANDOFF.md`. Status estruturado em status.json.

## Concluído

Auditoria read-only do repo, criação remota da branch, SDD completo, especificação original preservada. Matriz extraída do PDF enviado: 62 unidades, Português ausente no trecho QOM, salto GS-10→12. Regras tabela 10.3, redação e marco legal lidas. Pesquisa de corpus iniciou: PMGO 2022 CG é candidato a âncora, prova/gabarito não pareados; key histórico Goiás isolado e cinco leads EBSERH. Zero itens individuais registrados/verificados/publicáveis. Blueprint e 140h provisórios sem scores fabricados.

## Pendências imediatas

1. Identificar página exata PMPE 001/2026 AOCP e PDF primário; verificar CEPE/SDS/SAD e retificações. A página dinâmica AOCP não expôs a listagem por extração; não concluir ausência de retificações.
2. Resolver ED-001 Português e ED-002 GS-11 por documento suficiente; não transportar QOPM nem inventar item. ED-004 língua estrangeira não aumenta disciplinas QOM.
3. Obter caderno oficial PMGO 2022 CG + definitivo/tipo/retificações; não parear key sob caminho 2014 com prova 2022. Cadastrar itens individualmente com gates P1–13 e direitos.
4. Expandir coleta estratificada para GS/SP/LP/HP/CE; medir duplicação entre cargos/tipos. Quantificar capacidade ≥2.000 publicáveis; atualmente não demonstrada.
5. Calibrar AOCP e computar blueprint; fechar currículo. Apresentar marco 1 antes da primeira inédita.

## Decisões que preservar

Schema v3 mantido; metadados ricos em sidecars, adapter futuro com estados legados; nenhuma alteração de banco/UI/importador. Não copiar conteúdo médico Exu. Builder Exu/auditor antigo limitam streak a 3, incompatível com PMPE: não usar sem corrigir método numa ferramenta isolada.

140h significa percurso seletivo, não resolver/comentar 3.000 nem dez provas integrais obrigatórias; proposta 2 provas integrais no percurso, ≥10 disponíveis no produto. Ver CURRICULUM_MAP. Direito de fonte pública não é licença comercial. Revisão cega independente e médica crítica ainda não executadas.

## Fontes / referências

SOURCE_LEDGER SRC-001–004 e PAST_EXAMS_CORPUS. Médico Exu: https://github.com/luandev93/aprova/tree/codex/integracao-medico-exu-final ; nessa ref ler plano/handoff/currículo/builder. Branch atual contém código carrossel/migrations até 27, não todo conteúdo Exu/Auxiliar. Reconciliar com linha canônica e schema real antes de release.

## Comandos (checkout autenticado)

```bash
git fetch --all --prune
git switch content/pmpe-qom-clinica-geral-2026
python3 scripts/pmpe_checkpoint.py --check
git log -1 --format=%H -- docs/pmpe-qom-clinica-geral-2026/STATUS.md
```

Nesta sessão clone/fetch não disponíveis por credenciais no shell; refs/árvore/conteúdo lidos via acesso autenticado GitHub. Não declarar fetch executado. Não importado, publicado ou consultado banco; nenhuma migration nova.

Arquivos modificados no lote 001: README.md; docs/APROVA_LEGACY_README.md; docs/STATUS.md; docs/HANDOFF.md; docs/pmpe-qom-clinica-geral-2026/*; scripts/pmpe_checkpoint.py; .github/workflows/validate-pmpe-qom.yml. Commit deve atualizar STATUS/HANDOFF sempre que evidência/conteúdo/fase mudar.

## Checkpoint 002 — ler antes de seguir

Lote 001 salvo em 02c8fc60bfcc1a896f3e48d871e1ecae0c373caf, CI documental success. Novo lote cataloga 50 referências tipo 01 PMGO 2022; arquivo past-question-references.json é ledger de pesquisa, **não schema v3/importável**. Não há transcrição integral/questão aprovada. Tipo 01 e demais tipos são mesma prova; não multiplicar por quatro.

SRC-005 página oficial, SRC-006 definitivo 19/08/2022 (CG tipo 1 p.5), SRC-007 pareceres 09/08/2022 (CG p.3), SRC-008 caderno espelhado 69 páginas. 24/25/28 anuladas; 9/10 Goiás fora do edital; 1–8 LP aguardam programa QOM. CE 11–50 têm 40 referências, três anuladas: no máximo 37 específicas antes de todos demais filtros.

Item 11/12/13 pareados apenas com key histórico e tema candidato (CE-05/04/07), sem revisão clínica; outros final_answer null. NÃO preencher currency CURRENT por gabarito antigo. Médica independente/direitos/primária caderno ainda impedem VERIFIED/publicação.

A página AOCP dinâmica não expôs os concursos nem no navegador; não houve evidência de CAPTCHA/bot block. A investigação pode continuar em outras primárias, sem declarar inexistência de retificações.

Próximo: Obter caderno primário AOCP 419 PMGO 2022 e concluir pareamento/revisão dos 50 IDs; em paralelo documental resolver página PMPE 001/2026/Português e retificações. Não iniciar inéditas.

Arquivos lote 002: SOURCE_LEDGER, PAST_EXAMS_CORPUS, PAST_QUESTIONS_LEDGER, past-question-references.json, AOCP_RESEARCH, ANSWER_KEY_AUDIT, RETIFICATION_LOG, STATUS, HANDOFF, status.json e README raiz atualizado.

## Checkpoint 003 — situação mais recente

Commit anterior d4e5340e7e4238d4a83bb55b99197c5188016286, CI success. Respostas individuais agora pareadas para 50 posições; 3 X/null. Temas de 40 CE codificados em uma passagem; 13 broad/context precisam revisão do match. Case flags 37/40 incluem anuladas e não representam padrão global. Clinical/independent review NOT_RUN; copyright PENDING. Nenhuma questão conta. Arquivos novos past-exams.json e anchor-descriptive-audit.json; ambos pesquisa, não importáveis. SRC-009 anexo oficial ligado pelo certame PMGO 003/2022 tem rodapé 01/2022; preservar divergência. SRC-010 confirma dia histórico. CEPE conduziu a login de publicação, não ao DOE alvo. Português permanece BLOCKED. Próximo: checagem automatizada de ledger e ampliação estratificada de corpus sem falsa aprovação.

## Checkpoint 004 — ferramentas de continuidade

Scripts novos pmpe_corpus.py/pmpe_corpus_test.py; pmpe_checkpoint importa o validador e CI executa 8 testes. Comandos: `python3 scripts/pmpe_checkpoint.py --check`, `python3 scripts/pmpe_corpus.py`, `python3 scripts/pmpe_corpus_test.py`. Fonte de found/verified/publishable passa a ser ledger individual; status deve coincidir. Não preencher flags de aprovação sem os 13 gates PASS, evidências, caderno primário, revisor, data, match e direitos. Controles automatizados não certificam essas evidências. Commit anterior e0099d3331f8a37daac61a2f28f94c21d0cbedeb. Próximo: expandir EBSERH CH-UFPA 2016; obter fontes primárias; sem inéditas antes do marco 1.

## Checkpoint 005 — situação mais recente

Commit anterior 192536fd58101efe13e73e1ce8256d16a223c5aa. Corpus agora 100 referências; zero aprovações. Novo exame EXAM-EBSERH-UFPA-2016-CM, caderno M02780 espelhado; SRC-011–014. Gabarito SRC-013 explícito PRELIMINAR p.5: não migrar preliminary_answer para final. Annex/parecer/definitivo primários pendentes; annulled null significa desconhecido, nunca não anulado. Item 23, apesar do cabeçalho SUS, trata estrutura EBSERH, classificado fora do PMPE. 10 LP/25 CE/4 GS/11 fora. Temas adicionais uma passagem, não clinical/current. Novos testes (10 total) cobrem preliminar e anulação desconhecida. Próximo: definitivo primário UFPA/PMGO; corpus HP/GS/SP e Português PMPE. Sem inéditas antes de marco 1.

## Checkpoint 006 — continuidade

Confronto textual primário salva 62 tópicos com fonte/página explícitas. Não houve download confirmado nem validação criptográfica da assinatura. Mantidos NOT_FROZEN, gates clínicos/jurídicos pendentes, marco 1 bloqueado e nenhuma alteração de aplicação/banco/deploy. Histórico acima é preservado como registro dos lotes; contadores atuais estão no início e em status.json.
