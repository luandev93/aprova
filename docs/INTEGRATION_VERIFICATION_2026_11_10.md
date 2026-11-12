# APROVA — integração verificada em 10/11/2026

## Executor e acesso

`Get-Location`, `git --version` e escrita/leitura de `~/aprova-exec-probe.txt` terminaram com código 0. Git 2.56.0.windows.4. O erro `helper_unknown_error` não foi reproduzido; nenhuma alteração de segurança, reinstalação ou reinício foi necessário.

Google Cloud SDK 593.0.0 já instalado. Conta ativa com acesso ao projeto `aprova-33`; região do Cloud Run configurada como `us-central1`. Não foram lidos valores de segredos de produção. Go 1.25.0 foi extraído de pacote oficial em diretório de ferramentas do usuário; Python fornecido pelo SDK foi reutilizado. Nenhuma instalação global adicional.

## Produção: evidência e limite de rastreabilidade

Consulta direta ao Cloud Run, sem modificar serviços:

| Serviço | Revisão com 100% de tráfego |
|---|---|
| aprova-web | aprova-web-ptbrrel20261024183246 |
| aprova-api | aprova-api-legalfix4c95 |

Imagem web: `us-central1-docker.pkg.dev/aprova-33/aprova/web:ptbrreleasefix-20261024183246`, digest `sha256:542be3bb88bb1f2938ce76fc2d1919f9ed21b5590d5bef3388777c18a74f405e`.

Cloud Build regional `0e08e4c3-0062-41cf-ac34-0d32e9a63d85` terminou com sucesso em 24/10. O build usa arquivo enviado ao Storage, sem COMMIT_SHA. O objeto de fonte indicado já não está disponível e a imagem não tem rótulo de commit. Portanto **não foi possível comprovar a branch/commit exatos implantados**. A revisão mais recente criada da API também não é aquela que recebe o tráfego; não usar `latest` como base de produção.

A branch padrão remota é `claude/aprova-gcp-infrastructure-5wia6r`, commit `c3f5abdc`, e não contém a homepage pública atual. A base de integração escolhida para preservar as funcionalidades mais recentes de frontend é `feat/aula-ptbr-ava-aaa`, `cee97601` (24/10), com homepage pública, Aula PT-BR, billing/legal, raposa e quick quiz. Essa escolha **não equivale à comprovação de que esse commit foi implantado**. Promoção de produção depende de fechar essa rastreabilidade ou comparar integralmente o artefato publicado.

Integração: `integration/aprova-production-2026-11-10`, com merge da preparação PMPE `0ae9b76d`. PR de origem #7 permanece um rascunho. Os conflitos em marca, administração, autenticação, billing e termos foram resolvidos preservando a base mais recente; carrossel e aula receberam os recursos Harrison e persistência sem remover feedback da raposa, som e opção de pular.

## Alterações

- Homepage apresenta aulas, questões, simulados, progresso, catálogo, demonstração, login e instalação. Removidos aviso de lançamento, vagas, salários, prazo de inscrição vencido e anúncio HU Brasil da homepage. Nenhuma data de concurso é reafirmada sem verificação.
- Mantidos identidade visual, CSS responsivo, PWA e fluxo autenticado. Harrison é explicitamente descrito como indisponível aos alunos.
- Figuras permanecem em API privada com identidade, matrícula PMPE, publicação do curso, revisão e integridade verificadas. Não foram colocadas imagens médicas em `public/`.
- Migração Harrison renumerada de `000028` para `000031`, pois a base já tem migrações 28–30. Preservado o default de dificuldade legado.
- Corrigidos persistência ao fechar/reabrir aula, confirmação tardia, navegação durante envio e seleção sem gabarito em simulado tradicional.

## Inventário e publicação PMPE

Preflight estrutural PASS: **1.281 questões, 10 seções, 57 lotes ativos, cinco alternativas por questão (6.405)**. Mapeamento: **119 figuras em 118 questões**, confirmado pelos testes do catálogo. **Zero binários PNG físicos presentes no repositório**; o mapeamento não prova disponibilidade das imagens.

Todos os gates editoriais permanecem falsos: revisão médica, direitos de distribuição, fidelidade integral, adjudicação, comparação com banco publicado, importação/homologação e autorização de release. Conteúdo `PREPARED_QA` continua inativo e pendente. Ausência de figura vinculada não comprova completude em relação à fonte.

## Verificação executada

- Python: `python -m unittest discover -s scripts -p 'test_harrison*.py' -v` — **19 testes aprovados**.
- Preflight: `python scripts/harrison_release_preflight.py --output <arquivo>` — **PASS estrutural / publicação não aprovada**.
- Importador Go compilado e executado em dry-run em **todos os 57 lotes ativos**, sem conexão com banco — **57 aprovados**.
- Auditoria real `python scripts/harrison_figure_corpus_audit.py --output <arquivo>` — **PASS**, 119 vínculos em 118 questões, zero órfãos e zero figuras sem vínculo no catálogo.
- Carrossel: `cd apps/web/tests/carousel; npm ci; npm test` — **10 cenários aprovados**.
- Navegador Chrome real: homepage, larguras 320/390 sem overflow, links principais com HTTP 200, navegação ao login e formulário rotulado, manifesto PWA — **10 verificações aprovadas**. Não equivale a login autenticado nem a homologação de matrícula PMPE.
- ESLint: **zero erros**, três avisos (imagens e navegação existentes).
- TypeScript e build Next.js: **aprovados**, 37 páginas estáticas geradas; configuração pública Firebase reaproveitada do build atual em arquivo local ignorado.
- Auditoria estática da skill: zero achados após registrar a decisão de selects nativos; não substitui testes de acessibilidade nem auditoria integral da área autenticada.
- Go: `go test ./...` — **código 0** em todos os pacotes; testes dependentes de PostgreSQL são ignorados por `testPool` sem banco local e não atestam matrícula/importação reais.

Evidências locais adicionais em `C:/Users/FARMACIA/dev/aprova-production-source/`: preflight JSON, log Go, verificações do navegador, capturas desktop/mobile. `.env.local` contém apenas configuração pública de frontend e permanece ignorado pelo Git.

**Não foi executado deploy, importação, migração, upload de imagens ou mudança de tráfego em produção.** Próximo passo operacional: comprovar o código do artefato de produção, validar a integração em PostgreSQL descartável e canário, e fechar as aprovações médicas e de direitos antes de qualquer liberação Harrison.
