# Handoff — PMPE QOM · Clínica Geral

## Harrison's 20th — API e visualização de imagens protegidas (07/11/2026)

Arquitetura implementada: catálogo `apps/api/internal/harrisonmedia/figures.json` (119 figuras, 118 source IDs); `apps/api/internal/httpserver/harrison_figures.go` (dois endpoints GET com Firebase e `user_modules`, restrição de slug PMPE, curso ativo/publicado, `APPROVED` + `VALIDADA` + `is_active`); UI `apps/web/src/components/harrison-question-figures.tsx` (token Firebase, blob URL, limpeza da memória) em aulas e simulados; `apps/api/cmd/harrison-media-upload` valida ZIP e faz upload exclusivo para bucket privado de staging. `harrison-import -lesson-id` vincula questões ao registro de aula existente em staging de forma idempotente. Perfil mantém `course_access_verified=false` e todos os gates de publicação falsos. Nenhum upload/deploy foi feito. Documentação e comandos em [HARRISON_MEDIA_IMPLEMENTATION_2026_11_07.md](harrison-final/HARRISON_MEDIA_IMPLEMENTATION_2026_11_07.md). Antes de liberar: confirmar direitos, carregar ZIP em storage privado, preparar aula/curso/identidades de staging, executar E2E com dois perfis, revisão integral da fonte e autorização expressa.


## Figuras do Harrison 20e — ZIP recebido e saneado (07/11/2026)

Pacote recebido nesta conversa: `solucao_figuras_harrison20.zip`. Pacote corrigido produzido: `harrison20_figuras_corrigidas_119.zip`, com 119 imagens, 118 IDs, 10 correções (I-77, III-81, III-84, III-221, IV-33, IV-37, IV-42, IV-63A, IV-66, V-3A). O mapa de 119 fontes no GitHub contém agora `user_supplied_zip_path`, mas mantém `asset_path:null`: **nenhum PNG foi incluído no GitHub nem publicado**. A próxima integração requer verificar direitos de distribuição, disponibilizar binários, adicionar vínculos persistidos na API e renderização no frontend, validar o acesso do aluno PMPE em staging. Produção não tocada. [Evidência](harrison-final/FIGURES_ZIP_REVIEW_2026_11_07.md).


## Ponto de retomada (07/11/2026) — Harrison's 20th, PR #7

Branch: `prep/pmpe-harrisons-20th-2026-11-07` → base `content/pmpe-harrison-section-i-complete`, PR **draft**. A preparação isolou o Harrison 20e (Self-Assessment), sem reutilizar a tradução da 22ª edição. O inventário ativo tem 1.281 IDs em 57 lotes. O mapa de 119 referências visuais agora existe em `content/pmpe-qom-clinica-geral-2026/harrisons-20th/figure-media-map.json`; o mapa não contém PNGs e não autoriza redistribuição de figuras protegidas. Todos os gates de publicação são falsos.

**Próximo trabalho material:** resolver fidelidade dos source_ids (apenas 60/1.281 no piloto), comparar com banco publicado por exportação somente leitura, registrar decisão do par I-134/VII-28, comprovar permissões/licenças e imagens, implementar UI de aula vinculada somente à matrícula PMPE, testar staging real. `HARRISONS_20TH_RELEASE_READINESS.md` documenta as verificações reprodutíveis. Não importar em produção, publicar, migrar dados reais nem mexer em progresso de aluno. A contagem original do curso permanece 344 em preparação e 0 aprovadas: o corpus Harrison não foi incorporado.



## NOVO PONTO DE RETOMADA — Harrison / questões em Markdown

Em 23/10/2026 o usuário iniciou uma nova fonte editorial: **Harrison's Principles of Internal Medicine – Self-Assessment and Board Review (20ª edição)**, enviando no chat a **Seção I – Manifestações Cardinais de Doença**, questões **I-1 a I-156** com respostas/comentários.

Ordem expressa do usuário para esta e para as próximas seções em `.md`:

1. confrontar cada questão com o edital PMPE/QOM;
2. **somar ao banco oficial apenas as que estiverem aderentes ao edital**;
3. tudo que não estiver no edital deve permanecer separado em uma aba/coleção chamada **BONUS**;
4. não tocar em produção; trabalhar apenas nesta branch/staging;
5. preservar rastreabilidade, deduplicação e revisão editorial;
6. o usuário informou que possui **mais seções** e quer repetir exatamente o mesmo fluxo.

### Estado antes do Harrison

Branch: `content/pmpe-qom-clinica-geral-2026`.
HEAD confirmado antes deste handoff: `ad493f431905132d33ea4f00bc939eaa457cac81` (`fix(pmpe): align official key verifier with canonical PMGO T01 ids`).

Contagem vigente antes de incorporar qualquer questão Harrison:
- Clínica Geral: **160/1000 em preparação**, 0 aprovadas;
- total: **344/2200 em preparação**, 0 aprovadas;
- faltam **96 novas** para alcançar o marco obrigatório de revisão acumulada em **440**.

### Triagem preliminar feita no chat de origem — NÃO contar ainda

A leitura inicial da Seção I encontrou **107 itens com alguma aderência potencial ao bloco CE**. Desses, **96 aparentam aderência direta suficiente** para, em princípio, preencher exatamente o intervalo 344→440; **11 foram considerados limítrofes** e devem ficar em quarentena editorial até conferência fina. Há ainda questões que pertencem a Gestão/Saúde Pública e questões fora do escopo clínico direto; elas não devem inflar CE.

**Atenção:** essa triagem de 96/11 é preliminar e ainda **não foi serializada nem commitada como banco**. O próximo chat deve revisar item a item contra `EDITAL_MATRIX.md`, checar duplicidade/semelhança com o staging já existente e só então alterar contagens.

### Inconsistências já detectadas na própria fonte Harrison

Não aprovar silenciosamente estes itens sem correção/adjudicação:
- **I-68**: o gabarito apresentado é incompatível com a própria justificativa textual;
- **I-91**: há contradição entre a alternativa/gabarito e a explicação sobre necessidade de cultura após RADT negativo;
- **I-124**: o texto usa “pseudohipernatremia”, mas o fenômeno descrito é pseudohiponatremia por interferência analítica/hiperlipidemia.

Esses itens devem ficar bloqueados/quarentenados até correção editorial, mesmo que o tema esteja no edital.

### Regras para as próximas seções Harrison

- Repetir o mesmo processo: `ADERENTE AO EDITAL` / `LIMÍTROFE-QUARENTENA` / `BONUS` / `OUTRA DISCIPLINA`.
- Não contar uma questão apenas porque é médica; ela precisa mapear para tópico(s) CE da `EDITAL_MATRIX.md`.
- Questões de prevenção, MBE, ética, cuidados gerais, intoxicações, neurologia, cardiovascular, respiratório, GI/hepático, renal, endócrino/metabólico, infeccioso etc. podem caber em CE quando mapeadas ao edital.
- Dermatologia, oftalmologia, otorrino, hematologia e outros blocos muito específicos devem ir para **BONUS** quando não houver vínculo explícito com o programa CE.
- Se uma questão estiver aderente a Gestão/Saúde Pública, classificar na disciplina correta e **não usar para fechar a meta de CE**.
- Antes de somar qualquer nova questão, verificar hash/semelhança contra o banco existente para evitar duplicação de itens já preparados de AOCP/IBFC/Consulplan/IADES ou de fontes anteriores.
- Ao atingir **440 questões totais em preparação**, parar a expansão e executar a **revisão acumulada obrigatória de todas as 440** antes de continuar.
- Manter separado `em preparação` de `aprovadas`; pesquisa, triagem ou adaptação não reduzem o saldo aprovado.
- Não importar/publicar no banco de produção durante esta fase.

### Arquivos que o próximo chat deve ler primeiro

1. `docs/pmpe-qom-clinica-geral-2026/HANDOFF.md`
2. `docs/pmpe-qom-clinica-geral-2026/EDITAL_MATRIX.md`
3. `docs/pmpe-qom-clinica-geral-2026/CURRICULUM_MAP.md`
4. `docs/pmpe-qom-clinica-geral-2026/medical-069/README.md`
5. `docs/pmpe-qom-clinica-geral-2026/medical-069/sources.json`
6. `docs/pmpe-qom-clinica-geral-2026/past-question-references.json`

O próximo chat deve retomar do Harrison, receber as novas seções `.md` do usuário e aplicar a mesma classificação. Se decidir usar as 96 preliminarmente aderentes da Seção I, primeiro reconfirmar cada uma e remover da contagem qualquer item duplicado, inconsistente ou pertencente a outra disciplina.

## Estado vigente — foco médico068

Checkpoint068 —22/10/2026. Ordem vigente: trabalhar somente em aulas/questões de especialidade médica. Entregues10 aulas focais escritas e caderno de21 questões médicas já existentes com comentários dirigidos e acompanhamento documental. Não são21 questões novas. CE permanece160/1000 em preparação (faltam840);0/1000 aprovadas. Total344/2200 em preparação;0/2200 aprovadas. Revisão acumulada obrigatória em440, a96 novas questões. CI06739764611866 success; CI068 pendente até sincronização.

Entrega e retomada: [medical-068/README.md](medical-068/README.md). As prioridades anteriores de Português estão suspensas pela nova ordem. Não retomar ExuLP neste ciclo. Registros abaixo são históricos.

## Atualização vigente — checkpoint067

Checkpoint067 — 22/10/2026: 200 questões de Português de Exu com primeira triagem de enunciado, gabarito marcado e comentário geral; 40 adaptações em quarentena (20 novas), com 200 justificativas de alternativas; 46 retenções semânticas e 114 aguardando revisão integral. Nenhuma revisão integral dos distratores originais ou revisão independente concluída. Quatro grupos sinalizados por proximidade pedagógica, sem declarar deduplicação semântica concluída. Staging permanece344 (LP0/HP9/GS156/SP19/CE160), todas bloqueadas;0/2200 aprovadas. Faltam96 até a revisão acumulada obrigatória em440. CI066:39762713295 success; CI067 pendente até sincronização.

Usar `reuse-exu/audit-067.json` e `reuse-exu/adaptations-067.json`. Verificar com `python3 scripts/pmpe_exu_reuse_067.py --check`. Os registros de066 abaixo são históricos e ficam substituídos por esta atualização quanto à contagem e ao próximo passo.

## Ponto de retomada histórico

Checkpoint066,21/10/2026. Branch `content/pmpe-qom-clinica-geral-2026`. Último checkpoint remoto antes desta entrega: `7d0a7ee58309b3ddbcad51f4ad8647e2047ea61a` (065), CI39667765101 concluído com sucesso. O SHA desta entrega deve ser obtido pelo Git/CI.

Reuso Exu expressamente autorizado pelo usuário: usar o próprio módulo do GitHub, não a prova pública. Fonte fixada no commit1138717a7c1b8cc7866a727c369eccff464de7a3, manifesto content/medico-plantonista-exu-pe-2026-v3.json. Não voltar a pedir login em produção: banco ativo não foi lido. Ver reuse-exu/README.md:200LP inventariadas,100 núcleos triados,20 rascunhos adaptados com100 análises,21 retidas e59 aguardando revisão de alternativas. Outras100 ainda sem triagem semântica. Sem revisão integral dos500 distratores originais nem revisão independente. Reuso existente, não novas inéditas; nenhum item adicionado ao staging ou à aprovação.

344 questões completas/comentadas,1.720 alternativas/análises; LP0/HP9/GS156/SP19/CE160. Todas BLOQUEADA;0/2.200 aprovadas,faltam2.200. Corpus586 referências,484 pareamentos históricos (270primários/214espelhados). Pesquisa/preparação não reduzem o saldo aprovado.

## Continuação histórica

Ciclo100 após244 concluído em344:062(12)+063(23)+064(25)+065(40). Relação individual/hash em cycle-002-report.json. Próximo checkpoint444, mas parar após96 em440 e revisar cumulativamente todos os440 porID/hash antes de escrever as4 restantes. Demais marcos880/1320/1760/2200. Nenhuma revisão acumulada realizada nesta entrega.

Prioridade da retomada: ler reuse-exu/README.md, audit-066.json e adaptations-066.json. Triar101–200, revisar alternativas das59 pré-triadas, adjudicar21 retenções e completar fontes específicas. LP continua sem programa oficial; não inventar tópicos oficiais PMPE. `python3 scripts/pmpe_exu_reuse.py --check` regenera e confere o inventário. O código é verificação técnica, não revisão de conteúdo.

Ler também SPEC,STATUS,INCREMENTAL_WORKFLOW e INCREMENTAL_BATCH_065. Das38 referências064 ainda em pesquisa,21 foram comentadas/staging e17retidas em research-holds-065.json. Outras19 novas primáriasIBFC2023:8Medicina de Família56 e11Medicina do Trabalho59, com gabaritos definitivos pós-recursos. Bloco comumSUS repetido excluído. Não importar programa integral dos cargos; itens complementares explicitamente separados.

M66Q53 tem comentário crítico fora do staging: art84CEM não contém a ressalva de correlação clínico-patológica usada em outros atos sobreDO; possível concorrênciaD/E. Não inventar exceção para forçar o gabarito. M66Q39 retida por suporte histórico integral/percentual não obtido. M55Q54 confunde leucócitos e neutrófilos/unidade;M55Q51 generaliza cardioversão sincronizada, inadequada àTVpolimórfica; M55Q47 ignora avaliação de sangramento após fratura. Demais motivos porID/hash.

Comentários de primeira autoria, sem revisão independente. Fontes/doses AHA2025 confrontadas, sem current_medical_answer validada. M56Q58: PCDT2025 exclui Babinski isolado do alerta piramidal; não criar exclusão absoluta deParkinson. M66Q52 usa elenco histórico635/2023, alterado depois; norma atual integral pendente. M55Q48/53 e fontes indexadas têm limites de suporte explícitos. Página APSdemência retornou conteúdo estranho, descartada como evidência; substituída por recomendaçãoOMS/mhGAP. Direitos comerciais não liberados.

## Restrições e pendências preservadas

Meta LP500/HP100/GS500/SP100/CE1000. A distribuição anteriores/inéditas ficou pendente após a mudança para2.200. Não escrever inéditas antes da aprovação documental do marco1. Matriz de62 tópicos NOT_FROZEN, Português BLOCKED_PENDING_OFFICIAL_CONFIRMATION, retificações INCOMPLETE, zero âncoras verificadas. Não confundir a revisão editorial periódica com o marco1 ou com revisão médica independente.

SES-PE:061 obteve SRC019 em PDF pós-recursos espelhado,40 símbolos iguais à transcrição; continua sem primária/direitos liberados. IAUPE2018:9 estruturadas, Q36 anulada eQ38 retida por figura. IBFC clínica: ambiguidades Q33/34/54 e evidência específica Q44/45 ainda exigem adjudicação; ver acompanhamento058. HUGV/IADES: não transferir gabarito entre instituições/cargos de mesmo código.

AOCP Administração Hospitalar nacional2014/2015 JC47368: gabarito explicitamente preliminar, não registrado como definitivo. IBFC152 catálogo2020/capa2019: gabarito de status final não comprovado. SES-SC2026: tabelas sem identidade de cargo/tipo/versão não permitem conciliação. PCI com CAPTCHA não foi contornado.063 obteve189/207 no índice público do próprioIBFC.

Sem importação no banco ou publicação. Schema v3; conservar fontes/hashes/sidecars. Reuso comercial requer análise própria, não decorre de fonte pública. Não executar substituições destrutivas. Testes não aprovam conteúdo.

## Validação e envio

Executar pmpe_checkpoint.py, pmpe_corpus_test.py (55 testes), os nove builders e pmpe_review_cycle_test.py (8 testes). Executar também pmpe_exu_reuse.py --check. Regenerar coverage/progress quando os registros mudarem. CI executa importador Go em dry-run nos nove manifestos, sem banco; Go não está disponível localmente.

Checkout local é parcial: criar árvore GitHub com base na árvore remota, verificar nenhuma exclusão e somente paths planejados, conferir hashes dos arquivos locais, atualizar ref com expected_sha. Nunca substituir toda a árvore remota pela pasta local. Não incluir __pycache__. A execução continua apenas na sessão ativa.


### Validação ZIP Harrison 20e — 07/11/2026

Arquivo local `harrison20_figuras_corrigidas_119.zip` conferido: 119 imagens válidas, 119 checksums SHA-256 corretos, 118 questões e nenhum órfão. O carregador agora faz verificação cruzada com `validacao_figuras.json` e `figuras_por_questao.json` e rejeita pacote adulterado. Operação continua somente preparação em staging; upload GCS e E2E reais permanecem pendentes.


### Ensaio integral de importação (banco descartável)

Criado teste de CI que importa os 57 lotes e as 1.281 questões na base PostgreSQL descartável e não publicada, verifica 6.405 alternativas, vínculos de aula, zero tentativas e idempotência integral. Não confundir com homologação GCP: este é um ensaio automatizado e não altera alunos ou produção. O resultado do teste deve ser confirmado após a execução do CI.


### Resultado comprovado — ensaio integral 1.281/1.281

No commit `e44f6da9b835aa7f8a9a6a42da8e98386022abfc`, o workflow de homologação **descartável** [42424110461](https://github.com/luandev93/aprova/actions/runs/42424110461) concluiu **SUCCESS**: 57 lotes, 1.281 questões inativas PREPARED_QA, 6.405 alternativas, 1.281 vínculos com aula sintética, reimportação 1.281/1.281 sem duplicar, tentativas de aluno 0 e recusa de conteúdo alterado. Não houve importação real em GCP, upload de imagens ou promoção a produção.


## Preparação das 10 seções do Harrison 20e (07/11/2026)

Criado particionador determinístico dos 57 lotes em 10 arquivos staging `SECTION_I.json` … `SECTION_X.json`, conferindo os 1.281 IDs, as quantidades oficiais por seção e rejeitando duplicidades, itens não pendentes e totais divergentes. O CI também valida o particionamento e preserva lotes originais. São **arquivos para homologação**, não uma importação real; nenhuma publicação, imagem ou progresso do aluno foi alterado.

Comando de preparação somente offline: `python3 scripts/harrison_sectionize.py --output-dir /tmp/harrison-section-batches`. Não executar importação real sem autenticação e allowlist de homologação.


### Ensaio das dez seções no PostgreSQL descartável

O workflow foi preparado para testar **10 disciplinas e 10 aulas**, uma por seção I–X, com 1.281 questões, 6.405 alternativas, zero tentativas, recusa de conteúdo divergente e reimportação idempotente. Este passo não cria curso na homologação real e não publica nada. Registrar resultado somente depois da execução do CI.


### Resultado PASS — dez seções no banco descartável

O workflow [42426135420](https://github.com/luandev93/aprova/actions/runs/42426135420) concluiu com **SUCCESS** no commit `08c3859a08b0d71325f22abf01c03632b11ca456`. O CI particionou 57 lotes em 10 seções validadas e criou **10 disciplinas + 10 aulas** em PostgreSQL de teste, com 1.281 questões, 6.405 alternativas, nenhuma questão aprovada/publicada, nenhuma tentativa de aluno e 1.281 reimportações idempotentes; alteração divergente foi recusada. Nenhum dado foi enviado à homologação real, Cloud Storage ou produção. [Relatório](harrison-final/HARRISON_TEN_SECTION_CI_2026_11_07.md).


### Pinagem SHA-256 dos 119 PNGs do ZIP corrigido

O importador em `apps/api/cmd/harrison-media-upload` agora valida o SHA-256 da coleção inteira de 119 arquivos contra a assinatura confiável `484731eb08037bd9d7f4a74494703c148386cf85fe71e5faefbdb5e5bc5361f1`, calculada a partir do pacote corrigido recebido. A comparação inclui os IDs ordenados e hashes de cada PNG. Impede substituir imagens e manifestos conjuntamente sem validação explícita. O usuário não perde progresso; arquivo visual nenhum foi publicado. A integridade do ZIP não implica direitos autorais liberados.


### Correção factual de SHA-256 do pacote validado (07/11/2026)

Conferência independente dos PNGs do ZIP `harrison20_figuras_corrigidas_119.zip`, com 119 arquivos, 118 chaves de questão e ausência de divergências entre os 119 hashes do manifesto e os bytes, identificou que a antiga raiz `f7d24626205c33a2ace13f8e498b4e977edc149fb4e80a682f8032dfc13240cf` estava **incorreta**. A raiz canônica válida é **`484731eb08037bd9d7f4a74494703c148386cf85fe71e5faefbdb5e5bc5361f1`** (linhas `ID:SHA256\\n` em ordenação lexical). SHA-256 do próprio ZIP: `de75fd2ccac3b1f552a54824d9fae34f66f3fd4602fe6e2b196677e6ca875350`. O importador foi atualizado: manter a assinatura antiga teria impedido qualquer upload de pacote correto. Não houve upload ou deploy.
