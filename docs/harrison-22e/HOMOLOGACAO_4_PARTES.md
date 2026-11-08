# Harrison 22E — execução reproduzível somente em homologação

**Segurança:** nenhuma etapa deste roteiro autoriza implantação ou migration de produção. As migrations 000029–000031 só podem ser aplicadas no banco descartável de CI ou em homologação isolada autorizada. Verifique host, base e ambiente antes de quaisquer comandos `--apply`.

## Insumos necessários

Quatro arquivos particulares recebidos do usuário, preservados sem renomear:

```text
Harrison_22E_PTBR_parte1_de_4.zip
Harrison_22E_PTBR_parte2_de_4.zip
Harrison_22E_PTBR_parte3_de_4.zip
Harrison_22E_PTBR_parte4_de_4.zip
```

São **20 partes, 505 capítulos indexados e 1.926 PNGs**. A origem de capítulos e mídias não está distribuída neste repositório por proteção editorial e direitos autorais.

## Fase 1 — auditoria local sem banco (executável imediatamente)

```bash
ROOT=/caminho/privado/com/os/quatro-zips
python3 scripts/harrison22e_bundle_audit.py --root "$ROOT" --out /tmp/harrison22e-bundle.json

python3 scripts/harrison22e_import_bundle_staging.py --root "$ROOT"

python3 scripts/harrison22e_caption_audit.py \
  --root "$ROOT" --out /tmp/harrison22e-caption-triage.csv
```

Todos os comandos acima são **read-only**, não consultam banco, não publicam conteúdo e não geram questões. Os relatórios não devem sobrescrever versões prévias.

## Fase 2 — staging institucional, após confirmação do destino

1. Provisionar banco PostgreSQL **vazio e exclusivo de homologação**, aplicar migrations da API até `000031`. Não usar dados, credenciais ou branches de produção.
2. Confirmar `modules.slug=harrison-22e` com `is_active=false`; `courses.slug=harrison-22e-medicina` com `is_published=false`; nenhuma linha em `user_modules` para esse módulo.
3. Definir `DATABASE_URL` do staging, `APROVA_IMPORT_TARGET=staging`, `APROVA_STAGING_DATABASE_HOSTS`, `APROVA_STAGING_DATABASE_NAMES` e `APROVA_PRODUCTION_DATABASE_HOSTS` com denylist explícita. Nunca armazenar credenciais no Git.
4. Capturar contagens/identificadores de `users`, `user_modules`, `courses` preexistentes, `questions`, `user_lesson_progress` e `user_question_attempts`.
5. Executar a importação **atômica das quatro remessas**, após conferência dos hashes e de todos os caminhos de mídia. Se uma escrita falhar, a transação inteira é desfeita; nenhum pacote parcial fica gravado:

```bash
ROOT=/caminho/privado/com/os/quatro-zips

python3 scripts/harrison22e_import_bundle_staging.py \
  --root "$ROOT" --apply --target staging
```

6. Repetir a mesma execução: resultado esperado é `unchanged_parts`, sem gravação nova. Simular conteúdo divergente apenas com arquivo de **teste**, confirmar rejeição transacional.
7. Comparar contagens anteriores e posteriores. Esperado: 20 disciplinas/partes, 20 leituras integrais e 505 registros de sumário **não segmentados** exclusivos do Harrison, zero questões artificiais, zero alteração de respostas, usuários e progresso dos demais cursos.
8. **Não** conceder acesso de estudante nem ativar o módulo/curso; são operações distintas que dependem de autorização expressa.

O script valida o manifesto SHA-256 em `content/harrison-22e/manifests/packages-01-04-ledger.json` **antes** de conectar ao banco. O teste integrado usa outro PostgreSQL descartável com material **inteiramente sintético** e verifica reversão da transação, repetição idempotente e permanência de curso não publicado. Os 505 capítulos ainda são **índice bibliográfico**, não 505 aulas concluídas.

## Fase 3 — validação do leitor do estudante

Os endpoints `/api/student/harrison-22e/*` só respondem para usuários com acesso explícito ao módulo ativo e curso publicado. A aplicação mantém o Harrison **inativo/não publicado**; a verificação positiva de acesso deve ocorrer **exclusivamente** no PostgreSQL descartável ou em staging sintético com autorização operacional apropriada.

Cobertura de testes sintéticos no CI:
- Catálogo `/api/student/harrison-22e/catalog` condicionado à matrícula.
- Leitura paginada `/api/student/harrison-22e/lessons/{lessonID}?page=N`; pesquisa `?find=termo`.
- Figuras `/api/student/harrison-22e/assets/{part}/{file}` exigem liberação.
- `GET/PUT /api/student/harrison-22e/positions/{lessonID}` mantém a última página no PostgreSQL, sem alterar respostas e conclusões de outros cursos.
- A interface `/harrison-22e` reutiliza o AppShell e o leitor privado com figuras/tabelas; os links em Cursos e Módulos só a expõem após o catálogo publicar um Harrison acessível.
- Com publicação desligada, usuário comum deve receber 404; a tela administrativa `/admin/harrison-22e` permanece a única via de revisão do conteúdo em staging.

O teste automatizado **não** substitui homologação com os quatro ZIPs reais, navegador e usuário médico sintético; registrar isso como pendente.

### Aceite específico de progresso e legendas

- Na sessão sintética autorizada, consultar `GET /api/student/harrison-22e/catalog` e conferir `completed=false` para a leitura ainda não concluída.
- Em staging autorizado, executar `PUT /api/student/harrison-22e/lessons/{lessonID}/complete`, atualizar o catálogo e confirmar `completed=true`; repetir o PUT e confirmar que permanece um único registro.
- Executar `DELETE` da mesma rota e verificar retorno a `completed=false`, sem afetar respostas ou progresso dos demais cursos.
- Testar `GET/PUT /api/student/harrison-22e/positions/{lessonID}` e confirmar a retomada da última página, separada da conclusão.
- Conferir `GET /api/student/harrison-22e/assets/{parte}/{figura}` com usuário autorizado e negado a usuário comum; imagem privada deve retornar `Cache-Control: private, no-store` e `X-Content-Type-Options: nosniff`.
- Na prévia real, observar as legendas que acompanham diretamente as figuras e as legendas recuperadas pelo identificador único. A análise de origem apontou 1.794 vínculos seguros candidatos; manter 132 casos em revisão editorial (ver `RELATORIO_VINCULO_FIGURAS_LEGENDAS.md`).
- Todos esses testes de interface devem ocorrer **sem** publicações no ambiente de produção, usando somente infraestrutura isolada, contas sintéticas e autorização operacional para alterações no staging.

## Fase 4 — mídias e interface privada

Montar os quatro ZIPs **read-only** na API de homologação, em um diretório privado, e definir:

```text
APROVA_HARRISON22E_ZIP_DIR=/montagem/privada/arquivos
```

O backend relaciona de maneira explícita cada parte ao pacote certo. A variável legada `APROVA_HARRISON22E_ZIP_PATH` é fallback **apenas** para a primeira remessa. Não copiar as figuras para `apps/web/public`.

Abrir `/admin/harrison-22e` com usuário administrador **na homologação**. Testar: 20 partes, busca, paginação, imagens, legendas, tabelas, responsividade, navegação; acesso negado a não administradores e estudante sem módulo. A barra da prévia é **posição local de leitura**, não é progresso persistido do aluno.

## Critérios antes de uma disponibilização

- A separação em 505 aulas/capítulos necessita limites textuais verificados; os 505 títulos em sumário **não** são 505 aulas já prontas. A importação conservadora preserva uma leitura integral por parte.
- Há 108 figuras sem correspondência no **padrão estrito** de legenda em negrito; não assumir que estejam sem legenda, revisar manualmente.
- Revisão médica, editorial, das figuras e das permissões de direitos autorais. A McGraw Hill exige consentimento para reprodução/distribuição de conteúdo protegido: https://www.mheducation.com/about-us/policy-center/permissions.html
- Nenhuma liberação de alunos, deploy, migration em produção ou disponibilização de conteúdo antes da autorização escrita.

## Evidências

Verificar o workflow desta branch em `https://github.com/luandev93/aprova/actions` e o inventário consolidado `docs/harrison-22e/INVENTARIO_COMPLETO_4_PARTES.md`.
