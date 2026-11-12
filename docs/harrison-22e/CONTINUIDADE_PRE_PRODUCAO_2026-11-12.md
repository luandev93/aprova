# Harrison 22E — continuidade para produção

12/11/2026. Este registro complementa o checkpoint de infraestrutura de 11/11. Escopo desta rodada: homologação e preparação de produção.

## Evidências

- Código da homologação: `ea705ae7892dd6ba5c44d2a94c7e9784c7c77f83`. GitHub Actions [43114588330](https://github.com/luandev93/aprova/actions/runs/43114588330): success.
- [Frontend /login](https://aprova-h22-homolog-web-ps6u3ou3qq-uc.a.run.app/login): HTTP 200 observado em 12/11.
- [API administrativa](https://aprova-h22-homolog-api-ps6u3ou3qq-uc.a.run.app/api/admin/harrison-22e): HTTP 401 sem token observado em 12/11. A consulta de /health expirou nesta rodada. A execução local anterior registrou HTTP 200 em /health.
- Segundo a saída da execução local de 11/11, os testes HTTP autenticados de Firebase, autorização, leituras e índice passaram. O relatório de mídia retornou PASS com 1.926/1.926 PNGs verificados por SHA-256, cobrindo as 20 partes. A saída também informou que publicação e concessões de acesso permaneceram iguais e que quatro relatórios foram salvos.
- Os relatórios originais e o resultado do navegador autenticado ainda precisam ser recuperados do executor local. O resumo acima identifica a origem de cada evidência.

## Próximos passos

1. Recuperar os quatro relatórios do checkout que executou a homologação. Conferir os totais e publicar somente evidências sanitizadas. Se o teste autenticado no navegador não tiver evidência, executar o percurso de login, catálogo, leitura, navegação e figura privada com contas sintéticas do Firebase de teste. Registrar negação para usuário sem acesso. Reutilizar os resultados HTTP existentes.
2. Revisão editorial: o proprietário confirmou em 12/11/2026 que já passou. Não repetir a revisão como requisito desta continuidade. Localizar a evidência anterior para vinculação documental, sem inventar resultados nem alterar flags do banco por inferência. A análise de direitos de uso foi retirada do escopo desta etapa por instrução do proprietário; isso não constitui comprovação de licença.
3. Preparar a promoção em revisão separada. Identificar a base real de produção e revisar o diff. Confirmar migrações aplicáveis, plano de carga verificada para o destino, armazenamento privado, perfis autorizados, revisão de rollback e testes pós-implantação. Usar as evidências da homologação para orientar as checagens de produção.
4. Publicação autorizada explicitamente pelo proprietário em 12/11/2026 ("vamos publicar"). Executar a promoção após as verificações técnicas; não pedir novamente essa autorização. A liberação individual permanece pelo painel administrativo, sem conceder acesso em massa.

Nenhum relatório deve incluir credenciais ou conteúdo integral do material.


## Retomada técnica — 12/11/2026

Verificações HTTP executadas diretamente nesta retomada:
- Frontend /login: HTTP 200.
- API /health: HTTP 200, {"status":"ok"}.
- API /api/admin/harrison-22e sem token: HTTP 401, missing bearer token.
- API /api/student/harrison-22e sem token: HTTP 401, missing bearer token.

Esses checks comprovam disponibilidade e rejeição sem token, não substituem
E2E autenticado, testes de autorização por perfil nem conferência das imagens.

No HEAD dc8a530, apps/web/src/components/app-shell.tsx ainda não inclui
Harrison 22E na lista nav do menu lateral. Conferir e concluir esse requisito,
bem como concessão/revogação pelo painel administrativo sem dependência de
pagamento, antes de declarar a experiência final pronta.

Acesso desta sessão: GitHub conectado e HTTP de homologação funcionando.
Nenhum gcloud ou configuração local GCP foi encontrado. Não há credencial de
teste Firebase disponibilizada ao executor. Portanto implantação e E2E
autenticado não foram executados nesta retomada. Nenhuma alteração em produção.

## Interface e liberação individual — instrução confirmada

Commit de interface: cd72e05d590219af758817798274ef97bbc29932.
Harrison 22E foi movido do cartão administrativo para o final do menu lateral
retrátil. Administrador abre /admin/harrison-22e; aluno abre /harrison-22e.
Removidos textos de revisão/homologação das telas tocadas.

O proprietário exige Harrison 22E na lista de checkboxes de /admin/access,
igual aos demais cargos, para conceder/revogar por aluno, sem pagamento.
Inspeção confirmou: access.go lista apenas modules.is_active=true; salva em
user_modules. harrison22e_student.go exige módulo ativo, curso publicado e
user_modules, inclusive para imagens. Não acrescentar bypass nem acesso em massa.
Na promoção, verificar existência e conteúdo no banco de destino e ativar
somente o módulo harrison-22e e publicar somente harrison-22e-medicina.
Não aplicar um deploy completo de branch antiga sobre produção: comparar a
base real para preservar Gramática Essencial, Como usar e demais recursos que
aparecem na captura de produção e não constam no AppShell desta branch.

A presente sessão não executou deploy nem ativação em banco de produção.
Acesso autenticado GCP continua ausente. CI de interface: run 43277840180.
