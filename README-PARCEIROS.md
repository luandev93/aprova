# Programa de Parceiros APROVA

## Estado oficial

Branch de desenvolvimento: `feat/programa-parceiros-aprova`.

A implementação é aditiva. Não alterar acessos, progresso, cursos ou usuários já existentes. **Nenhuma migration desta feature deve ser aplicada em produção e nenhum deploy deve ser realizado sem autorização explícita.**

Status geral em 13/09/2026: **MVP comercial em desenvolvimento, sem deploy desta feature em produção**.

## Legenda de status

- ✅ **IMPLEMENTADO** — código criado na branch atual;
- 🟡 **PARCIAL** — estrutura existe, mas ainda falta fechar o fluxo;
- ⏳ **PLANEJADO** — aprovado para implementação;
- 🕒 **POR ÚLTIMO** — aprovado, mas deliberadamente deixado para o fim do roadmap atual;
- ⏸️ **ADIADO** — não aplicar por enquanto;
- ❌ **NÃO FAZER** — removido do roadmap por decisão de produto.

## Objetivo do MVP

Criar uma área comercial simples para parceiros do APROVA, permitindo:

- consultar preparatórios disponíveis a pronta entrega;
- oferecer cargos ainda não disponíveis sob encomenda, com prazo de **até 48 horas contado a partir do envio do comprovante de pagamento**;
- gerar cupom pessoal de **10% de desconto**;
- consultar informações oficiais do Concurso Público de Trindade/PE;
- localizar o melhor cargo para um potencial cliente;
- gerar e compartilhar material de divulgação por cargo;
- apresentar de forma detalhada as funcionalidades reais do APROVA;
- responder dúvidas frequentes de potenciais compradores por meio de FAQ;
- disponibilizar os dados oficiais de pagamento PIX do APROVA ao parceiro;
- acompanhar indicações pendentes e deferidas;
- preparar aceite versionado dos Termos de Uso, Política de Privacidade e Termos do Parceiro;
- evoluir para um fluxo formal de oferta → pedido → pagamento → produção/liberação de acesso.

## Regras comerciais já definidas

- valor padrão atual do preparatório: **R$ 150,00**;
- cupom pessoal do parceiro: **10%**, resultando em **R$ 135,00** quando aplicável;
- forma de pagamento ativa no MVP: **PIX direto para o APROVA**;
- após o pagamento, o cliente deve enviar o comprovante;
- curso publicado no catálogo: pronta entrega;
- cargo ainda indisponível: pode ser oferecido sob encomenda;
- para curso sob encomenda, o prazo é de **até 48 horas e começa a contar a partir do envio do comprovante de pagamento pelo cliente**;
- não usar a expressão "48h após confirmação do pagamento" como marco inicial;
- acesso ao preparatório: **até 31 de dezembro do ano correspondente ao concurso**;
- para o Concurso de Trindade/PE 2026, o acesso vai até **31/12/2026**;
- cartão de crédito está planejado para uma fase posterior, preferencialmente por checkout hospedado do **Asaas**, e **não deve ser oferecido enquanto a integração não estiver ativa**;
- o APROVA não promete aprovação, classificação, convocação ou nomeação.

## Decisão arquitetural — ofertas comerciais para cargos ainda sem curso

Os cargos do edital podem existir comercialmente **antes de existir um módulo acadêmico pronto**.

Para o Edital nº 001/2026 de Trindade/PE, os **43 cargos já mapeados** poderão originar cards/ofertas comerciais. Não devem ser criados 43 módulos acadêmicos vazios apenas para viabilizar a venda.

Fluxo aprovado:

```text
cargo do edital
      ↓
oferta comercial
      ↓
PRONTA_ENTREGA ─────→ módulo/curso publicado existente
      │
      └ SOB_ENCOMENDA → pedido pago/comprovante recebido
                         ↓
                   EM_PREPARACAO
                         ↓
                  criar/vincular módulo
                         ↓
                   PRONTA_ENTREGA
                         ↓
                  liberar ao comprador
```

Estados comerciais previstos:

- `SOB_ENCOMENDA` — card pode ser vendido, mas o preparatório ainda precisa ser produzido;
- `EM_PREPARACAO` — já existe pedido válido e o conteúdo está sendo produzido;
- `PRONTA_ENTREGA` — módulo/curso já existe, está publicado e pode ser liberado imediatamente após o pagamento;
- `INDISPONIVEL` — oferta não pode ser vendida naquele momento.

A mudança de estado comercial **não deve reutilizar o status acadêmico do módulo**. Oferta comercial e módulo acadêmico são conceitos separados.

Estrutura planejada:

```text
trindade2026Roles
      ↓
commercial_offers
      ↓
orders
      ↓
payments
      ↓
module_access
```

A oferta comercial deverá apontar para um `module_id` quando houver módulo pronto. Para um cargo sob encomenda, esse vínculo pode ser nulo até a produção ser concluída.

## Configuração comercial central

Status: ✅ **IMPLEMENTADO**.

Arquivo:

- `apps/web/src/data/commercial-config.ts`

Esse arquivo concentra preço, desconto, prazo de acesso e dados PIX usados pelas interfaces comerciais. O objetivo é evitar repetir valores em vários componentes e reduzir inconsistências futuras.

Dados de pagamento atuais:

- forma: **PIX**;
- titular: **LUAN DELMONDES FEITOSA**;
- tipo: **chave aleatória**;
- chave: `7e69bd3a-5ee3-4d89-8084-f22fd95381cf`;
- cartão: `PLANEJADO` via Asaas, ainda desativado.

A chave PIX acima é um dado comercial destinado a ser compartilhado com compradores. Ela é diferente da `pix_key` cadastrada no perfil de cada parceiro, que deve permanecer reservada para futuros repasses/comissões ao parceiro.

No roadmap aprovado, essa configuração deve futuramente sair do código e ser administrável pelo painel Admin, sem exigir novo commit/deploy para alterar preço, desconto, PIX ou parâmetros comerciais.

## Cadastro e autenticação do parceiro

Status: ✅ **IMPLEMENTADO**.

Tela administrativa: `/admin/partners`.

Campos: nome, celular, login/e-mail, senha e chave PIX opcional. O cadastro é editável. A autenticação usa Firebase Auth; a senha não é armazenada no PostgreSQL do APROVA.

A `pix_key` do parceiro não é a chave usada para receber vendas do APROVA; ela permanece reservada para um futuro fluxo de repasses/comissões.

## Área do parceiro — `/parceiro`

### 1. Cupom pessoal

Status: ✅ **IMPLEMENTADO** para geração e vínculo; 🟡 **PARCIAL** financeiramente, pois ainda não existe checkout integrado.

O parceiro pode gerar um único cupom pessoal com desconto fixo de **10%**.

- código criado automaticamente a partir do primeiro nome;
- exemplo: `Luan` → `LUAN10`;
- acentos e caracteres especiais são normalizados;
- colisões geram variação automática, por exemplo `LUAN10-2`;
- o percentual não é editável pelo parceiro;
- o código permanece vinculado ao parceiro;
- botão de cópia rápida disponível no painel.

A aplicação financeira automática do cupom depende do futuro fluxo de pedido/pagamento.

### 2. Dados para pagamento

Status: ✅ **IMPLEMENTADO**.

Componente:

- `apps/web/src/components/partner-payment-card.tsx`

A área do parceiro mostra um cartão próprio para recebimentos do APROVA com:

- titular do PIX;
- chave PIX oficial;
- botão `Copiar chave PIX`;
- botão `Copiar instruções`;
- valor padrão de R$ 150,00;
- valor de R$ 135,00 com cupom de 10%;
- aviso para envio do comprovante;
- reforço de que as 48h de pedidos sob encomenda começam a partir do envio do comprovante;
- aviso separado de que cartão via Asaas está planejado, mas ainda não pode ser oferecido.

### 3. Catálogo APROVA

Status atual: ✅ **IMPLEMENTADO** para cursos publicados; ⏳ **PLANEJADO** para evoluir ao modelo `commercial_offers` com todos os cargos vendáveis.

O catálogo atual é somente leitura e deriva automaticamente de módulos ativos que possuam ao menos um curso publicado. Não existe tabela comercial duplicada.

- curso no catálogo: `Disponível agora`;
- cargo fora do catálogo: pode ser oferecido **sob encomenda**;
- prazo obrigatório informado ao cliente: **até 48h contadas a partir do envio do comprovante de pagamento**.

Próxima evolução aprovada: os cards dos 43 cargos do edital serão tratados como ofertas comerciais, mesmo quando ainda não houver módulo acadêmico pronto.

### 4. Guia comercial do Edital nº 001/2026 — Trindade/PE

Status: ✅ **IMPLEMENTADO**.

Base oficial compilada:

- **353 vagas**;
- **43 cargos efetivos**;
- banca **Instituto IGEDUC**;
- inscrições previstas de **10/09/2026 a 19/10/2026**;
- provas objetivas previstas para **05/12/2026 e 06/12/2026**;
- prova objetiva com **50 questões e 5 alternativas**;
- eliminação abaixo de 50 pontos ou com nota zero em disciplina, conforme edital;
- página oficial: `https://igeduc.selecao.net.br/informacoes/188/`.

Arquivos de dados:

- `apps/web/src/data/trindade-2026-magisterio.ts`
- `apps/web/src/data/trindade-2026-superior.ts`
- `apps/web/src/data/trindade-2026-medio.ts`
- `apps/web/src/data/trindade-2026-edital.ts`

O guia exibe os cargos em ordem alfabética e permite busca e filtros por cargo/requisito, nível, remuneração e quantidade de vagas. Também mostra remuneração, vagas AC/PCD, jornada, taxa, requisito para posse, horário da prova, etapas complementares, páginas do edital e detalhamento de ACS por UBS.

### 5. Material de divulgação e compartilhamento rápido

Status: ✅ **IMPLEMENTADO**.

Cada cargo possui:

- `Ver detalhes`;
- `Copiar`;
- `WhatsApp`;
- `Compartilhar` usando o recurso nativo do aparelho quando disponível.

Apresentação oficial do produto:

> **Trilha de estudos 100% digital, baseada no edital, com aulas pragmáticas e questões relacionadas aos temas mais recorrentes em provas. Todo o conteúdo é acessado diretamente pela plataforma, sem videoaulas e sem necessidade de downloads.**

O texto compartilhado inclui cargo, remuneração, vagas, jornada, requisito, prova, taxa, descrição do APROVA, situação de pronta entrega/sob encomenda, cupom e link oficial do edital.

Para cursos sob encomenda, o texto comercial informa expressamente que as até 48h são contadas **a partir do envio do comprovante de pagamento**.

### 6. Apresentação detalhada das funcionalidades do APROVA

Status: ✅ **IMPLEMENTADO**.

Componente:

- `apps/web/src/components/partner-product-features.tsx`

Possui `Copiar apresentação completa` e `Compartilhar`.

A apresentação completa inclui produto, preço, desconto, prazo de acesso, prazo sob encomenda e instruções atuais de pagamento via PIX.

Principais grupos cobertos:

- conteúdo e organização do estudo;
- questões, correção e revisão;
- progresso e planejamento;
- simulados personalizados;
- acesso, formato e oferta comercial.

### 7. FAQ do comprador

Status: ✅ **IMPLEMENTADO**.

Componente:

- `apps/web/src/components/partner-buyer-faq.tsx`

Categorias: `Valores`, `Como funciona`, `Acesso` e `Disponibilidade`, com botão `Copiar resposta`.

O FAQ cobre preço, desconto, forma de pagamento via PIX, titular/chave, situação ainda indisponível do cartão, produto recebido, ausência de videoaula, ausência de downloads obrigatórios, relação com edital, questões, ausência de garantia de aprovação, acesso pelo celular, prazo de acesso, pronta entrega, sob encomenda, início da contagem das 48h e referência às fontes oficiais.

### 8. Pendentes e deferidos

Status: ✅ **IMPLEMENTADO** no backend e no Admin; parceiro permanece somente leitura.

O parceiro visualiza suas indicações separadas entre `PENDENTE` e `DEFERIDO`.

O Admin já possui fluxo para:

- listar indicações de um parceiro;
- criar indicação como `PENDENTE`;
- efetuar a transição `PENDENTE → DEFERIDO`;
- registrar `deferred_at`.

Endpoints administrativos:

- `GET /api/admin/partners/{partnerID}/referrals`
- `POST /api/admin/partners/{partnerID}/referrals`
- `POST /api/admin/partners/{partnerID}/referrals/{referralID}/defer`

### 9. Regras do programa

Status: ✅ **IMPLEMENTADO** no painel e nas minutas operacionais.

O painel reforça:

- pronta entrega somente quando o curso estiver no catálogo;
- cargo fora do catálogo deve ser apresentado como sob encomenda;
- as 48h começam no envio do comprovante;
- cupom pessoal de 10% sem alteração pelo parceiro;
- pagamentos atuais de clientes devem usar a chave PIX oficial do APROVA;
- a chave PIX do perfil do parceiro não deve ser usada para receber venda de cliente;
- cartão não deve ser oferecido enquanto o checkout não estiver oficialmente ativo;
- não prometer resultado em concurso;
- não inventar benefícios/condições;
- usar materiais oficiais como referência.

## Cartão de crédito — plano de integração

Status: ⏳ **PLANEJADO**, aguardando criação/configuração da conta Asaas.

O cartão será implementado somente depois que a conta Asaas estiver pronta para integração.

Arquitetura planejada:

1. cliente escolhe cartão no APROVA;
2. APROVA cria ou obtém uma cobrança/link de checkout hospedado do Asaas;
3. cliente informa os dados do cartão diretamente no ambiente seguro do intermediador;
4. o APROVA não armazena número do cartão, validade ou CVV;
5. confirmação financeira chega ao backend por webhook;
6. backend confere cobrança, valor, curso/oferta e cupom/parceiro;
7. pagamento aprovado registra a venda e poderá liberar o acesso automaticamente;
8. eventos duplicados devem ser tratados de forma idempotente.

Nenhuma chave de API do Asaas deve ser salva no repositório. As credenciais deverão ser cadastradas como secret/variável protegida no Cloud Run/Secret Manager. Antes de produção, a integração deve ser validada em sandbox.

## Termos, privacidade e aceite versionado

### Estrutura técnica

Status: ✅ **IMPLEMENTADO NA BRANCH**, mas **não ativado em produção**.

Migration:

- `000022_legal_acceptances.up.sql`
- `000022_legal_acceptances.down.sql`

Backend:

- `apps/api/internal/httpserver/legal.go`
- `GET /api/legal/status`
- `POST /api/legal/accept`

O registro guarda usuário, tipo do documento, versão, data/hora, IP e user agent. Cada combinação usuário + documento + versão é única.

Documentos atuais, todos em versão `1.0`:

- `TERMS_USER` — Termos de Uso do APROVA;
- `PRIVACY_POLICY` — Política de Privacidade;
- `TERMS_PARTNER` — Termos do Programa de Parceiros, exigido adicionalmente para conta de parceiro ativo.

Frontend:

- `apps/web/src/data/legal-documents.ts`
- `apps/web/src/components/legal-document-page.tsx`
- `apps/web/src/components/legal-gate.tsx`
- `/termos`
- `/privacidade`
- `/termos-parceiro`

O login expõe links públicos para leitura dos documentos. Após autenticação, o `LegalGate` consulta a versão aplicável e exige checkbox explícito para cada documento pendente antes de liberar o restante da aplicação. Consentimento promocional não é misturado com os aceites obrigatórios.

Os Termos de Uso e os Termos do Parceiro v1.0 já registram:

- acesso até 31 de dezembro do ano correspondente ao concurso;
- pagamento atual por PIX oficial do APROVA;
- separação da chave PIX do parceiro;
- cartão somente após ativação oficial do checkout;
- regra de até 48h a partir do envio do comprovante para sob encomenda.

### Estado jurídico

Os textos v1.0 são **minutas operacionais** para estruturar o produto e o registro técnico de aceite. Não considerar documentos juridicamente finalizados.

Itens que continuam pendentes, porém alguns foram deliberadamente adiados no roadmap de produto:

- identificação jurídica completa do responsável/controlador;
- revisão jurídica final;
- regra de dispositivos/uso simultâneo, se houver;
- política final de atualização após retificação do edital;
- canal formal de privacidade/LGPD e suporte — ⏸️ **ADIADO por enquanto**;
- política comercial final de cancelamento/reembolso — ⏸️ **ADIADA por enquanto**.

## Banco de dados e API — feature Parceiros

Migrations atuais:

- `000020_partners.up.sql` / `000020_partners.down.sql`
- `000021_partner_coupon.up.sql` / `000021_partner_coupon.down.sql`
- `000022_legal_acceptances.up.sql` / `000022_legal_acceptances.down.sql`

Endpoints atuais:

- `GET /api/admin/partners`
- `POST /api/admin/partners`
- `PUT /api/admin/partners/{partnerID}`
- `GET /api/admin/partners/{partnerID}/referrals`
- `POST /api/admin/partners/{partnerID}/referrals`
- `POST /api/admin/partners/{partnerID}/referrals/{referralID}/defer`
- `GET /api/partner/me`
- `GET /api/partner/catalog`
- `GET /api/partner/referrals`
- `GET /api/partner/coupon`
- `POST /api/partner/coupon`
- `GET /api/legal/status`
- `POST /api/legal/accept`

## Roadmap aprovado e status

A ordem abaixo substitui a lista anterior de sugestões e representa a prioridade oficial atual.

| Ordem | Entrega | Status | Observação |
|---:|---|---|---|
| 1 | `commercial_offers` + `orders` | ⏳ PLANEJADO — próximo | Base para vender cargos prontos e sob encomenda sem criar módulos vazios. |
| 2 | Registro do comprovante e `proof_received_at` | ⏳ PLANEJADO | Deve iniciar formalmente a contagem das até 48h e permitir calcular `delivery_due_at`. |
| 3 | PIX com QR Code / Copia e Cola | ⏳ PLANEJADO | Evolução do PIX atual; manter a chave oficial existente. |
| 4 | Link individual do parceiro por oferta/cargo | ⏳ PLANEJADO | Ex.: link com referência/cupom já aplicado e atribuição automática ao parceiro. |
| 5 | Checkout simples | ⏳ PLANEJADO | Nome, e-mail, telefone e oferta; evitar cadastro longo antes da compra. |
| 6 | Estrutura Asaas | ⏳ PLANEJADO | Só iniciar após conta Asaas pronta; checkout hospedado. |
| 7 | Webhook seguro e idempotente | ⏳ PLANEJADO | Persistir evento, evitar processamento duplicado e liberar acesso somente após confirmação válida. |
| 8 | Secrets do pagamento no Cloud Run/Secret Manager | ⏳ PLANEJADO | Nenhuma chave de API financeira no GitHub/frontend. |
| 9 | Separar indicação, venda, pagamento, acesso e comissão | ⏳ PLANEJADO | Status independentes para evitar confundir `DEFERIDO` com venda/pagamento. |
| 10 | Política operacional de comissão | ⏳ PLANEJADO | Definir percentual, elegibilidade, liberação e pagamento antes de automatizar repasses. |
| 11 | Configurações comerciais no Admin | ⏳ PLANEJADO | Migrar preço, desconto, PIX e parâmetros do arquivo TS para configuração administrativa. |
| 12 | Próxima melhor ação para o aluno | ⏳ PLANEJADO | Recomendar estudo com base em progresso e pendências. |
| 13 | Desempenho por tópico | ⏳ PLANEJADO | Evoluir indicadores de disciplina para granularidade de tópico. |
| 14 | Painel operacional de vendas | ⏳ PLANEJADO | Pedido → comprovante → pago → preparação → acesso liberado. |
| 15 | RBAC real (`STUDENT` / `PARTNER` / `ADMIN`) | ⏳ PLANEJADO | Substituir dependência de admin por e-mail fixo. |
| 16 | Favoritos, marcações e notas | ⏳ PLANEJADO | Área de revisão pessoal do aluno. |
| 17 | Notificações úteis via PWA | ⏳ PLANEJADO | Lembretes de estudo e pendências; evitar spam. |
| 18 | Depoimentos e métricas reais | ⏳ PLANEJADO | Somente após existirem dados e autorizações reais. |
| 19 | Página pública de venda por cargo | 🕒 POR ÚLTIMO | Aprovada, mas executar somente depois das etapas anteriores. |

## Itens deliberadamente adiados ou removidos

- ⏸️ **ADIADO — diagnóstico inicial do aluno** (antigo item 14 da pesquisa de melhorias);
- ⏸️ **ADIADO — prazo de acesso individual por produto** (antigo item 13); manter por enquanto a regra global de acesso até 31 de dezembro do ano do concurso;
- ⏸️ **ADIADO — Simulado Oficial APROVA específico** (antigo item 17);
- ⏸️ **ADIADO — política final de cancelamento/reembolso** (antigo item 20);
- ⏸️ **ADIADO — canal formal de privacidade/LGPD e suporte** (antigo item 21);
- ❌ **NÃO FAZER — combos de cursos** (antigo item 26).

## Próximo marco técnico

O próximo marco aprovado é criar a camada de venda sem alterar a arquitetura acadêmica existente:

1. migration para `commercial_offers`;
2. migration para `orders`;
3. gerar/sincronizar ofertas a partir dos 43 cargos do dataset de Trindade/PE;
4. identificar automaticamente ofertas com módulo publicado como `PRONTA_ENTREGA`;
5. manter demais ofertas vendáveis como `SOB_ENCOMENDA`;
6. vincular pedido a oferta, comprador, parceiro/cupom e valores;
7. não criar módulo acadêmico vazio para cargo ainda não produzido;
8. não publicar nem aplicar migration em produção sem autorização explícita.

## Validação e produção

- migrations `000020`, `000021` e `000022`: **não aplicadas em produção**;
- integração Asaas: **não implementada**;
- conta Asaas: aguardando criação/configuração pelo responsável;
- checkout de cartão: **não ativo**;
- PIX comercial: **configurado na branch**;
- fluxo admin de indicações: **implementado na branch**;
- termos: **minutas**, não finalizados juridicamente;
- build/CI completo após todas as últimas alterações: **ainda precisa ser validado**;
- deploy: **não autorizado**.

## Última atualização

13/09/2026 — README consolidado com status oficiais do Programa de Parceiros, fluxo administrativo de indicações marcado como implementado, configuração PIX e regras comerciais atualizadas, arquitetura futura de cartão via Asaas mantida como planejada e roadmap reordenado. Decidido que os 43 cargos do edital poderão existir como ofertas comerciais antes de haver módulo acadêmico pronto, usando `commercial_offers` + `orders`; cargos sem conteúdo serão vendidos como `SOB_ENCOMENDA`, e módulos acadêmicos vazios não deverão ser criados apenas para habilitar venda. Página pública de venda por cargo ficou por último. Diagnóstico inicial, prazo individual por produto, Simulado Oficial, política final de reembolso e canal formal LGPD/suporte foram adiados. Combos de cursos foram removidos do roadmap. Nenhum deploy ou migration de produção foi autorizado.
