# APROVA — ordem de produção coordenada, 10/11/2026

## Decisão de publicação

**NO-GO comercial. Nenhum deploy, migração, cadastro comercial ou mudança de tráfego foi executado.** A autorização do proprietário para publicar homepage e preparatório em conjunto está registrada na sessão; não falta autorização de deploy. Faltam os insumos e as verificações comerciais abaixo.

Auditoria viva, em transação `REPEATABLE READ READ ONLY`, confirmou:

- schema `30`, `dirty=false`, PostgreSQL 16.15;
- **nenhum módulo ou curso PMPE** cadastrado;
- **zero planos e zero ofertas** no banco inteiro;
- nenhum preço PMPE autorizado localizado no código/documentação;
- API estável sem `ASAAS_API_KEY`, `ASAAS_WEBHOOK_TOKEN` e `CHECKOUT_CALLBACK_BASE_URL`; nenhum segredo Asaas no Secret Manager;
- nenhum conteúdo PMPE publicado/autorizado no banco; o corpus da branch continua editorialmente bloqueado;
- oferta pública PMPE: HTTP 404; página pública PMPE: HTTP 404.

Foi solicitado ao proprietário informar preço/plano real e os conteúdos já autorizados, e configurar os segredos Asaas de produção diretamente no Secret Manager. Valores de testes não podem ser usados como preço. Não cadastrar um preparatório vazio nem liberar Harrison como consequência de comercialização.

## Frentes paralelas e correções técnicas

Homepage/catalog: revisão independente confirmou 19 verificações Chrome, composição e ordem das sete seções iguais à produção, cards, 320/390 px, navegação, prazo 23/11 às 14h, login, demonstração e PWA. CSS e imagens preservados. Exu está encerrado no candidato, com rota histórica e acesso existente preservados.

API: corrigida a limitação que selecionava exclusivamente sandbox. `ASAAS_ENVIRONMENT=production` agora escolhe o [endpoint oficial de produção](https://docs.asaas.com/reference/about-this-doc); o padrão continua sandbox e ambientes arbitrários são rejeitados. O [link oficial de checkout](https://docs.asaas.com/docs/checkout-link-and-customer-redirection) foi preservado. O endpoint público PMPE retorna 503 sem cliente explicitamente de produção, callback e token de webhook configurados; apenas cadastrar um preço não anuncia compra funcional. Presença de configuração não substitui smoke do provedor real.

`cloudbuild-candidate.yaml` gera imagens identificadas pelo SHA completo e rótulo OCI; não usa `latest` e não contém deploy, migration ou mudança de tráfego. Mantém validação real da configuração pública Firebase antes dos builds. Digest de imagem deve ser registrado e utilizado na promoção; tag sozinha não é prova de imutabilidade.

## Backup e integridade — PASS

- Snapshot fresco: `aprova-db-pre-pmpe-20261110-192838`, READY, disco de origem `aprova-db`, 30 GB. Snapshot isoladamente não foi tratado como prova de recuperação.
- Backup lógico consistente com `pg_dump -Fc --snapshot`, feito mantendo snapshot exportado em transação somente leitura.
- Arquivo privado: `gs://aprova-33-db-backups-681658596417/pre-pmpe/pre-pmpe-20261110-193629-83368541.dump`.
- Tamanho: **6.103.904 bytes**; SHA-256: `ce6c94c218f93d171e6359f9d2a33968d68af36ce9d9480e53a5810183d9ed1a`.
- Bucket US-CENTRAL1, acesso público impedido, ACL uniforme, sem membros públicos. Sidecar de checksum e `verification.json` no mesmo prefixo privado.
- Restauração em PostgreSQL 16.15 local isolado: `pg_restore` código 0; **12 grupos de comparação coincidentes** com o mesmo snapshot do dump. Download de conferência do objeto remoto tem SHA-256 idêntico.
- Baseline preservado: 26 usuários, 29 matrículas físicas/efetivas, 129 progressos de aula, 2.907 respostas, 10 cursos, 600 aulas, 10.896 questões. Zero pedidos e concessões pagas. Zero FKs não validadas, índices inválidos ou órfãos nas relações verificadas.
- Túnel e servidor local de restauração encerrados. Arquivos privados fora do Git, com ACL local restrita. Nenhuma escrita de dados em produção.

Evidências sanitizadas locais em `C:/Users/FARMACIA/dev/aprova-production-source/production-readonly-audit-20261110.json`, `production-snapshot-20261110.json` e `production-backup-restore-verification-20261110.json` (`all_match=true`, `remote_download_sha256_match=true`). O dump nunca integra o source de build nem o repositório.

## Baseline e compatibilidade

| Serviço | Revisão estável, 100% |
|---|---|
| API | `aprova-api-legalfix4c95` |
| Web | `aprova-web-ptbrrel20261024183246` |

Digests estáveis: API `sha256:40e77e399d0ca36240ea5439d4e5723478bc4da5be8562bf5b8346495d9e8b9e`; web `sha256:542be3bb88bb1f2938ce76fc2d1919f9ed21b5590d5bef3388777c18a74f405e`. O commit API `4c95e9c6` é ancestral da integração. A composição pública foi comparada com a URL publicada; a origem exata do arquivo web antigo continua sem COMMIT_SHA, conforme relatório anterior.

O schema vivo ainda não tem a migração Harrison 31. Ela não é necessária para cadastrar preparatório comercial sem Harrison e não deve ser aplicada como liberação editorial. As rotas de figuras permanecem desligadas; nenhum item ou PNG protegido foi publicado.

O pipeline antigo `cloudbuild-release.yaml` promove `--to-latest` automaticamente e **não deve ser usado sem adaptação** nesta operação. A execução autorizada é: artefatos identificados, API sem tráfego/tag de canário, smoke de compatibilidade e comércio, frontend sem tráfego, testes autenticados, promoção coordenada por revisões explícitas e conferência pública final.

Rollback de tráfego preparado, não executado:

```powershell
gcloud run services update-traffic aprova-api --project=aprova-33 --region=us-central1 --to-revisions=aprova-api-legalfix4c95=100
gcloud run services update-traffic aprova-web --project=aprova-33 --region=us-central1 --to-revisions=aprova-web-ptbrrel20261024183246=100
```

Antes da primeira venda, o plano de rollback deve também validar continuidade do webhook e suspensão de novas aquisições durante eventual retorno. Não executar migrations `down`, apagar pedidos ou restaurar sobre o banco vivo como rollback rotineiro; o histórico novo precisa ser preservado.

## Verificações e limites

Go completo local e testes de seleção de ambiente/readiness: PASS; testes locais que exigem banco são ignorados sem banco descartável. O ciclo PostgreSQL descartável verifica que checkout sozinho não concede matrícula, pagamento confirmado concede acesso e repetição do webhook não duplica concessão, além de Exu e Harrison. **9 testes aprovados** no [Cloud Build de validação](https://console.cloud.google.com/cloud-build/builds;region=us-central1/4a02b3ae-2d0d-439a-bd0f-967da363395f?project=681658596417), incluindo rejeição de sandbox no guard público PMPE. Transporte de pagamento e preço nesse teste são exclusivamente sintéticos.

Frontend build/typecheck/lint, regressões e comparação visual foram aprovados no código preservado da PR #8. Build de imagens não representa publicação. **Checkout e pagamento reais continuam não verificados**, pois faltam credenciais, oferta, preço e conteúdo autorizado. Não há GO enquanto qualquer um desses itens estiver pendente.

URLs de produção: [homepage](https://oaprovado.com.br), [catálogo](https://oaprovado.com.br/preparatorios), [destino PMPE ainda ausente](https://oaprovado.com.br/preparatorios/pmpe-qom-clinica-geral-2026).

## Decisão vigente — liberação pelo admin (10/11/2026)

A instrução posterior do proprietário substitui os bloqueios editoriais de acesso descritos acima. Publicação do curso e matrícula manual no painel controlam acesso ao PMPE completo, incluindo Harrison, questões e imagens. Não há filtro de revisão clínica nem chave global adicional para figuras. Estados editoriais permanecem factuais; a publicação não os transforma em validação médica.

Migrações 31/32 e importação aditiva foram verificadas em clone restaurado. O banco contém 1.281 questões/6.405 alternativas em dez seções; 119 PNGs reais extraídos do PDF da 20ª edição atendem 118 questões. Manifesto privado registra origem, página, região e hash. Nenhum aluno será matriculado automaticamente. Históricos e matrículas existentes são preservados.

Checkout, preço e ativação Asaas ficam pendentes para oportunidade futura, conforme autorização. A página pública não deve apresentar compra sem oferta válida. Exu permanece fora das novas vendas, com acesso histórico preservado.

Validação local: suíte Go completa com PostgreSQL descartável PASS, incluindo publicação/despublicação, permissões, figuras e preservação de tentativas. Frontend: regressão, lint, typecheck e build PASS. Implantação e conferência pública serão registradas em documento específico após conclusão; este registro não declara deploy.
