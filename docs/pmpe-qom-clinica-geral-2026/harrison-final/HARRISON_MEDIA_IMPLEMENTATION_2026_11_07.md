# Harrison's 20th — integração privada de imagens e autorização (07/11/2026)

**Escopo:** PR #7, branch `prep/pmpe-harrisons-20th-2026-11-07`. Sem deploy, sem promoção de conteúdo, sem alteração de progresso de alunos.

## Implementado em código

1. Catálogo imutável de **119 figuras e 118 IDs de questões** em `apps/api/internal/harrisonmedia/figures.json`. Inclui os painéis A/B de `VII-14`, sem mistura com a 22ª edição.
2. API autenticada (Firebase) montada em:
   - `GET /api/courses/{courseID}/questions/{questionID}/figures/` — índice das figuras da questão
   - `GET /api/courses/{courseID}/questions/{questionID}/figures/{figureID}` — PNG privado, servido por stream
3. Em **toda requisição**, o servidor exige usuário ativo, matrícula concedida por administrador em `user_modules`, módulo ativo, slug de curso `pmpe-qom-clinica-geral-2026`, curso publicado, vínculo real em `lesson_questions` e questão com `source_type=MATERIAL_REFERENCIA_ADAPTADO`, `HARRISON20E:`, `is_active=true`, `review_status=VALIDADA` e `editorial_status=APPROVED`. Outros cursos/usuários não recebem figuras.
4. Frontend exibe os PNGs vinculados dentro do carrossel de questões nas aulas e simulados usando `apiFetch` com token Firebase + URLs `blob:` temporárias, que são revogadas ao desmontar. Não há URL pública assinada, CDN ou arquivos de livro em `apps/web/public`.
5. `apps/api/cmd/harrison-media-upload`: valida o ZIP corrigido com **exatamente 119 PNGs** e arquivos auxiliares esperados; verifica assinatura PNG, dimensões e duplicidade. Dry-run é offline. Upload só pode ocorrer com `-apply -target staging` e variáveis de allowlist de bucket; conteúdo preexistente divergente não é sobrescrito. **Exige Uniform Bucket Level Access e Public Access Prevention ENFORCED** do GCS.
6. Importador existente aceita `-lesson-id` para gravar vínculos idempotentes, apenas para aula/curso/disciplinas reais e não publicados em staging. Mantém `PREPARED_QA` inativo; não altera tentativas.

## Etapas que exigem ambiente de homologação

- Comprovar permissão de redistribuição digital das imagens da obra, inclusive figuras de terceiros, antes de disponibilizá-las a terceiros.
- Usar bucket GCS **privado** que cumpra os dois controles exigidos. Não criar bucket público; nunca compartilhar URL de GCS diretamente.
- Executar no diretório `apps/api`, com o ZIP correto acessível localmente:

```bash
go run ./cmd/harrison-media-upload -zip /caminho/harrison20_figuras_corrigidas_119.zip
# Só após verificar direitos e configurar bucket e IAM de homologação:
export HARRISON_MEDIA_TARGET=staging
export HARRISON_STAGING_MEDIA_BUCKETS="nome-do-bucket-privado-staging"
export HARRISON_PRODUCTION_MEDIA_BUCKETS="nome-do-bucket-producao"
go run ./cmd/harrison-media-upload -zip /caminho/harrison20_figuras_corrigidas_119.zip -apply -target staging -bucket "nome-do-bucket-privado-staging"
```

- Requer-se autenticação ADC com IAM **storage.objects.create/get** no bucket privado; a identidade Cloud Run precisa apenas de **storage.objects.get**.
- Configurar `HARRISON_MEDIA_BUCKET` na API da homologação. Somente na homologação, após testes de autorização, habilitar `HARRISON_MEDIA_ENABLED=true`; o default é **desativado**. Não habilitar em produção.
- Criar/confirmar curso e módulos PMPE em staging, disciplina e aulas com IDs reais. Importar as questões com `-lesson-id`, mantendo-as inativas; aprovação individual e publicação **não** estão incluídas neste passo.
- Testar os endpoints com usuário PMPE autorizado, outro sem matrícula, usuário desativado, curso não publicado, questão PREPARED_QA, figura de outra questão e token ausente. Realizar navegação por aula e simulado e validar todas as 119 imagens em navegador.
- Não marcar nenhum gate de publicação como concluído sem evidência do staging. A revisão de fidelidade clínica dos 1.281 IDs e comparação com banco real continuam processos independentes.

## Limites atuais

**Não há binários PNG no GitHub nem no backend publicado.** O ZIP original e o corrigido foram entregues na conversa, mas não carregados automaticamente para o GCS; a CLI requer credenciais e bucket privado configurado. A branch foi preparada para funcionar após homologação; não constitui implantação concluída. O release-profile permanece com todas as aprovações falsas, e a produção segue intocada.


### Verificação dos arquivos locais — 07/11/2026

Nesta sessão, o ZIP corrigido foi inspecionado: **119/119 PNGs válidos**, **119/119 SHA-256 do manifesto conferidos**, **119 vínculos para 118 questões**, sem arquivos faltantes ou órfãos. O carregador foi reforçado para comparar os hashes e o mapa `figuras_por_questao.json` antes de qualquer conexão ou gravação no GCS. O teste sintético rejeita PNG com checksum alterado. **Nenhum upload real foi executado nesta sessão**: credenciais ADC do GCP e bucket de homologação não estão disponíveis. Os controles de direitos de uso e publicação não mudam.


### Pinagem SHA-256 dos 119 PNGs do ZIP corrigido

O importador em `apps/api/cmd/harrison-media-upload` agora valida o SHA-256 da coleção inteira de 119 arquivos contra a assinatura confiável `484731eb08037bd9d7f4a74494703c148386cf85fe71e5faefbdb5e5bc5361f1`, calculada a partir do pacote corrigido recebido. A comparação inclui os IDs ordenados e hashes de cada PNG. Impede substituir imagens e manifestos conjuntamente sem validação explícita. O usuário não perde progresso; arquivo visual nenhum foi publicado. A integridade do ZIP não implica direitos autorais liberados.


### Correção factual de SHA-256 do pacote validado (07/11/2026)

Conferência independente dos PNGs do ZIP `harrison20_figuras_corrigidas_119.zip`, com 119 arquivos, 118 chaves de questão e ausência de divergências entre os 119 hashes do manifesto e os bytes, identificou que a antiga raiz `f7d24626205c33a2ace13f8e498b4e977edc149fb4e80a682f8032dfc13240cf` estava **incorreta**. A raiz canônica válida é **`484731eb08037bd9d7f4a74494703c148386cf85fe71e5faefbdb5e5bc5361f1`** (linhas `ID:SHA256\\n` em ordenação lexical). SHA-256 do próprio ZIP: `de75fd2ccac3b1f552a54824d9fae34f66f3fd4602fe6e2b196677e6ca875350`. O importador foi atualizado: manter a assinatura antiga teria impedido qualquer upload de pacote correto. Não houve upload ou deploy.
