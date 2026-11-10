# PR #8 — restauração pública e catálogo

## Escopo

Correção sobre `bf3e477a` na mesma branch `integration/aprova-production-2026-11-10`. A homepage foi recuperada de `origin/feat/aula-ptbr-ava-aaa`, sem alterar CSS, imagens ou componentes de identidade. A ordem das seções foi comparada automaticamente com `https://oaprovado.com.br` em Chrome real; os resultados coincidem. Permanecem banner PMPE, raposa, vagas, remuneração, prova, cards, trilhas, HU Brasil, plataforma, demonstração, preparatórios, cargos, atendimento e rodapé.

Esta correção substitui somente a descrição anterior da homepage em `INTEGRATION_VERIFICATION_2026_11_10.md`. A integração técnica Harrison, seus gates, carrossel, administração, login, PWA e dados de alunos foram preservados.

## Informação oficial

[Primeiro Termo de Retificação — AOCP, Portaria Conjunta SAD/SDS nº 310/2026](https://arquivos-site.institutoaocp.org.br/publicacoes/9d200cc4-05df-4d87-9185-0df026e9d3fa.pdf), Anexo I, página 3: inscrições até **23/11/2026, às 14h**, e prova objetiva em **21/02/2027**. A homepage informa horário de Brasília, mantém o portal AOCP e diferencia a inscrição no concurso da aquisição do preparatório APROVA. Não restam referências ao encerramento antigo de 05/11 na apresentação pública.

## PMPE e oferta real

Rota: `/preparatorios/pmpe-qom-clinica-geral-2026`. Card de Oficial Médico, CTA principal e link correspondente no rodapé abrem essa página, que reutiliza `PreparationPurchase` e o fluxo existente de pedido, termos, checkout e confirmação de pagamento.

Consulta real, somente leitura, em 10/11/2026: `GET https://aprova-api-ps6u3ou3qq-uc.a.run.app/api/public/offers/pmpe-qom-clinica-geral-2026` → **404**, `offer not available`. Portanto não há preço exibido nem promessa de compra habilitada. “Preparatório disponível” depende de resposta válida da API; erros, ausência de oferta e dados inválidos não habilitam a compra.

Harrison's 20th permanece explicitamente inativo no cadastro público PMPE. Nenhum gate editorial, publicação de questões, matrícula, arquivo PNG ou direito de distribuição foi alterado.

## Exu: encerramento sem apagar histórico

O registro `medico-plantonista-exu-pe-2026` foi mantido com `listed=false` e `salesStatus=closed`. A rota histórica continua gerada, informa encerramento e oferece login a alunos existentes. A listagem e os textos promocionais públicos deixaram de anunciar Exu.

A API deixa de oferecer o curso e rejeita novos pedidos e checkout de pedidos pendentes vinculados ao módulo/curso Exu. Não há migração nem alteração de `modules.is_active`, `courses.is_published`, autorização estudantil, pagamentos, matrículas, aulas, respostas ou progresso. Webhooks e direitos já adquiridos continuam pelo fluxo existente.

## Verificações

- `npm run lint`: sem erros, dois avisos de imagens já existentes.
- Typecheck e `npm run build`: PASS, 38 páginas estáticas; PMPE incluída e rota histórica Exu mantida.
- `cd apps/web/tests/carousel; npm test`: 10 cenários de persistência/simulados aprovados e nova suíte comercial aprovada (registro histórico, listagem, oferta válida, sete ofertas inválidas e estados indisponível/erro).
- `npm run validate:assets`: PASS, áudios, profissões e assets opcionais preservados.
- Chrome real, também sobre o build de produção local: **18 verificações aprovadas**, incluindo comparação da estrutura com produção, cards, links, 320/390 px sem overflow, PMPE sem oferta, Exu encerrado, login, demonstração, ajuda, PWA e consentimento/retorno do login com oferta sintética de teste.
- `go test ./...` local: PASS; testes que dependem de banco são ignorados sem PostgreSQL local.
- PostgreSQL 16 descartável: **7 testes aprovados**, incluindo bloqueio de oferta/pedido/checkout Exu, leitura da aula e do progresso do aluno antigo, contagem preservada de matrícula/resposta/pagamentos, preço canônico PMPE, checkout com transporte de teste, webhook idempotente, concessão de acesso, autorização Harrison e preservação de permissões pagas/manuais. [Cloud Build de validação](https://console.cloud.google.com/cloud-build/builds;region=us-central1/622aad2c-3ea8-45bb-b805-982521733be6?project=681658596417). Dados e preço sintéticos exclusivos do teste; nenhum pagamento real nem conexão ao banco de produção.
- Auditoria estática da interface: zero achados. `git diff --check`: PASS. Comparação dos arquivos protegidos contra `bf3e477a`: conteúdo/importadores Harrison, carrossel, login, assets públicos e CSS da homepage sem alterações.

Capturas e logs locais: `C:/Users/FARMACIA/dev/aprova-production-source/pmpe-production-*.png`, `pmpe-restored-*.png`, `pmpe-restoration-browser.json` e `commercial-cloud-log.txt`.

## Pendências operacionais

A oferta PMPE retornou 404; habilitação e preço reais precisam ser confirmados pela operação antes de afirmar disponibilidade comercial. O pagamento real no provedor não foi efetuado. A revisão médica e os direitos Harrison continuam pendentes. Esta entrega não executa deploy nem altera banco de produção.
