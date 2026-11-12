# PMPE — publicação com acesso administrativo

## Escopo autorizado

Homepage PMPE original restaurada, inscrição prorrogada até 23/11/2026 às 14h de Brasília, catálogo Oficial Médico e encerramento de novas vendas de Exu. O proprietário autorizou o Harrison completo, sem bloqueio editorial de questões ou imagens: curso publicado e matrícula manual pelo painel determinam acesso. Não há matrícula automática nem alteração de status de revisão para simular aprovação médica. Pagamento online/preço/Asaas permanecem pendentes.

## Artefatos e validação

Commit funcional: `5ce14f28130c3255378e00e939d547ffdf7cfedb`.

- API: `sha256:93a1e3008b7ce48bebab0f2991db287539c406be0dad8c11b1213fe4dc96fc75`.
- Web: `sha256:98124b52185a8d9c5404764dc7afa5a1bc0d5c999e0708fa2f07ea4715569581`.
- [Build imutável](https://console.cloud.google.com/cloud-build/builds;region=us-central1/e94b5d2e-0e47-40b5-ab86-45ce7bbd3143?project=681658596417): SUCCESS.
- GitHub: Web #179, Support API #95, Harrison importer #145 e checkpoint editorial #117: SUCCESS.
- Go completo com PostgreSQL descartável: PASS. Frontend regressão/lint/typecheck/build: PASS.
- Canário real web + API: 23 verificações browser PASS, sem respostas simuladas. Somente o host da API foi direcionado à tag real para testar antes do tráfego; verificadas sete seções, cards, prazo/AOCP, 390/320 px, catálogo e rota histórica Exu, login, demo, navegação e PWA. Inspeção das capturas desktop/mobile preserva a composição. Oferta retorna 503 controlado, sem anúncio de compra; autenticação ausente recebe 401 nas rotas de estudo/figuras. Teste público final será repetido sem redirecionamento de host.
- Migrações 31/32 verificadas em clone antes da aplicação aditiva. Rollback de aplicação não exige migrations down.

## Backup e figuras

Backup fresco: `gs://aprova-33-db-backups-681658596417/pre-admin-release/pre-pmpe-admin-release-20261110-203215.dump`; SHA-256 `ebba695c31bc31800752ab1a41a9727c22ec5c6759cbbeca510b9ad81802c06a`. Restore local e download remoto com hash conferido. Snapshot anterior `aprova-db-pre-pmpe-20261110-192838` disponível.

119 PNGs reais vinculados a 118 questões no bucket privado `aprova-33-harrison-media-681658596417`, prefixo `harrison20/figures/`. Todos baixados por geração e conferidos quanto a SHA, tamanho, PNG e identidade. PDF-fonte SHA-256 `25c27a2c2404c072bbb6bb0018e762c9b2920d84ebfa3504a13037db5b448c5e`; raiz ordenada dos PNGs `51910406ac95429f3346c937a733ba97ddd92e8e29fe7e7bececbe71c206f937`. Não são os bytes do ZIP antigo. Manifestos e binários protegidos permanecem fora do Git. Nenhuma afirmação de licença ou revisão clínica é inferida desses hashes.

## Estado de implantação

Revisões `aprova-api-pmpe-5ce14f28` e `aprova-web-pmpe-5ce14f28` promovidas em 2026-11-10 com 100% do tráfego. As 1.281 questões foram importadas como `ADMIN_STAGED` e o curso permanece não publicado, com liberação pelo painel administrativo. Resultado final e evidências em `docs/PMPE_PRODUCTION_RELEASE_FINAL_2026_11_10.md`.

Rollback de tráfego: API `aprova-api-legalfix4c95`, web `aprova-web-ptbrrel20261024183246`. Preservar dados e matrículas; não executar down ou restaurar backup sobre o banco vivo como retorno rotineiro.
