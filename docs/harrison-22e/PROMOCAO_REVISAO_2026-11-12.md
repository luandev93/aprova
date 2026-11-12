# Harrison 22E — candidata de promoção para revisão

Atualização posterior: [implantação técnica autorizada em produção, módulo inativo](DEPLOY_TECNICO_2026-11-12.md). O histórico abaixo conserva o estado anterior; aprovação médico-editorial e direitos não foram presumidos.

Atualização das três figuras: [correção de apresentação e aceite 13/13](CORRECAO_FIGURAS_2026-11-12.md). Fonte paginada, revisão médica/editorial e direitos continuam pendentes.

Esta preparação não autoriza deploy, publicação em produção ou acesso de alunos
reais. A branch é `prep/harrison-22e-producao-2026-11-12`.

## Base real, não a branch antiga

Consulta autenticada ao Cloud Run em 12/11/2026 confirmou:

| Serviço | Revisão com 100% | Commit rotulado |
|---|---|---|
| API | `aprova-api-00142-buv` | `a5908f17183f75178284227bfb8d9a85cff15749` |
| Web | `aprova-web-00136-feg` | `ee4efe93526924c6619b3bab430e378c244c6174` |

Os digests e revisões estão em `evidencias-2026-11-12/revisoes-antes.json`.
Os dois serviços têm bases diferentes. A candidata incorpora
`integration/aprova-production-2026-11-10` (`6f1cc50d`) e preserva os recursos
atuais de cursos, Harrison's 20th, progresso, pagamentos e interface. Promover
inteira a branch antiga de homologação removeria esses recursos; não fazer isso.

Diffs por serviço estão nos arquivos `api-diff-producao.txt` e
`web-diff-producao.txt`. A revisão deve usar também:

```bash
git diff a5908f17183f75178284227bfb8d9a85cff15749...HEAD -- apps/api
git diff ee4efe93526924c6619b3bab430e378c244c6174...HEAD -- apps/web
git diff origin/integration/aprova-production-2026-11-10...HEAD
```

## Acesso administrativo

O painel existente `/admin/access` concede/revoga o módulo por usuário,
mostra estado salvo e alterações pendentes e confirma a gravação. Usa o modelo
atual: `user_module_access` armazena concessões e `user_modules` é a visão de
autorização. Não há compra, checkout, assinatura ou cobrança nesse fluxo.
Oferta e criação de pedidos do Harrison são explicitamente recusadas; checkout
não encaminha pedidos desse módulo ao provedor.

Permissão preparada em módulo inativo não permite leitura. Acesso efetivo exige
conta ativa, concessão válida, módulo ativo e curso publicado. A API verifica
isso em catálogo, leitura, posição, conclusão e imagens privadas. Revogar não
apaga posição, conclusão ou respostas. O menu reutiliza AppShell e revalida ao
navegar, receber foco e a cada 15 segundos; a API aplica revogação nas novas
requisições imediatamente.

## Migrações: aplicar somente depois de autorização

As migrações 29–32 já pertencem à linhagem atual de produção. A candidata usa
**33–35** para o Harrison; não substituir o significado das migrações antigas:

1. `000033_harrison22e_module`: metadados inativos/não publicados, nenhuma concessão.
2. `000034_harrison22e_reading_positions`: posições separadas do histórico atual.
3. `000035_harrison22e_chapter_index`: índice de referência, sem aprovação de corpos.

As 35 migrações passaram em banco descartável local e em CI. A consulta inicial direta ao endereço privado falhou. Pelo túnel IAP existente,
com `default_transaction_read_only=on`, foi confirmado schema **32, dirty=false**,
e ausência das tabelas Harrison 22E. Reconfirmar imediatamente antes de uma
promoção autorizada e interromper se houver desvio. Nenhuma escrita em produção
foi executada.

O banco histórico de homologação tinha a linhagem divergente 31. A ferramenta
`scripts/harrison22e_bridge_homolog_schema.py` é restrita ao host/nome exatos desse
banco, executa a adaptação em transação e compara fingerprints de texto, índice,
posições e conclusões. Não é uma ferramenta para produção. A primeira execução
concluiu PASS e alinhou o banco de teste para 35. Ver a evidência e sua limitação
de retenção do relatório bruto em `ponte-schema-homologacao.json`.

## Plano de carga e mídia privada

Antes de promover, obter snapshot/backup recuperável e registrar versão,
contagens e fingerprints de cursos, questões, respostas e progresso existentes.
O ensaio já passou em PostgreSQL descartável restaurado de um export
**somente do schema real de produção**, sem linhas de usuários reais. Foram
carregados os 20 textos reais da homologação (SHA-256 de cada texto igual ao
destino) e as 505 referências exatas, em duas passagens idempotentes; um
conflito foi recusado e revertido. Sentinelas sintéticas de usuário, concessão
e conclusão permaneceram iguais. O resultado final ficou inativo, não publicado
e sem concessões Harrison. Ver `ensaio-schema-real-carga.json` e o script
`scripts/harrison22e_rehearse_production_schema.py`. Isso não é uma escrita nem
um ensaio com todas as linhas do banco vivo. Os importadores atuais recusam produção deliberadamente; não
contornar sua guarda nem mudar `APROVA_IMPORT_TARGET` para fingir staging.

A carga autorizada deve ser uma transação aditiva, vinculada aos quatro hashes
fixados em `content/harrison-22e/manifests/packages-01-04-ledger.json`, com vínculo
imutável ao módulo `harrison-22e` e curso `harrison-22e-medicina`. Conferir 20 partes,
20 leituras, 505 referências e os hashes de cada texto e origem. Manter
`is_active=false`, `is_published=false`, nenhuma concessão e nenhuma alteração de
corpos/progresso de outros cursos durante a carga. Repetição idempotente deve
produzir o mesmo inventário, com falha atômica em qualquer conflito. O ensaio em schema real foi verificado; a carga no destino vivo continua
não executada e depende de autorização de promoção.

Manter os quatro ZIPs originais em armazenamento privado, com uniform bucket
access, public access prevention e leitura somente pela identidade da API. Não
publicar imagens em `public/`, CDN aberta, URL assinada duradoura ou GitHub.
Configurar o diretório privado `APROVA_HARRISON22E_ZIP_DIR` na nova revisão.

A homologação anterior comprovou por HTTP o SHA-256 das **1.926/1.926** imagens e
20 partes. Esse resultado foi recuperado e reaproveitado; não é uma execução nova
contra o destino de produção. Depois da carga/cópia autorizada, repetir a
verificação criptográfica no destino antes de liberar estudantes. O relatório
HTTP anterior também comprova as 20 leituras e 505 saltos aproximados. Nenhum
salto demonstra delimitação editorial correta dos capítulos.

## Checagens depois de um deploy autorizado

- Confirmar digests/commits e schema limpo. Conferir API saudável e login.
- Sem concessão: menu ausente; catálogo, aula, posição e figura recusados.
- Conta sintética: admin concede; menu ativo em desktop/recolhido/celular;
  leitura, navegação e imagem privada funcionam; posição e conclusão persistem.
- Admin revoga; menu desaparece; URLs diretas são recusadas; nova concessão
  restaura posição e conclusão. Nenhum pedido ou assinatura é criado.
- Harrison's 20th, cursos comuns, questões, progresso, controles de acesso e
  fluxos comerciais preexistentes continuam com seus próprios contratos.
- Registrar contagens/fingerprints anteriores e posteriores; validar mídia
  privada e ausência de cache público/credenciais em logs.

## Rollback

Se qualquer checagem falhar, primeiro retirar a liberação do Harrison por
publicação/ativação ou concessão administrativa, preservando todos os históricos.
Restaurar o tráfego aos digests/revisões exatos registrados para cada serviço;
não usar `latest`. Essas ações exigem autorização de promoção/incidente e não
foram executadas nesta preparação.

Não rodar `migrate down` para apagar posições ou índice: preservar tabelas e
histórico aditivos permite voltar à revisão anterior sem destruição de dados.
O down do seed é deliberadamente não destrutivo. Se houve erro na carga, a
transação deve reverter antes do commit; depois de uso real, reparação de dados
exige plano específico e snapshot, nunca exclusão de progresso como rollback.

## Aprovações externas separadas

- Revisão médica/editorial dos **505 capítulos** e seus limites: pendente,
  sem declaração de aprovação. Os saltos continuam aproximados.
- Fila editorial das **133 figuras**: pendente. Integridade dos bytes não aprova
  vínculo, legenda, interpretação clínica ou qualidade editorial.
- Direitos de reprodução/distribuição: confirmação documental pendente.
- Autorização explícita de promoção e de público elegível: pendente.

Os testes técnicos não substituem nenhum desses quatro itens.

## Aceite técnico da candidata

O fluxo real publicado passou em 8/8 verificações; ver
[ACEITE_PRE_PRODUCAO_2026-11-12.md](ACEITE_PRE_PRODUCAO_2026-11-12.md).
O aceite técnico não remove os quatro gates de revisão/autorização acima.

## Bloqueios encontrados na revisão posterior

O [parecer editorial/técnico](REVISAO_EDITORIAL_TECNICA_2026-11-12.md) confirma
três PNGs com contexto de legenda de figura vizinha. Resolver esses casos e
adjudicar recortes antes de considerar promoção. A integridade 1.926/1.926
não elimina esse bloqueio. Os 505 corpos/limites continuam sem validação
editorial completa; revisão de índice não substitui essa validação.
