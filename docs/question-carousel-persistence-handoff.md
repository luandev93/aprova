# Correção da persistência visual das respostas

Atualizado: 30/09/2026. Branch: `fix/question-carousel-persistence`.
Base de revisão: `audit/aaa-product-ux`, commit
`422c6538ac6d3ded595ee8938a8a350a9d6f5861`.
A retificação de Auxiliar Administrativo foi pausada, sem mudanças nesta entrega.

## Problema e causa

Após clicar **Responder** e receber a correção, fechar/reabrir a aula,
trocar de disciplina ou alternar o filtro remontava o carrossel com respostas
antigas. Cursos e Matérias enviavam o POST, mas não atualizavam `question.answer`
no estado do curso/matéria. O estado interno do carrossel era descartado no
remount. Além disso, o componente genérico ignorava `StudyQuestion.answer`.

O código da API existente insere a tentativa em `user_question_attempts` antes
de retornar sucesso; os GETs de curso e matéria retornam a tentativa mais recente
do usuário. Não houve leitura nem escrita no banco de produção nesta sessão.

## Comportamento corrigido

- `LessonQuestionCarousel` compartilha o envio e a manutenção da rodada entre
  Cursos e Matérias. Atualiza o dono da aula apenas depois da confirmação da API.
- A lista da rodada é estável: a correção não desaparece ao marcar a questão
  como respondida. Na próxima abertura, o filtro considera os dados atualizados.
- O carrossel restaura alternativa, bloqueio e explicação usando `question.answer`.
  Também recebe confirmação tardia se a aula foi fechada e reaberta durante o envio.
- A navegação interna e a conclusão ficam indisponíveis durante o envio.
- Falha mantém a seleção e permite nova tentativa; não inventa progresso.
- Simulados tradicionais continuam sem revelar gabarito antes da entrega.

Selecionar uma alternativa sem clicar **Responder** continua sendo uma seleção
não confirmada. A correção não introduz autosave de rascunhos.

## Preservação dos dados

O diff altera apenas frontend, testes e documentação. Não modifica API, SQL,
migrations, conteúdo ou os endpoints de progresso. Não reenvia tentativas
existentes ao restaurar a tela. Não usa armazenamento persistente no navegador.
O reset existente continua condicionado à ação e confirmação do aluno; os testes
provam que navegar/restaurar não chama DELETE e que o reset afeta só a aula escolhida.
Nenhuma migration, importação, publicação ou alteração de tráfego foi executada.

## Verificação executada

- O cenário de fechar/reabrir falha no código original: defeito reproduzido.
- `npm test --prefix tests/carousel`: **10 cenários passaram**, usando páginas
  reais, React DOM/JSDOM e API simulada.
- `npx next typegen` e `npx tsc --noEmit`: passaram.
- ESLint dos quatro arquivos alterados e do teste: passou.
- `npx next build --webpack`: passou, incluindo TypeScript e geração das rotas.
- `npm run lint` completo: dois erros preexistentes (`admin/access` e `login`)
  e um aviso preexistente de imagem em `perfil`; nenhum desses arquivos foi alterado.
- Auditoria estática premium global: 14 achados em formulários/selects/textarea
  de outros arquivos, nenhum nos arquivos de UI alterados.
- `npm run build`/Turbopack esbarrou em acesso às fontes e, depois, restrição de
  abertura de portas do ambiente. Webpack validou o build sem mudar a configuração.
- O download do Chromium falhou; não foi feito teste em navegador real nem smoke
  test de produção. A validação interativa desta sessão foi em JSDOM.

## Release pendente de confirmação explícita

1. Identificar a revisão e o SHA do frontend que realmente recebe tráfego no
   Cloud Run e guardar o split de tráfego integral para rollback.
2. Aplicar somente o commit desta correção sobre a base efetivamente implantada,
   resolvendo e revisando eventuais conflitos. A base da branch contém outras
   mudanças; não publicar tudo automaticamente nem executar suas migrations.
3. Executar os testes, typecheck e build no checkout de release. Conferir as
   configurações Firebase/API reais do frontend atual, sem usar valores de exemplo.
4. Construir apenas a imagem web. Não usar `cloudbuild-release.yaml` integral:
   ele implanta API e web e muda tráfego automaticamente.
5. Com autorização, criar uma revisão web com `--no-traffic`, preservar configuração
   do serviço e testar pelo canário. A API e o banco permanecem nas revisões atuais.
6. Com conta de teste, confirmar resposta correta/incorreta, fechar/reabrir aula,
   trocar disciplina, alternar filtro e recarregar em Cursos e Matérias. Conferir
   progresso e aula concluída já existentes. Não resetar nenhum aluno real.
7. Se o canário passar, promover o tráfego conforme a autorização. Em falha,
   restaurar exatamente o split anterior do frontend; não executar rollback do banco.

Status: correção preparada e testada, sem publicação em produção.

## Continuidade do release — 30/09/2026

O usuário autorizou aplicar a correção e está executando os comandos no Cloud Shell.
Tráfego informado: `aprova-web-00095-rrp` com 100%; `00096-yaq` tem apenas a tag
`aaa-web-07ca69f`, sem tráfego percentual. Imagem ativa:
`us-central1-docker.pkg.dev/aprova-33/aprova/web@sha256:b2326f16d98fc8a2908694e1b9cda80604b8ad315964f56455df655a0f6268b1`.

A tag identificou o build global `b672f2a0-96f5-4fc9-828c-b7dec323bcdc`, SUCCESS.
O usuário baixou a fonte arquivada do build e a comparou com todos os arquivos
versionados de `apps/web` do commit `422c653`: todos coincidiram, exceto `.gitignore`,
ausente no upload. Portanto, a base do frontend foi confirmada por comparação de fonte.
O checkout do usuário tem arquivos não versionados (`apps/api/api` e
`scripts/__pycache__/`); não apagar nem alterar esse checkout durante o release.

`scripts/prepare-carousel-web-build.py` gera uma configuração JSON a partir do
build original salvo em `/tmp/aprova-carousel-original-build.json`. Preserva os
valores reais de Firebase/API e sua validação, executa os testes/typecheck/lint
dos arquivos alterados, constrói e envia somente a imagem web com tag BUILD_ID.
Não altera a tag `latest`, não implanta API/web e não muda tráfego. A configuração
gerada é gravada com permissão 0600 e não deve ser compartilhada.

Próxima etapa: executar o build isolado no Cloud Shell, conferir SUCCESS e o digest,
implantar canário web sem tráfego e validar antes da promoção. A API e o banco não
foram alterados; o canário e a publicação continuam não executados nesta sessão.
