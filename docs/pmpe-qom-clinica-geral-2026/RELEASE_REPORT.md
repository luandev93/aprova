# Release

Status: BLOCKED. Candidate/release inexistentes. Import/dry-run/backup/smoke não executados. Curso não criado no banco. `is_published=false` é requisito futuro, não resultado de consulta ao banco.

Bloqueios: edital/Português, retificações, corpus, 2.000 anteriores com direitos, 1.000 originais, revisões e demais gates. Linha de código/schema deve ser reconciliada antes de qualquer migration; não usar `-replace` nem implantar a base desta frente sem integração deliberada.

Registro futuro: commit, SHA-256 candidate/release, timestamp, disciplinas/aulas/questões/opções/taxonomia, evidencia de todos gates, backup/checksum/restore status, import unpublished, recontagem e smoke. Publicação somente após ordem expressa.

## Preparação técnica — lote 039

Importador conferido no commit 42477116ba501abfb19fc3b9cfbbe1cdcdcad644: apps/api/cmd/content-import/main.go e internal/contentimport/content.go. Schema 3, Decode com DisallowUnknownFields; --dry-run termina antes de criar pool PostgreSQL, mas exige manifest completo válido. Nenhum dry-run executado, pois não há candidate importável.

O lote HP contém comentários de pesquisa; não contém o texto integral e autorizado dos itens/opções. Não passá-lo ao CLI nem inserir campos de auditoria diretamente no schema 3. A linha de código/schema de produção ainda precisa de reconciliação; conferir esta branch não comprova estado do banco. Autorização do usuário para avançar rumo à produção registrada em 17/10; pré-requisitos editoriais/técnicos continuam pendentes. Nenhuma publicação executada.
