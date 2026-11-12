# Harrison 22E — aceite técnico de pré-produção

> Checkpoint do código `e5786185`. A revisão posterior encontrou falhas técnicas
> corrigidas e bloqueios editoriais confirmados na fonte. Consulte o parecer
> atual em [REVISAO_EDITORIAL_TECNICA_2026-11-12.md](REVISAO_EDITORIAL_TECNICA_2026-11-12.md).
> Os resultados 8/8 abaixo são históricos, não aprovação das correções posteriores.

Pacote preparado no [PR #10](https://github.com/luandev93/aprova/pull/10), contra
`integration/aprova-production-2026-11-10`. **Nenhuma promoção de produção foi
executada.** O PR permanece rascunho para impedir promoção confundida com aceite
médico/editorial ou de direitos.

## Resultados confirmados

| Verificação | Evidência e alcance |
|---|---|
| Preservação local | Sete arquivos locais sem commit conferidos byte a byte contra a cópia de segurança; checkout original não trocado |
| HEAD remoto inicial | `dc8a530e` na branch de homologação; checkout local inicial `ea705ae7` |
| Produção real | API `aprova-api-00142-buv` / `a5908f17`; web `aprova-web-00136-feg` / `ee4efe93`; digests e tráfego iguais antes/depois |
| Schema real de produção | 32, `dirty=false`, confirmado por túnel IAP em transação somente leitura; sem tabelas Harrison 22E |
| HTTP anterior recuperado | PASS: 20 leituras, 505 saltos aproximados, 20 figuras amostradas; resultado reaproveitado |
| Integridade de mídia anterior | PASS: 1.926/1.926 PNGs por SHA-256 nas 20 partes; resultado reaproveitado, sem repetir a auditoria completa |
| Carga no schema real copiado | PASS: migrações 33–35, 20 textos SHA-256 idênticos e 505 referências exatas; duas cargas, conflito com rollback e histórico sintético preservado |
| Navegador publicado | **8/8 PASS**, Firefox 157; desktop 1280×900 e celular 390×844; somente Firebase/contas sintéticas de teste |
| Ausência de comércio | Zero chamadas de pedidos/assinaturas/ofertas no percurso; zero pedido e assinatura da conta sintética |
| Auditoria estática de interface | Modo estrito: zero erros; não substitui os testes de navegador |
| Testes e builds | PostgreSQL descartável, API, tipos, renderização React, identidade administrativa, build web e build isolado aprovados; checks do SHA atual no PR |

O fluxo real publicado validou login, usuário sem acesso, concessão pelo painel,
item visível/ativo, leitura e figura privada, navegação, menu recolhido, teclado
Enter/Escape e menu móvel. Depois de revogar pelo painel: item ausente e HTTP 404
em catálogo, leitura, posição e imagem. Após nova concessão: posição e conclusão
anteriores mantidas, incluindo uma posição salva **maior que zero**. Sem token foi observado 401; estudante no admin, 403.

Harrison's 20th: navegador exercitou **uma questão real amostrada** do batch
`BATCH_001_REPAIR.json`, com revisão clínica mantida `PENDENTE`, na interface de
seções existente. Exercitou também curso comum sintético e a revogação/reliberação
independente do H20, sem retirar o acesso H22/curso comum. Isso não equivale a
uma nova revisão de todas as 1.281 questões ou 119 figuras H20. As suites
existentes de H20, figuras privadas, publicação, progresso e acesso também foram
executadas no CI integrado.

## Código e ambiente efetivamente testados

As imagens isoladas foram geradas pelo Cloud Build
[`73739a58-64cf-4c08-aec1-466bbb2eb609`](https://console.cloud.google.com/cloud-build/builds/73739a58-64cf-4c08-aec1-466bbb2eb609?project=aprova-33).
O código de execução corresponde a `f5fc4ac4`; os commits posteriores alteram
somente testes, ferramentas de ensaio e documentação/evidências. A comparação
está em `proveniencia-build.json`. O SHA-256 do script efetivamente executado
está no relatório do navegador e confere com o arquivo versionado.

- API de teste: `aprova-h22-homolog-api-00002-4sg`.
- Web de teste: `aprova-h22-homolog-web-00003-pvk`.
- Firebase: `aprova-h22-test-20261111`.
- Curso e módulo ativos/publicados **somente em homologação**, com concessão
  somente à identidade sintética. A imagem web usa o mesmo Firebase e admin
  sintético que a API. Produção não recebeu essas configurações.

A concessão pode ser preparada para módulo inativo, mas a leitura exige
ativação/publicação. O painel mostra o estado salvo e confirma alterações.
O menu atualiza em até 15 segundos, ao receber foco ou ao navegar. A API aplica
a revogação a cada nova requisição; conteúdo já exibido anteriormente não é
apagado da memória do dispositivo por uma revogação.

## Evidências sanitizadas

- [Navegador autenticado](evidencias-2026-11-12/navegador-autenticado.json)
- [Menu ativo, identificação mascarada e sem conteúdo licenciado](evidencias-2026-11-12/menu-harrison-sanitizado.png)
- [Ensaio de carga no schema real](evidencias-2026-11-12/ensaio-schema-real-carga.json)
- [Revisões antes](evidencias-2026-11-12/revisoes-antes.json) e [depois](evidencias-2026-11-12/revisoes-depois.json)
- [Schema de produção somente leitura](evidencias-2026-11-12/schema-producao-somente-leitura.json)
- [Build e digests](evidencias-2026-11-12/build-homologacao.json)
- [Preservação local](evidencias-2026-11-12/preservacao-local.json)
- [Relatórios HTTP e mídia recuperados](evidencias-2026-11-11/)
- [CI do SHA atual](https://github.com/luandev93/aprova/pull/10/checks)

Os quatro relatórios originais recuperados são os de infraestrutura, HTTP,
controle de acesso e mídia; há também o snapshot de estado do banco. O checkpoint
de 11/11 que ainda dizia “0/1.926” foi preservado como histórico e recebe ponteiro
para o resultado completo recuperado. Não foram publicados ZIPs, textos de
capítulo, figuras licenciadas, senhas, tokens ou strings de conexão.

## O que falta para autorizar a promoção

1. Revisão técnica do PR e dos diffs contra **as duas revisões reais** de produção.
2. Revisão médica/editorial dos **505 capítulos**, inclusive limites aproximados;
   tratamento e aceite da fila de **133 figuras**. Nenhuma dessas aprovações foi
   concedida nesta preparação.
3. Confirmação documental dos direitos de reprodução/distribuição.
4. Autorização explícita para executar o
   [plano de promoção e rollback](PROMOCAO_REVISAO_2026-11-12.md), incluindo backup
   recente, migrações/carga no banco vivo, mídia privada, deploy, checagens
   pós-deploy e ativação/liberação do público aprovado. A carga no banco vivo e
   o pipeline de produção continuam **não executados**, conforme solicitado.
