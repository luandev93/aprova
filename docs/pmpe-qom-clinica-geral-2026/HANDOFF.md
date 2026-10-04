# Handoff — PMPE QOM · Clínica Geral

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
