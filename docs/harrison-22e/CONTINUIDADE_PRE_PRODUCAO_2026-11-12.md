# Harrison 22E — continuidade para produção

> Atualização de 14/11/2026: conforme informado pelo proprietário, o Harrison's
> 22E já está publicado e acessível. O histórico abaixo registra a implantação
> inicial; os ajustes de leitura desta data estão em
> [AJUSTES_FRONTEND_2026-11-14.md](AJUSTES_FRONTEND_2026-11-14.md), em branch
> isolada e sem deploy nesta rodada.

Atualização posterior: [implantação técnica autorizada em produção, módulo inativo](DEPLOY_TECNICO_2026-11-12.md). O histórico abaixo conserva o estado anterior; aprovação médico-editorial e direitos não foram presumidos.

Atualização das três figuras: [correção de apresentação e aceite 13/13](CORRECAO_FIGURAS_2026-11-12.md). Fonte paginada, revisão médica/editorial e direitos continuam pendentes.

12/11/2026. Este registro complementa o checkpoint de infraestrutura de 11/11. Escopo desta rodada: homologação e preparação de produção.

## Evidências

- Código da homologação: `ea705ae7892dd6ba5c44d2a94c7e9784c7c77f83`. GitHub Actions [43114588330](https://github.com/luandev93/aprova/actions/runs/43114588330): success.
- [Frontend /login](https://aprova-h22-homolog-web-ps6u3ou3qq-uc.a.run.app/login): HTTP 200 observado em 12/11.
- [API administrativa](https://aprova-h22-homolog-api-ps6u3ou3qq-uc.a.run.app/api/admin/harrison-22e): HTTP 401 sem token observado em 12/11. A consulta de /health expirou nesta rodada. A execução local anterior registrou HTTP 200 em /health.
- Segundo a saída da execução local de 11/11, os testes HTTP autenticados de Firebase, autorização, leituras e índice passaram. O relatório de mídia retornou PASS com 1.926/1.926 PNGs verificados por SHA-256, cobrindo as 20 partes. A saída também informou que publicação e concessões de acesso permaneceram iguais e que quatro relatórios foram salvos.
- Os relatórios originais e o resultado do navegador autenticado ainda precisam ser recuperados do executor local. O resumo acima identifica a origem de cada evidência.

## Próximos passos

1. Recuperar os quatro relatórios do checkout que executou a homologação. Conferir os totais e publicar somente evidências sanitizadas. Se o teste autenticado no navegador não tiver evidência, executar o percurso de login, catálogo, leitura, navegação e figura privada com contas sintéticas do Firebase de teste. Registrar negação para usuário sem acesso. Reutilizar os resultados HTTP existentes.
2. Revisar o conteúdo médico e editorial, os limites dos 505 capítulos e a fila de 133 figuras. Registrar a autorização de uso e reprodução antes de publicar o conteúdo.
3. Preparar a promoção em revisão separada. Identificar a base real de produção e revisar o diff. Confirmar migrações aplicáveis, plano de carga verificada para o destino, armazenamento privado, perfis autorizados, revisão de rollback e testes pós-implantação. Usar as evidências da homologação para orientar as checagens de produção.
4. Aguardar autorização explícita para promover e liberar. Esta rodada não fez implantação nem publicação em produção.

Nenhum relatório deve incluir credenciais ou conteúdo integral do material.

## Revisão posterior no PR #10

A solicitação de revisão editorial/técnica foi executada na mesma branch de
preparação. Parecer e evidências em
[REVISAO_EDITORIAL_TECNICA_2026-11-12.md](REVISAO_EDITORIAL_TECNICA_2026-11-12.md).
Não tratar a revisão estrutural do índice nem os hashes de mídia como aprovação
dos 505 corpos ou dos recortes: três contextos mistos foram confirmados na fonte.
