# Harrison 22E — implantação técnica em produção

> Atualização de 14/11/2026: conforme informado pelo proprietário, o Harrison's
> 22E já está publicado e acessível. O histórico abaixo registra a implantação
> inicial; os ajustes de leitura desta data estão em
> [AJUSTES_FRONTEND_2026-11-14.md](AJUSTES_FRONTEND_2026-11-14.md), em branch
> isolada e sem deploy nesta rodada.

Autorização do proprietário em 12/11/2026: “pode colocar em produção”.
A implementação técnica foi publicada com o Harrison **inativo,
não publicado, sem conteúdo carregado e sem concessões**. A pergunta sobre
ativação para liberação individual pelo administrador permanece pendente.
Isso não registra aprovação médica/editorial ou de direitos.

Fonte de produto: `da5b0de9ee5ffac8f161e57159e18acffdd57795`,
[PR #10](https://github.com/luandev93/aprova/pull/10).
Os commits posteriores de evidência não alteram o produto publicado.

## Preparação verificada

- HEAD remoto conferido; todos os checks do código publicado passaram.
- Configuração Firebase do build identificada no bundle do login atualmente
  servido, sem usar credenciais do Firebase de homologação.
- Backup completo privado: **6.789.767 bytes**, SHA-256
  `0bb3bb94b316b9437f2618c471e4d8aa6de8b4be0e0d7ed85ee0c4daba7b8708`.
  Retido no bucket existente de backups com public access prevention enforced,
  uniform bucket access e sem membros públicos no IAM. Nenhum dump foi
  versionado no GitHub. A localização privada está na evidência de backup.
- Backup restaurado integralmente em PostgreSQL descartável privado. Ensaio das
  migrações 33–35 aprovado, preservando fingerprints dos registros existentes.
- Migrações aplicadas em uma transação viva, com lock/statement timeout,
  trava de coordenação e comparação antes/depois. Schema passou de 32 limpo a
  35 limpo. Nenhum curso, concessão ou histórico existente foi alterado.

## Artefatos e publicação

Build imutável `8f20f2d1-64a7-4a35-a60e-6fdd80a7e70a`, baseado em
`cloudbuild-candidate.yaml`, com tags `h22-<SHA>`; não sobrescreve `latest` e
não promove tráfego automaticamente.

| Serviço | Revisão candidata | Digest |
|---|---|---|
| API | `aprova-api-h22-da5b0de9` | `sha256:5fbb2cf164bd5647a14fa016445a70218c4ad22ad8eca3375a28ba1eef948189` |
| Web | `aprova-web-h22-da5b0de9` | `sha256:7a42fd711c7f6bdde77a1109b2b1c92b43fe5faddb37241ca5e0381d4c1c8b54` |

Revisões criadas sem tráfego e com configuração anterior preservada; somente os
marcadores de release foram atualizados. A API conserva todas as origens CORS
anteriores e inclui a URL web tagueada para smoke. Não foi configurado mount de
mídia nem feita carga de capítulos, pois o módulo permanece inativo.

Smoke das candidatas: saúde, login real no Firebase de produção com conta
sintética sem acesso, menu ausente, catálogo/imagem recusados com 404 e painel
administrativo recusado com 403. Sem sessão, 401. Zero chamadas comerciais e
zero erros de página. O cenário completo autorizado de leitura/concessão ficou
validado em homologação (13/13), não foi repetido em produção com conteúdo ativo.

A primeira tentativa de promoção acionou rollback por erro no coletor da saída
JSON do CLI (lista em vez de objeto). O coletor foi corrigido para consultar o
serviço após a alteração. Não houve falha detectada na aplicação. O retorno às
revisões anteriores foi conferido antes da nova tentativa. A evidência separa
essa tentativa da promoção final.

A promoção final passou por **5%, 25% e 100%** em ambos os serviços, com
checagens de saúde, login e ausência de logs ERROR das novas revisões em cada
etapa. O smoke final pela URL normal de produção também passou com login real
Firebase, conta sintética sem acesso, 401/403/404 esperados, menu oculto e zero
chamadas comerciais/erros de página. A conta sintética foi desativada no banco
e removida do Firebase, preservando o registro de auditoria sem concessões.
Os sete arquivos locais originais continuam idênticos ao backup.

O resultado final de tráfego e smoke está nas
[evidências sanitizadas](evidencias-producao-2026-11-12/).

## Estado do módulo e próximo passo

A implantação de código não torna o conteúdo disponível: módulo inativo, curso
não publicado, nenhuma leitura/índice carregado, mídia não montada e nenhuma
concessão. Alunos reais não receberam acesso. A liberação individual continua
preparável pelo painel, mas não habilita leitura com o módulo inativo.

Falta a decisão do proprietário sobre ativação e carga do módulo para liberação
administrativa, diante das pendências registradas: integridade contra fonte
paginada original, revisão médico-editorial dos 505 capítulos, decisões da fila
de 133 figuras e confirmação documental de direitos. Nenhuma aprovação foi
presumida a partir da autorização de deploy técnico.

## Rollback preservando histórico

Devolver web a `aprova-web-00136-feg` e API a `aprova-api-00142-buv`, usando
`gcloud run services update-traffic <serviço> --to-revisions=<revisão>=100
--project=aprova-33 --region=us-central1`. Conservar schema 35 e tabelas aditivas;
não executar down nem apagar posições, progresso ou concessões. O backup privado
permite restauração específica se um incidente de dados exigir outro plano.
