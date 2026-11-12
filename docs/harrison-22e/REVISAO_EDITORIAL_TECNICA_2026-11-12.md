# Harrison 22E — revisão editorial e técnica do PR #10

Pedido: revisar editorialmente o pacote e tecnicamente o PR/diffs. Base revisada:
`e578618529608b5290f4fa2639b16a2308e5e26c`. A mesma branch de preparação foi
mantida; o checkout original e suas alterações sem commit foram preservados.

**Atualização posterior:** as três misturas visuais têm correção de apresentação
na [nota de correção](CORRECAO_FIGURAS_2026-11-12.md). O registro abaixo preserva
os achados da revisão original; a fonte não foi reescrita nem aprovada clinicamente.

**Parecer editorial: não liberar em produção.** Há três casos de contexto misto
confirmados na mídia de origem e 505 corpos/limites sem validação editorial
completa. A triagem estrutural e visual descrita aqui não é aprovação clínica.
A revisão técnica encontrou e corrigiu problemas reproduzíveis; resultados do
SHA mais recente estão nos [checks do PR](https://github.com/luandev93/aprova/pull/10/checks).

## Achados técnicos e correções

| Prioridade | Problema reproduzido | Correção e verificação |
|---|---|---|
| P1 | Ao conceder/revogar apenas Harrison, o PUT apagava/recriava a concessão de outro curso e zerava seu vencimento/origem de compra | Conservar linhas que continuam marcadas e não reinseri-las se uma revogação/refund ocorrer no meio do salvamento. Comparar JSON completo antes/depois e simular concorrência por trigger. Regressão falhou na base e passou após correção |
| P1 | O leitor usava somente `ol start`; saltos e reinícios viravam sequência automática, alterando a numeração de instruções | Cada `li` recebe seu número original. Encontrados dois casos reais (parte 12, linhas 28678 e 29076), além da regressão React sintética |
| P2 | Painéis com snapshot antigo podiam apagar uma concessão feita em outra sessão | Painel envia `base_module_ids`; API retorna 409 sem mutação quando o snapshot diverge. Erro fica visível fora da confirmação e orienta atualizar |
| P2 | Permissão do menu não era vinculada ao UID e consulta sem resposta podia bloquear revalidações indefinidamente | Estado identificado por UID, AbortController e limite de 10s; resposta obsoleta não restabelece permissão. Teste real inclui falha de transporte e recuperação |
| P2 | Trocas rápidas de partes podiam reabrir a resposta mais antiga; gravações fora de ordem podiam recuar o bookmark | Versão de navegação descarta respostas antigas; fila de escritas preserva ordem e UID. Cenários reais com atraso induzido exercitam seleção e posição final |
| P2 | Falha ao salvar mantinha confirmação aberta, deixando a mensagem inline atrás do diálogo modal | Fechar a confirmação no erro, mantendo seleção pendente e mostrando orientação localizada |

Concessões ocultas/inativas permanecem preservadas. Nova concessão explícita de
uma linha já expirada torna-se manual, mas um acesso vigente que continua marcado
não muda prazo, origem nem data. Clientes antigos ainda podem omitir o snapshot;
o painel atualizado o envia. Não houve alteração de cobrança, assinatura ou
fluxo comercial dos outros cursos.

## Escopo editorial efetivamente executado

Os quatro ZIPs privados foram lidos sem alteração; todos os SHA-256 conferem com
o ledger fixado no projeto. Não foram enviados ao GitHub imagens, miniaturas,
legendas integrais, capítulos ou credenciais. O script reproduzível é
`scripts/harrison22e_editorial_review.py`; requer `rapidfuzz==3.14.3` e acesso
privado aos ZIPs. Para reproduzir folhas de contato, usar
`scripts/harrison22e_private_contact_sheets.py` com `Pillow==13.0.0`; o programa
recusa imagens dentro do repositório e diretórios de saída já existentes.
Somente hashes do conjunto de prévias foram versionados.

- 20 partes, **396.999 linhas**: conferência estrutural de índice, identificadores,
  numeração, hashes, controles e marcadores de extração. Zero caracteres de
  substituição Unicode e zero controles ASCII inesperados.
- **505/505 entradas do índice** conferidas. Foram encontrados 217 candidatos de
  âncora com alta confiança, 36 candidatos para revisão, 41 cabeçalhos numéricos
  para revisão e 211 não localizados pelo critério conservador. Nenhum desses
  estados comprova o começo/fim real ou a revisão médica de um capítulo.
- **1.264 itens numerados** verificados; dois saltos/reinícios devem ser
  preservados pelo leitor, e não corrigidos silenciosamente na fonte.
- **1.926/1.926 PNGs** decodificados localmente, sem arquivos uniformes ou
  totalmente transparentes. Essa verificação não repetiu as requisições HTTP
  aprovadas anteriormente e não aprova recortes/legendas.
- **1.926 figuras** recenseadas; 1.793 candidatas a vínculo textual e a mesma fila
  de 133 casos (115 sem cabeçalho isolado, 18 sem delimitação segura).
- **133/133 casos** da fila passaram por triagem visual em 12 folhas de contato
  privadas e decodificação PNG. Três casos foram ampliados na resolução nativa
  para confirmar a inconsistência editorial. Isso não equivale à avaliação
  clínica de imagens ou à aprovação semântica das outras 130 figuras.

Nos 18 casos de legenda não delimitada: 12 atingem o limite de tamanho, três
chegam a outro bloco estrutural sem linha vazia e três atingem limite de
linhas/EOF. Aumentar os limites automaticamente poderia engolir texto clínico
vizinho; a revisão não transformou esses casos em legendas aprovadas.

## Bloqueios editoriais confirmados

| Caso | Identificador da fonte | Observação na imagem original | Ação necessária |
|---|---|---|---|
| 12 | Parte 05 / figura 198-3 | O PNG inclui a legenda impressa 198-2 sob outra imagem | Confrontar a página original e separar corretamente imagem/legenda |
| 69 | Parte 02 / figura 65-2 | PNG contém uma imagem, legenda impressa 65-1 e outra imagem abaixo | Conferir recorte e atribuição antes de liberar |
| 83 | Parte 02 / figura 65-26 | PNG contém legenda impressa 65-25 e um segundo contexto de imagem | Conferir recorte e atribuição antes de liberar |

Outros 16 casos têm suspeita de contexto misto e 32 recebem marca de possível
recorte/resíduo de página; categorias se sobrepõem. São candidatos à investigação,
não 48 erros confirmados. Todos os 133 casos continuam sem aprovação semântica
de legenda. Identificadores, dimensões, flags, encaminhamento e SHA-256 constam
em `evidencias-revisao-2026-11-12/133-figuras-revisao-visual.json`.

Os hashes corretos provam que esses recortes são iguais aos originais recebidos,
não que os recortes estejam editorialmente corretos. Não recortar nem renumerar
às cegas: faltaria demonstrar o vínculo com a página original. A correção deve
produzir derivados privados versionados, mantendo os ZIPs imutáveis, com nova
rastreabilidade e validação de associação. A origem paginada completa precisa
ser disponibilizada à etapa de adjudicação dos recortes se não estiver no acervo.

## Diffs e limites da aprovação

Foram revisados autorização das rotas/figuras, acesso por URL direta, concessões
por usuário, ativação/publicação, preservação de progresso, leitor e paginação,
legendas, menu, migrações 33–35, guardas dos importadores, ensaio de carga e plano
de promoção/rollback. A base de produção referenciada continua sendo API
`a5908f17` e web `ee4efe93`, e não o HEAD antigo da homologação.

Os resultados anteriores de 8/8 navegador, carga real e 1.926 imagens continuam
como histórico da base, não como aceite automático das correções desta revisão.
A nova execução registrou SHA/digests e passou em **11/11 cenários**, incluindo
timeout de permissão, troca rápida de partes, gravações consecutivas, concessão,
revogação, acesso direto negado e preservação de posição não zero/conclusão.
Não houve chamada comercial no percurso.
Nenhuma produção, matrícula real, aprovação médica ou confirmação de direitos
foi executada ou inferida nesta revisão.

Antes de promover, permanecem necessários: resolver os recortes confirmados e
adjudicar a fila; validar conteúdo/limites dos corpos dos 505 capítulos; comprovar
direitos; revisar o pacote final e autorizar explicitamente a promoção.


## Verificações de regressão da revisão

A suite HTTP em PostgreSQL descartável passou em 73 testes; o teste comercial
que exige banco com nome/flag específicos foi executado separadamente em
`aprova_commercial_test` e passou, com transporte/provedor simulado. Nenhum
pedido real foi criado. Testes de fila editorial (5), âncoras (2), renderização
React, tipos TS e lint passaram. Lint mantém apenas o aviso conhecido de imagem
privada via blob; zero erros. Auditoria estática de interface: zero ocorrências.

O primeiro build revisado é `99f957f4-d7ae-4a10-abdc-36cb5d087359` (web/API do
código `3c98c0bc`). A proteção adicional de revogação concorrente altera somente
a API; por isso há um segundo build isolado de API. A web é reutilizada somente
após confirmar que seu código permanece idêntico ao build anterior. Os digests
e o aceite autenticado final desta combinação ficam nesta pasta de evidências.


## Aceite técnico final da revisão

- API: `aprova-h22-homolog-api-00004-gjq`, código `1121060b`, build isolado
  `249767a4-67c9-41a0-ab7f-dd865e26e4a4`.
- Web: `aprova-h22-homolog-web-00004-q2p`, código `3c98c0bc`, build isolado
  `99f957f4-d7ae-4a10-abdc-36cb5d087359`. Comparação confirma fonte web idêntica
  ao HEAD final; não foi reaproveitada uma imagem com código diferente.
- [Navegador autenticado final — 11/11](evidencias-revisao-2026-11-12/navegador-autenticado-final.json)
- [Regressões antes/depois](evidencias-revisao-2026-11-12/regressoes-red-green.json)
- [Índice/estrutura dos 505 capítulos](evidencias-revisao-2026-11-12/editorial-estrutural.json)
- [Triagem visual das 133 figuras](evidencias-revisao-2026-11-12/133-figuras-revisao-visual.json)
- [Decodificação local dos 1.926 PNGs](evidencias-revisao-2026-11-12/1926-png-decode.json)
- [Revisões/digests antes](evidencias-revisao-2026-11-12/revisoes-antes.json) e
  [depois](evidencias-revisao-2026-11-12/revisoes-depois.json): produção igual.

**Resultado:** as correções técnicas estão verificadas; o parecer editorial é
**solicitar correções, sem GO de produção**. Nenhum capítulo ou figura foi marcado
clinicamente aprovado e nenhuma autorização de reprodução foi presumida.
