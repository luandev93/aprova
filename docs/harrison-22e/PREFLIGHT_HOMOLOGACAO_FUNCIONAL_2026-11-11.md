# Harrison 22E — preflight da homologação funcional

Data: 11/11/2026 (America/Sao_Paulo).
HEAD inspecionado: fdf7d2db4adc7ba25ffce0b3028cf8fcf90fa209.
Branch: feat/harrison-22e-ava-staging-2026-11-07.

## Resultado real

A homologação HTTP ainda não foi implantada nesta sessão. Nenhum PASS de E2E é atribuído a inspeção estática ou testes anteriores.

| Verificação | Resultado observado nesta sessão |
|---|---|
| Neon exclusivo | PASS: tiny-bonus-39356939 / br-crimson-bar-bcqnlnhn / aprova_h22_staging |
| Schema | PASS: version=31, dirty=false |
| Leituras no banco | 20; não representa acessibilidade HTTP |
| Capítulos no banco | 505; não representa navegação HTTP |
| Publicação | is_published=false, is_active=false |
| CI do HEAD inspecionado | PASS: execução 42962070495, completed/success, SHA correspondente |
| API / frontend implantados | Não executado |
| Firebase de teste | Não configurado nesta sessão |
| Imagens por HTTP | Não executado; 0/1926 testadas nesta sessão |
| Autorização / E2E | Não executado |
| Produção preservada | SIM: nenhuma escrita ou implantação |

As consultas Neon foram somente leitura, limitadas ao projeto identificado. Não houve reimportação, migration, publicação, criação de usuário ou acesso ao LINIAN.

## Infraestrutura inspecionada

`infra/terraform/cloud_run.tf` declara os serviços de produção `aprova-api` e `aprova-web`, com segredo DATABASE_URL e VPC do PostgreSQL de produção. Não aplicar esse estado para homologação.

`cloudbuild-release.yaml` contém os mesmos nomes fixos, Firebase aprova-33, URLs de produção e atualização explícita de tráfego. Não executar esse pipeline nesta missão.

Caminho candidato de menor infraestrutura adicional: dois serviços Cloud Run isolados, mínimo zero/máximo um, usando Neon existente; identidade de runtime e segredo exclusivos; quatro ZIPs em armazenamento privado montado somente leitura. A decisão depende de inventário GCP autenticado para evitar duplicações. Nenhum recurso foi provisionado e nenhum custo adicional foi iniciado nesta sessão. Não há estimativa monetária validada.

## Contrato real da aplicação

- API: DATABASE_URL, FIREBASE_PROJECT_ID, ALLOWED_ORIGINS e APROVA_HARRISON22E_ZIP_DIR.
- Firebase Admin usa Application Default Credentials quando FIREBASE_CREDENTIALS_PATH não é informado.
- Raiz administrativa: /api/admin/harrison-22e.
- Raiz de aluno: /api/student/harrison-22e (inclui prefixo /api).
- Middleware real: Firebase, sincronização de usuário, sessão ativa única e adminOnly no grupo administrativo.
- Mídia administrativa: /api/admin/harrison-22e/assets/{part}/{image}.
- Não remover middleware nem ativar curso para testar; usar administrador sintético.

## Disponibilidade dos pacotes

Os quatro nomes exatos Harrison_22E_PTBR_parte1_de_4.zip até parte4_de_4.zip foram localizados nos arquivos privados anexados anteriormente. Tamanhos respectivos: 59023569, 60558160, 60002406 e 62015281 bytes. Esta constatação é de metadados; os bytes não foram montados em servidor. Não solicitar novo envio antes de usar as cópias disponíveis. Não versionar os pacotes.

## Acesso necessário para prosseguir

O executor desta sessão não possui gcloud, configuração padrão de credenciais GCP nem identidade GCP exposta. A API run.googleapis.com é alcançável, mas isso não comprova autenticação. GitHub está acessível pelo conector; clone pelo gateway Git falhou por ausência de credencial. Neon está acessível pelo conector.

A busca de integrações encontrou Firebase disponível, mas não instalado/conectado. Conectar uma identidade com acesso ao GCP/Firebase é o próximo requisito operacional; não enviar senhas, DSNs ou chaves no chat. Ainda não foi possível inventariar os recursos remotos GCP ou confirmar se já existe Firebase de teste.

Após conexão: inventariar somente leitura; preparar implantação exclusiva de homologação; materializar os quatro pacotes e montar somente leitura; configurar Firebase de teste e admin sintético; executar smoke, media --all-images, React e navegador real. Registrar URLs e evidências antes de declarar o serviço funcional.

Pendências editoriais permanecem UNREVIEWED, body_span_verified=false, incluindo revisão dos limites e das 133 figuras. Nenhuma aprovação editorial foi concedida.
