# Harrison 22E — inspeção para homologação funcional (11/11/2026)

## Resultado
Homologação ainda não implantada nesta rodada. Nenhuma URL foi criada.
Não confundir o CI aprovado e a importação concluída com aplicação acessível.

## Evidências verificadas nesta sessão
- HEAD consultado pela API do GitHub: `fdf7d2db4adc7ba25ffce0b3028cf8fcf90fa209`.
- Checkpoint de importação lido antes de qualquer alteração.
- Consulta somente leitura no projeto Neon `tiny-bonus-39356939`, branch
  `br-crimson-bar-bcqnlnhn`, role `aprova_h22_owner`:
  `SELECT current_database() AS database, version, dirty FROM schema_migrations`.
  Resultado: `aprova_h22_staging | 31 | false`.
- GitHub Actions 42962070495: completed/success, associado ao mesmo HEAD.
- Os quatro ZIPs originais foram localizados nos arquivos previamente enviados
  pelo proprietário (59.023.569, 60.558.160, 60.002.406 e 62.015.281 bytes).
  Não é necessário pedir reenvio. Apenas localização de metadados nesta rodada;
  nenhum upload para servidor ou montagem foi realizado.

## Infraestrutura e configuração realmente inspecionadas
`infra/terraform/cloud_run.tf`, `infra/terraform/iam.tf`,
`cloudbuild-release.yaml`, Dockerfile web, configuração Go, Firebase Go/web,
router e preview Harrison, workflow de checks e teste React.

O Terraform existente nomeia explicitamente `aprova-api` e `aprova-web`.
O pipeline de release também altera esses serviços e direciona tráfego para
latest. NÃO executar esse pipeline ou aplicar esse Terraform para esta missão.

Proposta para execução após acesso autenticado ao GCP:
- Cloud Run separado: `aprova-h22-homolog-api` e `aprova-h22-homolog-web`.
- Região us-central1, mínimo zero, máximo uma instância por serviço inicialmente.
- Imagens/tags próprias; reaproveitamento do Artifact Registry somente após
  confirmar sua existência e permissões. Não usar tags latest de produção.
- Identidade runtime exclusiva; sem acesso aos secrets/banco de produção.
- Secret dedicado DATABASE_URL apontando exclusivamente para o banco/branch
  Neon acima, com TLS; não executar migrations nem importadores.
- Firebase de teste separado, identidade sintética administrativa e papel
  administrativo no banco de homologação. Firebase autentica a identidade;
  autorização administrativa é verificada pelo backend.
- Bucket privado para os quatro ZIPs, acesso de leitura para a identidade da API,
  volume somente leitura em /private/harrison22e e
  APROVA_HARRISON22E_ZIP_DIR=/private/harrison22e.
- Configuração Go: DATABASE_URL, FIREBASE_PROJECT_ID, ALLOWED_ORIGINS.
  O Admin SDK usa Application Default Credentials se
  FIREBASE_CREDENTIALS_PATH não estiver definido.
- Frontend exige no BUILD: NEXT_PUBLIC_API_BASE_URL,
  NEXT_PUBLIC_FIREBASE_API_KEY, NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID, NEXT_PUBLIC_FIREBASE_APP_ID.
  Apenas alterar variáveis de runtime não configura o bundle Next.js.
- Caminho administrativo: /api/admin/harrison-22e.
  Caminho aluno completo: /api/student/harrison-22e.
  Ambos passam pela verificação Firebase, sincronização de usuário e controle
  de sessão; o administrativo também passa por adminOnly.
- Manter curso não publicado e módulo inativo. Testes de aluno devem confirmar
  recusa de acesso, sem conceder matrícula ou publicar conteúdo.

Essa proposta não representa recursos existentes, provisionados ou custo cotado.
Antes de criar, inventariar recursos GCP para evitar duplicação. Componentes
potencialmente cobrados: Cloud Run sob uso, builds, registry, armazenamento e
tráfego do bucket. Nenhum recurso pago adicional criado nesta sessão.

## Limitação concreta da sessão
GitHub conectado permite leitura e gravação de arquivos; Neon conectado permite
a consulta acima. O executor não tem gcloud, configuração local de autenticação
GCP ou identidade GCP exposta. gh também não está autenticado; a tentativa de
git ls-remote no gateway disponível falhou por ausência de autenticação.
Não há abas de navegador autenticadas. A descoberta de integrações encontrou
Firebase disponível, mas não instalado/conectado. Portanto o inventário remoto
GCP, criação do Firebase de teste, deploy e montagem privada não foram executados.

O teste React foi lido, mas não executado novamente: react, react-dom e typescript
não estão disponíveis nos runtimes locais consultados. O resultado histórico do
CI continua válido para o HEAD verificado; não foi reclassificado como teste novo.

## Quadro de aceite desta rodada
| Verificação | Resultado |
|---|---|
| Banco Neon | PASS: conexão, database, migration 31 e dirty=false |
| API Go implantada | NÃO EXECUTADO |
| Frontend implantado | NÃO EXECUTADO |
| Firebase de teste | NÃO CONFIGURADO |
| 20 leituras por HTTP | 0/20 testadas nesta rodada |
| 505 capítulos por HTTP | 0/505 testados nesta rodada |
| 1.926 figuras por HTTP | 0/1926 testadas nesta rodada |
| Controle de acesso HTTP | NÃO EXECUTADO |
| E2E | NÃO EXECUTADO |
| CI do HEAD inspecionado | PASS — 42962070495 |
| Produção preservada | SIM: nenhuma mutação de infraestrutura ou dados |
| URLs criadas | Nenhuma |

Zero testado não significa conteúdo ausente nem falha do conteúdo.
Não foi repetida auditoria dos textos, imagens ou importação.

## Próxima execução
Disponibilizar identidade autenticada GCP/Firebase ao executor, sem enviar
senhas ou DSNs no chat. Inventariar GCP em leitura; implantar os serviços
separados; obter os quatro arquivos já localizados; montar mídia privada;
configurar conta sintética; executar smoke e --all-images; validar navegador;
registrar URLs, revisões e resultados reais. O smoke existente cobre 20 saltos:
para declarar 505/505 navegáveis, executar também todos os 505 saltos, sem
confundir indexação com navegação HTTP.

Continuam pendentes revisão dos limites, revisão médica/editorial, 133 figuras
triadas e direitos. UNREVIEWED / body_span_verified=false devem ser preservados.

## Continuidade no executor gerenciado (após `f9ac4d2`)

Uma nova sessão retomou a branch no HEAD remoto `f9ac4d2` e executou os checks
locais que haviam ficado pendentes, sem reimportação, migration ou escrita no
banco:

- `node apps/web/scripts/test-harrison22e-markup.cjs`: **PASS** com o componente
  TSX real (quebras de tabela, negrito, lista numerada e escape de script).
- `npx next build --webpack`: **PASS**, incluindo TypeScript e as 17 páginas
  estáticas; `/admin/harrison-22e` e `/harrison-22e` constam no artefato.
- `go test -mod=vendor ./...` com Go 1.25.0: **PASS** em todos os pacotes da API.
- Regressões sintéticas dos scripts de homologação: **7/7 PASS** (2 de smoke,
  3 de SHA-256 de mídia e 2 de pinagem/guarda do Neon).

O build padrão do Next com Turbopack não pôde abrir a porta interna usada pelo
processador de CSS neste executor (`Operation not permitted`); o build Webpack
equivalente concluiu. O build Docker local da API foi interrompido por falta de
espaço do storage VFS ao expandir a imagem-base; a compilação e os testes Go
diretos concluíram em seguida. Esses dois eventos são limitações do executor e
não foram classificados como deploy ou E2E.

O Neon exclusivo foi reconfirmado por `SELECT` somente leitura: banco
`aprova_h22_staging`, migration 31, `dirty=false`, 20 partes, 20 leituras, 505
capítulos, 0 limites verificados, curso não publicado, módulo inativo e 0
concessões em `user_modules`.

A sessão continua sem identidade GCP/Firebase configurada e os quatro ZIPs não
estão materializados no workspace. Portanto nenhum recurso remoto, URL, usuário
Firebase ou montagem de mídia foi criado; os testes HTTP reais permanecem
0/20 leituras, 0/505 capítulos e 0/1926 imagens. Produção permaneceu inalterada.
