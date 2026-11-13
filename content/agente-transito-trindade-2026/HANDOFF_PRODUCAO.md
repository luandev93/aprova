# Handoff para colocar no ar — Agente de Trânsito e home pública

Data: 13/11/2026. Destinatário: o agente/harness que executará a publicação (com as permissões GCP liberadas pelo proprietário). Quem escreveu **não** publicou nada e **não** tinha credencial GCP; tudo abaixo é leitura de repositório e ensaio em banco isolado.

## 0. Regras que não mudam

- Não publicar curso nem liberar módulo a alunos sem autorização expressa do proprietário. O curso nasce com `is_published = false`.
- Nunca Owner/Editor para service account da aplicação; nunca credencial no GitHub, no frontend ou em Dockerfile (`docs/infra-handoff.md`).
- O PostgreSQL de produção fica em VM sem IP público (`aprova-db`, projeto `aprova-33`, `us-central1-a`); acesso só por IAP.
- Confirmar o estado real antes de agir: `docs/infra-handoff.md` é de 01/09/2026 e lista Cloud Run e banco como pendentes, mas há notas posteriores de releases em produção em outros cursos. Não assumir nenhum dos dois; listar os recursos (somente leitura) primeiro.

## 1. Curso Agente de Trânsito (conteúdo)

Roteiro completo e consultas de verificação: `content/agente-transito-trindade-2026/DEPLOY.md`.

| Item | Valor |
| --- | --- |
| SHA do conteúdo testado | `d979d9a327ac65514b85610ec5cba522c4f8c50e` |
| SHA-256 do manifesto | `82f42fb1652ce428bf19e8e4a5fa62f28c0228626209300496633ca799162360` |
| Importador e migrations 000001–000028 | `content/auxiliar-administrativo-trindade-2026` @ `7d52026ec554431ae6a9b7525129ce04c5f96b6a` |
| Migration do curso | `apps/api/db/migrations/000029_agente_transito_module.up.sql` |

Ordem: conferir o hash do manifesto → confirmar que `000029` está livre e a versão em `schema_migrations` → aplicar a migration → `content-import -dry-run` → `content-import` → rodar as consultas de `DEPLOY.md` → **parar com o curso despublicado**.

Pontos a decidir ou verificar antes de publicar:

1. **Pesos 20/20/30/30.** Mudaram em relação ao que o GPT de QA validou (a distribuição do simulado completo sai 10/10/15/15 só assim). O proprietário precisa estar ciente.
2. **Testes de ponta a ponta em homologação, sem evidência até agora** (lista exata em `DEPLOY.md`): liberação pelo admin, acesso do aluno, carrossel, comentário, progresso, simulado completo de 50 questões.
3. **`TestMockExamAnswerAndSubmit` falha** na aplicação de referência `7d52026` (simulado tradicional não concluído expõe `correct_count`). Independe do conteúdo; avaliar antes de depender de simulados em produção.
4. Os quatro cadernos de `simulados/` não são importados; a pontuação do edital existe só em `ferramentas/corrigir_simulado.py`.
5. Migration sem `.down.sql`. Rollback = despublicar pelo admin.

O importador é compilado a partir de `apps/api/cmd/content-import` do commit `7d52026` (Go 1.25). Importar no banco privado exige IAP ou um job dentro da VPC; não há caminho público.

## 2. Home pública animada (landing)

- Branch `feat/public-home-motion` (ponta verificada em 13/11/2026: `a5bc80c`). Traz a animação de entrada da raposa e o destaque da demonstração interativa e da jornada de estudo. Não foi mesclada em `main`.
- **Verificado (build local, `apps/web`, `npm ci` e `next build`):** compila sem erro; a home responde 200; renderiza no desktop (1440 px) e no celular (390 px); com `prefers-reduced-motion: reduce` as animações caem de 9 para 0.
- **Não verificado:** login e qualquer fluxo que dependa da API ou do Firebase (o ambiente de teste não tinha chaves); desempenho; acessibilidade além do movimento reduzido; e se este é o conceito de "landing page animada" que o proprietário pediu. As capturas foram mostradas a ele, mas ele não registrou aprovação. Confirme antes de publicar.
- O frontend é um app Next.js (`apps/web`, com `Dockerfile`). O serviço Cloud Run do frontend e o pipeline de build podem ou não existir; verificar.

## 3. O que o proprietário precisa liberar

- Preferência: service account de deploy de menor privilégio (`aprova-deploy`, já no Terraform), com token de curta duração. Não usar chave de Owner.
- Papéis mínimos para o que está descrito: Cloud Run (deploy), Artifact Registry (escrita), IAP-secured Tunnel (para o banco), Secret Manager (leitura de `DATABASE_URL` só no job de importação).
- Autorização explícita, por escrito, para: aplicar a migration no banco de produção; importar o curso; (depois, e separadamente) publicar o curso e liberar o módulo; publicar a nova home.
