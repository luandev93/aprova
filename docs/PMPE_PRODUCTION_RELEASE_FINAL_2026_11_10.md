# PMPE — resultado final da implantação em produção (2026-11-10)

## Decisão aplicada

O proprietário autorizou publicar em produção a homepage corrigida, o card/preparatório Oficial Médico PMPE, as 1.281 questões Harrison's 20th e as 119 imagens, com liberação do conteúdo aos alunos controlada exclusivamente pelo painel administrativo. Preço, Asaas e checkout permanecem pendentes e não bloqueiam a área educacional.

Nada foi marcado como clinicamente revisado ou licenciado. As questões permanecem `review_status='PENDENTE'` e `difficulty IS NULL`; a liberação administrativa é apenas visibilidade, não aprovação editorial/médica.

## Estado final comprovado

- Curso `pmpe-qom-clinica-geral-2026`: **não publicado** (`courses.is_published=false`), 10 seções, 10 lições.
- 1.281 questões `ADMIN_STAGED`, `is_active=false`, 6.405 opções (5 por questão, 1 correta), 1.281 vínculos de lição, 0 vínculos em disciplina errada, 0 chaves inválidas.
- 1.281 `question_sources` HARRISON20E; 0 questões `ADMIN_RELEASED`, 0 `VALIDADA`, 0 matrículas PMPE, 0 ofertas, 0 grants.
- 119 PNGs no bucket privado `aprova-33-harrison-media-681658596417`, prefixo `harrison20/figures/`, associados a 118 questões (VII-14 tem 2 figuras). Todos com SHA-256, tamanho, assinatura PNG e metadados conferidos; acesso anônimo 403; `public_access_prevention=enforced`.
- Histórico preservado: usuários 26, matrículas 29, progresso 129, compras 0, grants 0. Tentativas passaram de 2.907 para 2.911 por atividade real de alunos em outros cursos (0 tentativas PMPE). Nenhuma matrícula/progresso foi criada, alterada ou apagada pela operação.
- Backups: `pre-question-import-20261110-180310.dump` (SHA-256 `7d7af7a3761b3f97c33850f4b2ffa851dea43e65a6a408caef86cac6932c336f`), íntegro localmente e no bucket; snapshot anterior `pre-pmpe-admin-release-20261110-203215.dump` (SHA-256 `ebba695c31bc31800752ab1a41a9727c22ec5c6759cbbeca510b9ad81802c06a`).

## Importação idempotente

Duas passagens completas em 10 seções, via túnel IAP `aprova-db:5432 → 127.0.0.1:15432`, transação por seção, sem tocar em matrícula/progresso:

| Seção | I | II | III | IV | V | VI | VII | VIII | IX | X | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Passagem 1 (inseridas) | 156 | 95 | 286 | 171 | 95 | 46 | 118 | 95 | 123 | 96 | **1.281** |
| Passagem 2 (ignoradas) | 156 | 95 | 286 | 171 | 95 | 46 | 118 | 95 | 123 | 96 | **1.281 / 0 inseridas** |

Evidências: `prod-import-section-VI.json`, `prod-import-pass1-remaining.json`, `prod-import-pass2-idempotency.json`, `prod-verify-questions-20261110.txt` em `C:\Users\FARMACIA\dev\aprova-production-source\`.

## Painel administrativo (publicar/despublicar)

Executado pelo endpoint real do painel (`PUT /api/admin/courses/{id}`, o mesmo de `updateCourse` em `apps/web/src/lib/admin-api.ts`), autenticado com ID token Firebase válido do administrador:

1. `is_published=false → true` em 2026-11-10T21:32:45Z (HTTP 200): 1.281 questões `ADMIN_RELEASED`/ativas; `review_status` permaneceu `PENDENTE`; 0 matrículas, 0 ofertas; hashes de usuários/matrículas/progresso/compras/grants idênticos ao estado anterior.
2. `is_published=true → false` em 2026-11-10T21:35:08Z (HTTP 200): volta a 1.281 `ADMIN_STAGED`/inativas; estado final **não publicado**.

O hash de `user_question_attempts` mudou apenas por atividade concorrente de alunos reais; nenhuma tentativa PMPE existe e os contadores de matrícula/progresso permaneceram 29/129.

Evidências: `admin-publish-response.json`, `admin-unpublish-response.json`, `prod-after-publish-state.txt`, `prod-after-unpublish-state.txt`, `prod-history-hash-*.txt`.

## Homologação

- PostgreSQL real de produção (túnel IAP): schema 32 sem dirty, FKs válidas, índices válidos.
- Autenticação: `/api/me` 200 com token Firebase real do administrador; sem token 401; figura sem token 401; figura autenticada sem matrícula 404 (`fail closed`).
- Navegação publicada: 23/23 verificações Playwright PASS no par canário e 23/23 PASS em `https://oaprovado.com.br` (homepage original corrigida, card PMPE, prazo 23/11/2026 14h, AOCP, mobile 390/320 px, catálogo sem Exu, rota histórica Exu, login, demonstração, PWA, sem mutações). `fullyPassed=true`, zero erros de página.
- Imagens: 119/119 conferidas baixando os objetos reais do bucket e comparando SHA-256, tamanho, PNG e associação às questões; catálogo embutido 119 figuras/118 questões.

## Cloud Run e domínio

- `aprova-api-pmpe-5ce14f28` — Ready, imagem `api@sha256:93a1e3008b7ce48bebab0f2991db287539c406be0dad8c11b1213fe4dc96fc75` — **100% do tráfego**.
- `aprova-web-pmpe-5ce14f28` — Ready, imagem `web@sha256:98124b52185a8d9c5404764dc7afa5a1bc0d5c999e0708fa2f07ea4715569581` — **100% do tráfego**.
- `https://oaprovado.com.br` e `https://www.oaprovado.com.br`: HTTP 200, TLS `CN=oaprovado.com.br`, QA funcional completo.
- CORS do backend inclui `https://oaprovado.com.br` e `https://www.oaprovado.com.br`.
- Rollback de tráfego: API `aprova-api-legalfix4c95`; web `aprova-web-ptbrrel20261024183246`. Sem migração destrutiva, sem downgrade de schema, sem reset/restore sobre o banco vivo.

## Limpeza pós-implantação (autorizada somente após sucesso)

Chrome e Firefox encerrados; histórico, cookies, cache, sessões, IndexedDB/Local Storage e site storage removidos. Preservados e verificados por hash: senhas do Chrome (`Login Data`, `Login Data For Account`), autofill (`Web Data`) e preferências; favoritos do Firefox (26 bookmarks mantidos) e senhas (`logins.json`, `key4.db`). Relatório: `C:\Users\FARMACIA\dev\aprova-production-source\browser-cleanup-report-20261110.json`. Reinício do Windows agendado ao final.

## Pendências fora do escopo desta publicação

Preço, Asaas e checkout continuam pendentes; a oferta pública segue 503 controlado, sem botão de compra falso. Direitos de distribuição das figuras/questões devem ser tratados pelo proprietário antes de qualquer disponibilização ampla; este registro não afirma licença.

## Correção posterior (2026-11-10)

O curso foi publicado pelo painel administrativo após este relatório; a causa do estado "Rascunho" e a homologação real do aluno estão registradas em docs/PMPE_STUDENT_ACCESS_FIX_2026_11_10.md. Estado atual: is_published=true, 10 matérias e 1.281 questões ativas, aluno de teste com acesso funcional.
