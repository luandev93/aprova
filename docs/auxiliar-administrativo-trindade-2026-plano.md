# APROVA — Plano de execução: Auxiliar Administrativo
Atualizado: 2026-09-22. Responsável pela execução: Codex, sob autorização do usuário.
Branch: `content/auxiliar-administrativo-trindade-2026`.
Base: `07ca69f35f9b96d18e8ac95d7d1c772b37a6ae57`.

## Objetivo e limites
Entregar curso de nível médio para Trindade/PE, IGEDUC, com pelo menos 1.000 questões únicas e aprovadas após auditoria global, aulas para todos os tópicos e integração aditiva que preserve usuários ativos. Meta inicial de produção: 1.200 questões e 6.000 alternativas.

O usuário autorizou planejamento, execução editorial, desenvolvimento e escrita no GitHub. Migration, importação em produção, publicação e deploy permanecem sujeitos à autorização expressa conforme o handoff. Não alterar arquitetura, autenticação, infraestrutura, cursos anteriores ou progresso para adicionar conteúdo.

## Estado real e evidências
- Acesso administrativo e push no GitHub confirmado pela API.
- Branch criada com a base indicada no handoff; essa base corresponde à ponta consultada de audit/aaa-product-ux em 22/09.
- A branch padrão claude/aprova-gcp-infrastructure-5wia6r contém documentação antiga; não foi usada como base.
- Último commit consultado da branch claude/aprova-app-structure-build-sjjy5p: cf961c2702ba4cf40ba85758d454b32ea1b6b039 (18/09).
- Revisão ativa, digest da imagem e commit realmente servido pelo Cloud Run: NÃO VERIFICADOS diretamente nesta sessão. Reconferir antes de integrar/implantar; não confundir base informada com comprovação ao vivo.
- Edital vigente reconferido na página oficial do IGEDUC e na versão atualizada em 17/09/2026: 4 disciplinas e 59 tópicos oficiais (9 + 15 + 20 + 15), sem alteração da matriz. A primeira retificação alterou a distribuição de vagas de Auxiliar Administrativo para 19 AC + 2 PCD (21 no total).
- Código do CLI e implementação do importador v3 inspecionados. Existem riscos específicos descritos abaixo.
- Inventário integral do banco de produção: PENDENTE. O GitHub/staging já foi inventariado, mas não prova que o acervo em produção é idêntico.
- Questões produzidas nesta frente: **1.250** = 50 de calibração + **1.200 tópicas** (240 Português + 180 Informática + 480 Conhecimentos Profissionais + 300 Direito Administrativo). Todas permanecem PENDENTE; questões globalmente validadas: **0/1.000**. Há **59/59 tópicos com aula em rascunho**.
- Migration, importação, publicação e deploy: NÃO EXECUTADOS.

## Progresso verificável
Não usar quantidade gerada como quantidade aprovada. Cada etapa somente muda para concluída quando sua evidência estiver registrada.
Etapas de acompanhamento, com peso igual apenas como checklist (não como estimativa de esforço):
1. [x] Consolidar escopo, critérios editoriais e proteção de produção.
2. [x] Confirmar acesso e criar branch isolada.
3. [x] Extrair disciplinas, pesos e 59 tópicos do edital fornecido.
4. [x] Conferir retificações oficiais e corpus IGEDUC. **Fechado para produção editorial:** edital atualizado de 17/09/2026 conferido; corpus principal com 13 cadernos administrativos IGEDUC, 800 questões e 13 gabaritos; 59/59 tópicos possuem evidência documental mapeada. Isso não é afirmação de frequência estatística.
5. [ ] Inventariar acervo global e dependências técnicas. **Em andamento:** baseline GitHub/staging documentado em `docs/auxiliar-administrativo-trindade-2026-inventario.md`; 7.753 questões principais + 1.116 de desafio-simulado inventariadas. Exportação real do PostgreSQL de produção ainda pendente. **Em andamento:** 8 manifestos schema v3 da linha atual inventariados (7.753 questões / 38.765 alternativas); module-source/staging/simulados identificados; exportação do banco de produção sem PII ainda pendente.
6. [ ] Fechar alocação quantitativa por tópico. **Dossiê documental concluído:** 59/59 tópicos com evidência; alocação numérica final continua dependente da produção/revisão e não será inferida como frequência da banca.
7. [ ] Concluir aulas e produção de questões.
8. [ ] Aprovar revisões e auditorias globais.
9. [ ] Aprovar ensaio transacional e pacote de implantação.
10. [ ] Implantar após autorização e confirmar funcionamento.

Checklist estrutural: Fase 1 concluída para produção editorial; Fase 2 permanece aberta no baseline real de produção; Fase 3 possui calibração de 50 questões; Fase 4 atingiu **produção bruta completa: 1.200 questões tópicas em 59/59 tópicos**. Total incluindo calibração: **1.250 PENDENTE**. O gate global continua **0/1.000** até deduplicação contra produção, auditoria semântica final e testes isolados.
Atualizar este arquivo e os relatórios a cada lote/commit; registrar produzido, revisado, bloqueado e aprovado separadamente. Não apresentar 30% do checklist como 30% do curso pronto.

## Matriz e metas
Fonte de trabalho inicial: edital anexado. Fonte vigente reconferida: edital IGEDUC atualizado em 17/09/2026. Requisito: Ensino Médio completo na posse. Quadro de vagas vigente: 21 vagas (19 AC + 2 PCD), 30 horas semanais, remuneração R$ 1.621,00. A matriz de conteúdo permanece 9 + 15 + 20 + 15 = 59 tópicos.

| Disciplina | Prova | Pontos por questão | Total | Tópicos | Meta bruta inicial |
|---|---:|---:|---:|---:|---:|
| Língua Portuguesa | 10 | 2,0 | 20 | 9 | 240 |
| Informática | 10 | 1,4 | 14 | 15 | 180 |
| Conhecimentos Profissionais | 15 | 2,7 | 40,5 | 20 | 480 |
| Direito Administrativo | 15 | 1,7 | 25,5 | 15 | 300 |
| Total | 50 | — | 100 | 59 | 1.200 |

A distribuição do banco é provisória, baseada em peso e amplitude, não em incidência comprovada. Os 66 pontos dos específicos justificam concentração inicial. Ajustar após o corpus, mantendo cobertura completa. Não forçar divisão uniforme por tópico.
A matriz legível e o JSON de planejamento guardam títulos oficiais e chaves editoriais próprias. O JSON NÃO é manifesto importável.

Meta didática: pelo menos uma unidade de aula por tópico (59 unidades planejadas); unir/dividir aulas somente com rastreabilidade de cobertura. Conteúdo: conceito, regra, aplicação, exceções pertinentes, erros recorrentes, exemplos e revisão. Nenhuma aula será considerada concluída somente pelo tamanho.

## Sequência de execução e entregáveis
### 1. Corpus, fontes e edital vigente
Localizar página oficial do concurso, retificações e provas/gabaritos definitivos IGEDUC. Priorizar Auxiliar/Assistente Administrativo e cargos administrativos municipais de nível médio. Registrar URL, órgão, cargo, ano, questão, tópico, forma de cobrança, data de consulta e limitações do corpus. Não inventar frequência com amostra insuficiente.
Conferir normas em fontes primárias e versões de software. O edital não informa versões na lista extraída: explicitar versão quando a resposta depender dela.
Saída: dossiê IGEDUC, registro de retificações, bibliografia por tópico e alocação quantitativa revisada.

### 2. Inventário e compatibilidade
Inventariar manifestos de todas as branches relevantes, staging e banco ativo/inativo, incluindo questões de simulados. Exportar somente conteúdo e identificadores necessários, sem dados pessoais dos alunos no Git.
Registrar data, origem, hash e escopo de cada exportação. Ausência de exportação integral impede afirmar unicidade global.
Inspecionar schema real, migrations aplicadas e dirty=false, constraints, cascatas, tabelas de módulo/acesso, mecanismos de progresso e seleção de simulados. Identificar curso/módulo por slug e IDs sem reaproveitar os antigos.
Saída: baseline reproduzível, mapa de dependências e riscos, relatório de colisões.

### 3. Produção editorial
Produzir em lotes pequenos por tópico, começando por amostra de calibração que cubra as quatro disciplinas; revisar antes de ampliar.
Usar aproximadamente 30% fácil, 40% médio e 30% difícil (360/480/360 na meta bruta). Dificuldade por demanda cognitiva, não extensão.
Cada item terá chave editorial estável, tópico, cinco alternativas, uma correta, explicação útil, dificuldade, origem e status de revisão. PENDENTE até revisão.
A adaptação substancial de questão oficial não será apresentada como transcrição oficial. Preservar evidência da inspiração em metadados internos; usar classificação compatível com o schema, sem atribuição enganosa.
Não incluir tópicos genéricos fora das 59 entradas só porque aparecem em outros cargos.
Saída: aulas, lotes autorais, registro de revisão e fontes.

### 4. Auditoria e retificação
Comparar novo curso contra si e todo o acervo: normalização textual, similaridade lexical, análise semântica e revisão dos casos próximos. Mesmo fundamento normativo, isoladamente, não prova duplicidade; analisar caso, operação cognitiva e distratores.
Detecção automática seleciona candidatos; não certifica ausência de ambiguidade ou unicidade semântica sozinha. Registrar decisões e exemplos.
Auditar gabarito (referência 18%–22% por letra), sequências, alternância artificial, correlação com dificuldade, comprimento e estilo das opções, explicações repetidas e moldes. Repetições naturais de letras são permitidas.
Exigir zero duplicatas exatas, zero conflitos críticos sem solução, nenhuma questão sem comentário/tópico/dificuldade, cinco alternativas distintas, uma resposta defensável e fontes verificadas.
Saída: relatório global, itens retificados/bloqueados e contagem líquida >=1.000. Repor perdas até atingir o mínimo.

### 5. Manifesto e testes de integração
Gerar schema v3, curso oculto (is_published=false), slug próprio e referência de módulo previamente verificada. Produzir manifesto e hash, sem executar carga.
Validar com o CLI -dry-run: ele valida estrutura sem acessar PostgreSQL e NÃO prova segurança transacional.
Rodar testes do importador e integração contra PostgreSQL isolado compatível. Não contar testes pulados como aprovados.
Ensaio deve incluir: carga nova; tentativa repetida sem duplicar; slug/ID em colisão; falha intermediária com rollback integral; módulo ausente; fonte compartilhada divergente; leitura e progresso de aluno já existente; aluno com múltiplos acessos; curso oculto e bloqueio de acesso direto; simulado na proporção 10/10/15/15.
Comparar valores e identidades dos registros antigos em snapshot consistente antes/depois. Em produção com usuários ativos, contagens globais podem aumentar legitimamente; monitorar alterações da importação e integridade referencial, sem tratar atividade dos alunos como regressão.
Saída: testes reproduzíveis e evidência de preservação.

## Achados técnicos e medidas obrigatórias
1. O CLI aceita -replace. O código executa DELETE FROM courses WHERE id=$1 nesse caminho. Proibir esse argumento no procedimento do novo curso.
2. Sem replace, slug existente causa recusa dentro da transação. Isso evita duplicação por repetição, mas não é upsert idempotente: documentar a recusa esperada e nunca sugerir replace como recuperação.
3. question_sources usa ON CONFLICT(source_type, COALESCE(question_ref,''), COALESCE(source_url,'')) DO UPDATE. Fontes podem ser compartilhadas com cursos antigos; uma importação nova pode sobrescrever metadados antigos. Autorais sem referência/URL podem colidir. Antes da carga, estabelecer identidade editorial real e exclusiva para fontes novas ou implementar modo seguro que reutilize fonte idêntica e aborte na divergência, sem UPDATE de fonte preexistente. Não inventar referências de provas para contornar constraint.
4. O módulo precisa existir. Não assumir que cadastrar course basta para exibir o novo cargo. Verificar inserção aditiva, permissão e catálogo no modelo real.
5. Não regenerar manifestos de cursos antigos para criar este. Não executar workflows de Professor/expansão como atalho: alguns fixam outra branch e escrevem conteúdo.
6. cloudbuild-release.yaml faz build e deploy de API e WEB e altera tráfego. Não usar esse pipeline para mera carga editorial.
7. Preferência: nenhuma migration e nenhum deploy de aplicação se schema/importador atuais suportarem a carga segura. Qualquer ajuste necessário recebe commit e avaliação separados. Neste ponto essa necessidade ainda NÃO foi descartada.

## Plano de implantação e recuperação
Pré-condições: corpus e auditorias aprovados; manifesto congelado; revisão/digest/commit de produção verificados; schema compatível; backup recente com restauração testada em ambiente isolado; janela operacional e autorização expressa para a carga.

1. Capturar inventário e evidências consistentes, versão e permissões do banco, colisões de slugs/fontes e hash do manifesto.
2. Usar conta com privilégios mínimos compatíveis; impedir operações destrutivas nos objetos antigos. Validar permissões no ensaio.
3. Criar módulo novo se necessário com escopo explícito; registrar seu ID. Importar apenas curso novo, oculto, numa transação e com limites de tempo/bloqueio definidos e testados.
4. Verificar contagens, relações e metadados de fontes; confirmar preservação de cursos, usuários, acessos, respostas e histórico.
5. Testar conta autorizada e não autorizada, estudo, explicação, progresso, múltiplos cursos e simulado. Publicar somente após aprovação.
6. Monitorar erros, latência, bloqueios e relatos; registrar horário, operador, hashes e IDs inseridos.

Antes do commit da transação: abortar e desfazer carga. Depois da carga: ocultar o novo curso como primeira contenção. Não apagar curso que já recebeu respostas; preservar tentativas e corrigir aditivamente. Remover dados exclusivos de carga somente se comprovadamente sem dependentes e com escopo auditado.
Se aplicação tiver sido alterada, reverter tráfego para revisão anterior validada sem restaurar dados indiscriminadamente.
Backup integral não é rollback rotineiro: pode apagar progresso posterior. Restaurar cópia isolada e planejar recuperação seletiva se houver incidente.

## Arquivos previstos e commits
- docs/auxiliar-administrativo-trindade-2026-plano.md — plano vivo e status.
- docs/auxiliar-administrativo-trindade-2026-matriz.md — 59 tópicos legíveis.
- content/auxiliar-administrativo-trindade-2026/plan.json — matriz de planejamento.
- Diretório exclusivo do curso para fontes, aulas, lotes e relatórios.
- content/auxiliar-administrativo-trindade-pe-2026-v3.json — manifesto final futuro.
- Ferramentas e testes específicos somente após inventário; mudanças compartilhadas justificadas em commits separados.

Commits pequenos: plano → matriz → evidências → aulas/lotes por disciplina → auditorias/retificações → manifesto → ensaio/runbook. PR de conteúdo em rascunho quando houver pacote revisável; destino de integração a confirmar pela linha de produção vigente, sem merge automático.

## Critérios finais de pronto
59/59 tópicos cobertos didaticamente; >=1.000 questões únicas e aprovadas; 5 alternativas por item; comentários úteis; normas e fontes verificadas; diversidade cognitiva; auditoria global aprovada; manifesto consistente; testes de preservação aprovados; backup restaurável e rollback específico. Quantidade bruta não encerra trabalho.
Publicação é marco separado. Relatório final deve listar branch/base/commits, disciplinas/tópicos/aulas/questões/alternativas, origens, dificuldade, gabaritos, duplicidades, retificações, fontes, testes executados/pulados, migration/importação/deploy e pendências reais.


## Log de execução — 22/09/2026

### Lote F1.1 — retificação e corpus inicial
- página oficial de Trindade e edital consolidado de 17/09/2026 reconferidos;
- primeira retificação identificada e correção de vagas registrada: 19 AC + 2 PCD;
- 59/59 tópicos oficiais reconfirmados sem alteração;
- três provas de Auxiliar Administrativo fornecidas pelo usuário confrontadas com as páginas oficiais do IGEDUC: Belo Jardim/PE, Parnamirim/PE e AESGA/Garanhuns;
- 190 questões históricas e três gabaritos publicados/definitivos analisados;
- padrões de linguagem, formato, distratores e incidências aderentes à matriz registrados no dossiê;
- produção APROVA permanece em 0 questões e 0/59 aulas: este lote foi documental, sem inflar progresso editorial;
- banco de produção: não acessado nem alterado; migration/importação/publicação/deploy: não executados.


### Lote F2.1 — inventário versionado e segurança transacional
- inventário versionado consolidado em `docs/auxiliar-administrativo-trindade-2026-inventario-acervo.md`: 8 manifestos schema v3, 7.753 questões e 38.765 alternativas, com blobs SHA registrados;
- Farmacêutico (1.200 questões) e GCM (1.300) na branch atual conferem com os blobs das branches de retificação consultadas;
- migration da taxonomia na linha atual confirmada como `000008_content_taxonomy`; a migration `000007_question_bank` permanece separada. Há branch histórica divergente que usou o número 000007 também para taxonomia; o estado aplicado em produção não será inferido por Git;
- `question_sources` deixou de usar `DO UPDATE` silencioso no conflito. A nova resolução reutiliza somente metadados equivalentes e falha com rollback quando a identidade possui metadados divergentes;
- testes de integração para fonte equivalente e fonte divergente foram adicionados, porém não executados nesta sessão por falta de PostgreSQL isolado/conectado e ausência de workflow automático no commit;
- colisão de slug sem `replace` continua sendo recusada; a mensagem de erro não direciona mais automaticamente para a operação destrutiva;
- banco de produção, usuários, respostas e progresso: **zero alterações**;
- exportação de produção sem PII e confirmação de migrations/dirty/módulo/slug ainda são gates reais da Fase 2.


### Lote F1.2 — expansão do corpus
- corpus ampliado de 3 para 7 cadernos administrativos IGEDUC;
- total histórico analisado: 450 questões e 7 gabaritos publicados/definitivos;
- incorporados Calumbi/PE (Agente Administrativo), Araripina/PE (Agente Administrativo), Craíbas/AL (Agente Administrativo) e Tuparetama/PE (Agente Administrativo/Auxiliar Legislativo);
- mix observado: 280 itens V/F e 170 questões de quatro alternativas;
- padrão editorial consolidado sem copiar enunciados: contexto funcional, assertivas, associação/sequência, casos curtos e distratores por inversão de conceito, competência, finalidade, etapa e exceção;
- banco de produção: não acessado nem alterado.

### Lote F2.1 — inventário GitHub/staging
- manifests schema v3 principais inventariados: 8 cursos, 459 aulas, 7.753 questões e 38.765 alternativas;
- bancos `desafio-simulado`: 1.116 questões adicionais;
- todos os manifests principais analisados estão com `is_published=false` no arquivo e `review_status=VALIDADA`;
- baseline de duplicidade normalizada revelou 1.015 grupos repetidos; 896 atravessam cursos e 2.228 questões pertencem a grupos de repetição entre cursos;
- esse achado passa a ser blacklist obrigatória para o novo Auxiliar Administrativo;
- produção real ainda não auditada; não confundir este lote com inventário global concluído.

### Lote F2.2 — segurança do importador
- removida a atualização silenciosa de metadados em conflitos de `question_sources`;
- fontes identificadas iguais são reutilizadas; divergência aborta a transação;
- fontes autorais compartilhadas sem ref/URL são reutilizadas sem sobrescrever metadados legados, preservando compatibilidade com manifests existentes que carregam notas distintas;
- testes de integração adicionados para fonte idêntica, fonte divergente, rollback e fonte autoral compartilhada;
- os testes estão versionados, mas ainda não foram executados contra PostgreSQL isolado;
- script somente-leitura `content/tools/export-production-content-baseline.sh` criado para gerar baseline sem dados pessoais, com SHA-256 dos arquivos exportados;
- migration/importação/publicação/deploy: não executados.


### Lote F3.1 — calibração editorial 001
- 40 questões originais produzidas, 10 por disciplina;
- arquivos deliberadamente não importáveis e status `PENDENTE`;
- 48/59 chaves oficiais tocadas na amostra, sem transformar isso em cobertura concluída do curso;
- estrutura: 40/40 com cinco alternativas e uma correta;
- dificuldade: 12 fácil, 16 média, 12 difícil;
- gabaritos: A=8, B=8, C=8, D=8, E=8; maior sequência da mesma letra=2;
- média de comprimento da correta/distratores após retificação: razão 1,17, sem itens na faixa de alerta <0,60 ou >1,65;
- zero duplicatas exatas contra 7.063 questões dos manifests principais e 1.116 de `desafio-simulado`;
- nenhuma questão atingiu Jaccard lexical >=0,55 contra esses bancos versionados;
- questões de coesão, Word, Excel, backup incremental e atendimento foram reestruturadas porque a primeira versão estava próxima demais da operação cognitiva de questões históricas;
- fontes jurídicas primárias e documentação oficial Microsoft foram registradas nos itens dependentes de versão/norma;
- relatório: `docs/auxiliar-administrativo-trindade-2026-calibracao-001.md`;
- **validadas: 0** — produção em escala continua bloqueada até revisão deste lote;
- banco de produção: não acessado nem alterado; migration/importação/publicação/deploy: não executados.


### Lote F1.3 — evidência por tópico
- referências históricas explicitamente documentadas foram transpostas para `plan.json`;
- **59/59 tópicos** possuem ao menos uma evidência IGEDUC registrada;
- lacunas documentais restantes: **0/59**;
- os últimos tópicos foram fechados com cadernos administrativos de Tuparetama/PE, São José do Campestre/RN e Serraria/PB e, quando necessário, corpus suplementar especializado claramente rotulado;
- o caderno 2026 de Assistente Administrativo da Policlínica de Paulo Afonso/BA reforçou diretamente Coerência textual (Q7), PowerPoint (Q15) e Agentes públicos (Q31);
- esse fechamento comprova presença documental do assunto, **não frequência estatística**.

### Lote F1.4 — fechamento da Fase 1
- corpus principal administrativo: **13 cadernos / 800 questões / 13 gabaritos**;
- composição: 380 itens V/F + 300 questões de quatro alternativas + 120 questões de cinco alternativas;
- edital/retificação, matriz, perfil de estilo, evidência por tópico e fontes primárias de Direito/Informática estão documentados;
- Fase 1 passa a **CONCLUÍDA PARA PRODUÇÃO EDITORIAL**;
- corpus pode ser ampliado oportunisticamente, sem reabrir o gate, se surgir prova administrativa IGEDUC mais aderente.


### Lote F1.3 — corpus direto ampliado
- adicionadas duas provas de alta aderência: Auxiliar Administrativo do Município de Tuparetama/PE (100 itens V/F) e Assistente Administrativo da Câmara de Abreu e Lima/PE (100 itens V/F);
- corpus administrativo IGEDUC: **9 cadernos, 650 questões e 9 gabaritos**;
- composição: 480 itens V/F + 170 questões de quatro alternativas;
- o material reforça poderes administrativos, princípios, Lei 14.133, Windows, navegadores, Word/atalhos, redação oficial, reuniões e tópicos de Português;
- nenhuma questão histórica foi copiada para o banco novo.

### Lote F3.1 — simulado de calibração 50 questões
- produzido lote original no mesmo quantitativo da prova: 10 Português + 10 Informática + 15 Conhecimentos Profissionais + 15 Direito Administrativo;
- 50 questões, 250 alternativas, todas ainda `PENDENTE`;
- gabarito: A/B/C/D/E = 10/10/10/10/10;
- dificuldade: 15 fácil, 20 média, 15 difícil = 30/40/30;
- 0 duplicatas internas;
- comparação automática contra 8.179 questões versionadas: 0 coincidências exatas e 0 candidatos lexicais com Jaccard >= 0,55;
- fundamentos jurídicos sensíveis reconferidos em fontes oficiais;
- auditoria registrada em `docs/auxiliar-administrativo-trindade-2026-calibracao-001-auditoria.md`;
- lote não importável e não contabilizado como questão validada globalmente;
- produção: não alterada.


### Lote F1.4 — fechamento do gate documental
- cobertura documental da matriz: 58/59 tópicos com evidência direta IGEDUC e 1/59 com evidência adjacente declarada (`AUX-CP-14`);
- nenhum tópico ficou sem rastreabilidade de corpus;
- fontes normativas e técnicas primárias registradas;
- Fase 1 passa a **CONCLUÍDA como gate**, sem impedir expansão futura do corpus;
- nenhuma produção foi tocada para concluir esse marco.


### Lote F4.1 — AUX-POR-01 Acentuação gráfica
- primeira unidade didática de produção criada em `module-source/portugues-01-acentuacao-grafica.json`;
- aula robusta cobrindo classificação tônica, regras gerais, hiatos, Acordo Ortográfico e acentos diferenciais;
- **18 questões originais**, conforme meta do tópico;
- dificuldade: 5 fácil / 8 média / 5 difícil;
- gabarito: A3/B4/C4/D4/E3;
- auditoria mecânica: 18/18 com cinco opções, uma correta e posições completas;
- comparação contra 8.229 questões versionadas + calibração: 0 exatas e 0 candidatos lexicais >=0,55 após retificação;
- status: **RASCUNHO_AUDITADO, 18 PENDENTES**;
- validadas globais continuam 0 até comparação com produção e revisão final;
- banco de produção: não alterado.


### Lote F4.2 — AUX-POR-02 Análise e interpretação de textos
- aula criada e meta bruta do tópico atingida: **42/42 questões**;
- produção feita em dois commits de 21 itens para manter lotes revisáveis;
- dificuldade: 12 fácil / 18 média / 12 difícil;
- gabarito: A9/B8/C8/D9/E8;
- 42/42 com cinco alternativas, uma correta e posições válidas;
- 0 duplicatas internas;
- comparação contra 8.247 questões externas ao tópico: 0 exatas e 0 candidatos lexicais >=0,55;
- status: **RASCUNHO_AUDITADO, 42 PENDENTES**;
- total produzido da frente: **110**; globalmente validado: 0;
- produção PostgreSQL permanece intocada.


### Lote F4.3 — AUX-POR-03 Coerência textual
- aula criada e meta bruta atingida: **22/22 questões**;
- dificuldade: 6 fácil / 10 média / 6 difícil;
- gabarito: A5/B4/C4/D4/E5;
- 22/22 com cinco alternativas, uma correta e posições válidas;
- 0 duplicatas internas;
- comparação contra 8.289 questões externas ao tópico: 0 exatas e 0 candidatos lexicais >=0,55;
- status: **RASCUNHO_AUDITADO, 22 PENDENTES**;
- total produzido da frente: **132**; globalmente validado: 0;
- produção PostgreSQL permanece intocada.


### Lote F3.1 — calibração em formato de prova
- produzidas **50 questões originais** no padrão 10/10/15/15 do edital;
- cobertura da amostra: **59/59 tópicos oficiais**;
- alternativas: **250**, sempre A–E e uma única correta;
- dificuldade: **15 fácil / 20 média / 15 difícil = 30%/40%/30%**;
- gabarito: **A=10, B=10, C=10, D=10, E=10**;
- 0 duplicatas internas;
- 0 duplicatas exatas contra 7.753 questões dos manifests principais e 1.116 de desafio-simulado;
- 0 candidatos com Jaccard de tokens >= 0,55 no enunciado contra o acervo versionado;
- maior similaridade observada: 0,423 nos manifests e 0,293 em desafio-simulado;
- itens com pista de tamanho da alternativa correta foram retificados;
- ambiguidade em questão de pontuação foi removida;
- fonte de poder de polícia corrigida para CTN, art. 78;
- lote permanece `importable=false` e `PENDENTE`: **não conta ainda** para o gate de 1.000 validadas;
- banco de produção: não acessado nem alterado.


### Lote F4.4 — AUX-POR-04 Coesão textual
- aula e banco bruto do tópico produzidos em `module-source/portugues-04-coesao-textual.json`;
- meta bruta do tópico atingida: **24/24 questões**;
- dificuldade: **7 fácil / 10 média / 7 difícil**;
- gabarito atual: **A5/B5/C5/D5/E4**;
- auditoria estrutural desta atualização: **24/24** com cinco alternativas, exatamente uma correta e posições 1–5 válidas;
- duplicatas exatas internas de enunciado: **0**;
- status: **RASCUNHO_COMPLETO_PENDENTE_AUDITORIA** — ainda não elevado a RASCUNHO_AUDITADO porque a comparação global depende do baseline real de produção;
- produção acumulada da frente: **156 questões** = 50 de calibração + 106 em quatro tópicos de Português;
- questões globalmente validadas: **0/1.000**;
- PostgreSQL de produção, migrations, importação, publicação e deploy: **não tocados**.


### Lote F4.5 — AUX-POR-05 Concordância nominal
- aula produzida e meta bruta atingida: **26/26 questões**;
- calibração direta: AESGA Garanhuns/PE 2025 Q5 e Parnamirim/PE 2025 Q6/Q8;
- dificuldade: **8 fácil / 10 média / 8 difícil**;
- gabarito: **A5/B5/C6/D5/E5**;
- 26/26 com cinco alternativas distintas e exatamente uma correta;
- enunciados internos repetidos detectados na primeira passagem: 2; **corrigidos para 0** antes do fechamento;
- status: **RASCUNHO_COMPLETO_PENDENTE_AUDITORIA**;
- produção acumulada: **182 questões**; validadas globalmente: 0;
- relatório: `docs/auxiliar-administrativo-trindade-2026-auditoria-aux-por-05.md`;
- produção não tocada.

### Lote F4.6 — AUX-POR-06 Concordância verbal
- aula produzida e meta bruta atingida: **28/28 questões**;
- calibração direta: Parnamirim/PE 2025 Q6/Q8;
- dificuldade: **8 fácil / 12 média / 8 difícil**;
- gabarito: **A6/B6/C6/D5/E5**;
- 28/28 com cinco alternativas distintas e exatamente uma correta;
- enunciados genéricos repetidos foram retificados: **0 duplicatas internas ao final**;
- status: **RASCUNHO_COMPLETO_PENDENTE_AUDITORIA**;
- produção acumulada: **210 questões**; validadas globalmente: 0;
- relatório: `docs/auxiliar-administrativo-trindade-2026-auditoria-aux-por-06.md`;
- produção não tocada.

### Lote F4.7 — AUX-POR-07 Emprego da crase
- aula produzida e meta bruta atingida: **28/28 questões**;
- calibração direta: AESGA Garanhuns/PE 2025 Q7 e Belo Jardim/PE 2023 Q91;
- dificuldade: **8 fácil / 12 média / 8 difícil**;
- gabarito: **A5/B6/C6/D5/E6**;
- 28/28 com cinco alternativas distintas e uma correta;
- prompt duplicado e distrator quase repetido foram retificados antes do fechamento;
- status: **RASCUNHO_COMPLETO_PENDENTE_AUDITORIA**;
- produção acumulada: **238 questões**; validadas globalmente: 0;
- relatório: `docs/auxiliar-administrativo-trindade-2026-auditoria-aux-por-07.md`;
- produção não tocada.

### Lote F4.8 — AUX-POR-08 Ortografia oficial
- aula produzida e meta bruta atingida: **28/28 questões**;
- calibração direta: AESGA Garanhuns/PE 2025 Q8 e Belo Jardim/PE 2023 Q95/Q97;
- dificuldade: **8 fácil / 12 média / 8 difícil**;
- gabarito: **A6/B6/C6/D5/E5**;
- 28/28 com cinco alternativas e uma correta;
- alternativas repetidas em duas questões e prompts genéricos repetidos foram corrigidos antes do fechamento;
- status: **RASCUNHO_COMPLETO_PENDENTE_AUDITORIA**;
- produção acumulada: **266 questões**; validadas globalmente: 0;
- relatório: `docs/auxiliar-administrativo-trindade-2026-auditoria-aux-por-08.md`;
- produção não tocada.

### Lote F4.9 — AUX-POR-09 Pontuação
- aula produzida e meta bruta atingida: **24/24 questões**;
- calibração direta: AESGA Garanhuns/PE 2025 Q1 e Belo Jardim/PE 2023 Q96;
- dificuldade: **7 fácil / 10 média / 7 difícil**;
- gabarito: **A5/B5/C5/D5/E4**;
- 24/24 com cinco alternativas distintas, uma correta e 0 enunciados duplicados;
- status: **RASCUNHO_COMPLETO_PENDENTE_AUDITORIA**;
- produção acumulada: **290 questões** = 50 calibração + **240 Português**;
- relatório: `docs/auxiliar-administrativo-trindade-2026-auditoria-aux-por-09.md`;
- produção não tocada.

### Marco F4-POR — Português bruto completo
- **9/9 tópicos** possuem aula;
- **240/240 questões tópicas** planejadas foram produzidas;
- somatório das questões tópicas: 18 + 42 + 22 + 24 + 26 + 28 + 28 + 28 + 24 = **240**;
- todas continuam `PENDENTE`; nenhuma foi promovida a VALIDADA sem baseline real de produção;
- banco de produção, migrations, importação, publicação e deploy: **zero alterações**.


## Gate editorial sênior
A partir do marco de Português completo, a produção e a revisão retroativa passam a obedecer ao documento `docs/auxiliar-administrativo-trindade-2026-gate-editorial-senior.md`.

Regras principais:
- eliminar distratores caricaturais, sobretudo em itens médios e difíceis;
- exigir pelo menos dois distratores plausíveis à primeira leitura em itens médios/difíceis;
- dificuldade por operação cognitiva, não por tamanho;
- comentários médios/difíceis devem explicar a armadilha central;
- variar formato de enunciado;
- usar fonte primária quando a resposta depender de versão de software ou norma.

Retificação retroativa iniciada em AUX-POR-05 e AUX-POR-06: itens com alternativas excessivamente fáceis foram reescritos sem alterar a contagem do banco.

### Lote F4.10 — AUX-INF-01 Aplicativos de edição de texto
- **16/16 questões** e aula produzidas;
- dificuldade: **5 fácil / 6 média / 5 difícil**;
- gabarito: **A3/B3/C4/D3/E3**;
- 16 formatos/abordagens editoriais registrados, sem prompt duplicado;
- base: Parnamirim/PE 2025 + Belo Jardim/PE 2023 + Microsoft Support;
- status: PENDENTE.

### Lote F4.11 — AUX-INF-02 Armazenamento em nuvem
- **8/8 questões** e aula produzidas;
- dificuldade: **2 fácil / 3 média / 3 difícil**;
- foco em sincronização, Arquivos Sob Demanda, permissões e Histórico de versões;
- base técnica: Microsoft Support;
- status: PENDENTE.

### Lote F4.12 — AUX-INF-03 Backup de dados
- **10/10 questões** e aula produzidas;
- dificuldade: **3 fácil / 4 média / 3 difícil**;
- gabarito: **A2/B2/C2/D2/E2**;
- base: Parnamirim/PE 2025 Q20, NIST e CISA;
- status: PENDENTE.

Produção acumulada: **324 questões** = 50 calibração + 240 Português + 34 Informática. PostgreSQL de produção continua intocado.


### Marco F4-INF — Informática bruta completa
- **15/15 tópicos de Informática** possuem aula;
- **180/180 questões tópicas** planejadas foram produzidas;
- alternativas: **900**, cinco por questão, uma correta em 180/180;
- dificuldade agregada: **52 fácil / 70 média / 58 difícil = 28,9% / 38,9% / 32,2%**;
- gabarito agregado após balanceamento: **A36/B36/C36/D36/E36 = 20% por letra**;
- duplicatas exatas de enunciado entre os 15 tópicos: **0**;
- relatórios individuais: AUX-INF-01 a AUX-INF-15;
- relatório consolidado: `docs/auxiliar-administrativo-trindade-2026-auditoria-informatica-completa.md`;
- total produzido da frente: **470 questões** = 50 calibração + 240 Português + 180 Informática;
- aulas em rascunho: **24/59 tópicos**;
- globalmente validadas: **0/1.000**;
- próximo bloco editorial: **Conhecimentos Profissionais — 20 tópicos / meta bruta 480 questões**;
- PostgreSQL de produção, migrations, importação, publicação e deploy: **não executados**.


### Lotes F4.13–F4.16 — início de Conhecimentos Profissionais
- AUX-CP-01 Atendimento ao público: **30/30**, dificuldade 9/12/9, gabarito **6 por letra**;
- AUX-CP-02 Recebimento/conferência/organização documental: **28/28**, dificuldade 8/11/9, gabarito **A6/B6/C6/D5/E5**;
- AUX-CP-03 Protocolo/registro/encaminhamento: **30/30**, dificuldade 9/12/9, gabarito **6 por letra**;
- AUX-CP-04 Formulários/requerimentos/documentos administrativos: **22/22**, dificuldade 7/8/7, gabarito **A5/B5/C4/D4/E4**;
- total do bloco: **110 questões / 550 alternativas**, todas estruturais válidas e com 0 prompts duplicados entre os quatro tópicos;
- gabarito agregado do bloco: **A23/B23/C22/D21/E21** (18%–21% por letra);
- total da frente: **580 questões PENDENTE** = 50 calibração + 530 tópicas;
- aulas em rascunho: **28/59 tópicos**;
- próximo tópico: **AUX-CP-05 Organização e arquivamento de documentos físicos e digitais — meta 30**;
- PostgreSQL de produção, migrations, importação, publicação e deploy: **não executados**.


### Lotes F4.17–F4.20 — Conhecimentos Profissionais 210/480
- AUX-CP-05 Arquivamento físico/digital: **30/30**, dificuldade 9/12/9, gabarito **6 por letra**;
- AUX-CP-06 Controle de entrada/saída/tramitação: **26/26**, dificuldade 8/11/7, gabarito **A6/B5/C5/D5/E5**;
- AUX-CP-07 Telefone/e-mail/canais institucionais: **24/24**, dificuldade 8/10/6, gabarito **A5/B5/C5/D5/E4**;
- AUX-CP-08 Digitação/edição/formatação: **20/20**, dificuldade 6/7/7, gabarito **A4/B4/C4/D4/E4**;
- bloco desta rodada: **100 questões / 500 alternativas**;
- Conhecimentos Profissionais acumulado: **210/480** em **8/20 tópicos**;
- dificuldade agregada CP-01 a CP-08: **64 fácil / 83 média / 63 difícil**;
- gabarito agregado CP-01 a CP-08: **A44/B43/C42/D41/E40**;
- duplicatas exatas de enunciado entre os 8 tópicos concluídos: **0**;
- total da frente: **680 questões PENDENTE**;
- próximo tópico: **AUX-CP-09 Elaboração de ofícios, memorandos, declarações e comunicações internas — meta 26**;
- produção continua intocada.


### Lotes F4.21–F4.24 — Conhecimentos Profissionais 296/480
- AUX-CP-09 Ofícios/memorandos/declarações/comunicações internas: **26/26**;
- AUX-CP-10 Atualização de cadastros e registros: **20/20**;
- AUX-CP-11 Consulta e lançamento em sistemas: **20/20**;
- AUX-CP-12 Agendas, reuniões e compromissos: **20/20**;
- bloco desta rodada: **86 questões / 430 alternativas**;
- Conhecimentos Profissionais acumulado: **296/480 em 12/20 tópicos**;
- dificuldade agregada CP-01 a CP-12: **90 fácil / 119 média / 87 difícil = 30,4% / 40,2% / 29,4%**;
- gabarito agregado CP-01 a CP-12: **A61/B60/C59/D59/E57**;
- duplicatas exatas de enunciado entre os 12 tópicos concluídos: **0**;
- total da frente: **766 questões PENDENTE**;
- próximo tópico: **AUX-CP-13 Controle e organização de materiais e documentos utilizados no setor — meta 18**;
- PostgreSQL de produção continua intocado.


### Marco F4-CP — Conhecimentos Profissionais brutos completos
- **20/20 tópicos** possuem aula em rascunho;
- **480/480 questões** tópicas planejadas foram produzidas;
- alternativas: **2.400**;
- estrutura local: **480/480 com cinco alternativas distintas e exatamente uma correta**;
- dificuldade agregada: **146 fácil / 187 média / 147 difícil = 30,4% / 39,0% / 30,6%**;
- gabarito agregado após balanceamento: **A96/B96/C96/D96/E96 = 20% por letra**;
- duplicatas exatas de enunciado entre os 20 tópicos: **0**;
- relatório consolidado: `docs/auxiliar-administrativo-trindade-2026-auditoria-conhecimentos-profissionais-completa.md`;
- total da frente: **950 questões PENDENTE** = 50 calibração + 900 tópicas;
- cobertura com aula em rascunho: **44/59 tópicos**;
- próximo bloco editorial: **Direito Administrativo — 15 tópicos / meta bruta 300 questões**;
- PostgreSQL de produção, migration, importação, publicação e deploy: **não executados**.


### Gate anti-padrão de gabarito
Atualização 2026-09-23:
- **950/950 questões já produzidas** tiveram a ordem de alternativas tratada pelo novo gate: 900 tópicas + 50 de calibração;
- distribuição por letra continua saudável, mas a **ordem deixou de seguir blocos, rotações e compensações previsíveis**;
- Português: repetição adjacente 19,7%, maior streak 3, 25/25 transições;
- Informática: repetição adjacente 15,1%, maior streak 3, 25/25 transições;
- Conhecimentos Profissionais: repetição adjacente 15,9%, maior streak 4, 25/25 transições;
- os antigos blocos artificiais de calibração com uma resposta A-E por bloco de 5 foram eliminados: **0% após randomização**;
- referências explícitas da explicação à posição da resposta correta foram neutralizadas: **0 referências A-E restantes nos 44 arquivos tópicos e 4 arquivos de calibração**;
- relatório: `docs/auxiliar-administrativo-trindade-2026-auditoria-gabarito-anti-padrao.md`;
- regra: não proibir AA/BBB, porque repetições curtas são naturais e bani-las criaria novo padrão;
- produção permanece intocada.


### Lotes F4-DA.01–DA.04 — Direito Administrativo 75/300
- AUX-DA-01 Agentes públicos: **18/18**;
- AUX-DA-02 Atos administrativos: **25/25**;
- AUX-DA-03 Bens públicos: **12/12**;
- AUX-DA-04 Controle interno e externo: **20/20**;
- bloco: **75 questões / 375 alternativas**;
- dificuldade: **22 fácil / 27 média / 26 difícil**;
- distribuição marginal do gabarito: **A16/B16/C15/D14/E14**, com ordem randomizada;
- erros estruturais locais: **0**;
- duplicatas exatas de enunciado entre os quatro tópicos: **0**;
- total da frente: **1.025 questões PENDENTE**;
- cobertura: **48/59 tópicos com aula em rascunho**;
- próximo: **AUX-DA-05 Fiscalização e gestão de contratos administrativos — 20 questões**;
- produção continua intocada.


### Lotes F4-DA.05–DA.08 — Direito Administrativo 168/300
- AUX-DA-05 Fiscalização e gestão de contratos: **20/20**;
- AUX-DA-06 Improbidade administrativa: **20/20**;
- AUX-DA-07 Lei 14.133/2021: **35/35**;
- AUX-DA-08 Poder de polícia: **18/18**;
- bloco desta rodada: **93 questões / 465 alternativas**;
- Direito Administrativo acumulado: **168/300 em 8/15 tópicos**;
- dificuldade agregada DA-01 a DA-08: **50 fácil / 64 média / 54 difícil**;
- gabarito marginal DA-01 a DA-08: **A35/B35/C34/D32/E32**, com ordem randomizada e sem ciclo fixo;
- erros estruturais locais do novo bloco: **0**;
- duplicatas exatas de enunciado no novo bloco: **0**;
- total da frente: **1.118 questões PENDENTE**;
- próximo: **AUX-DA-09 Poderes administrativos — 22 questões**;
- produção continua intocada.


### Marco F4 final — produção bruta completa
- Português: **240/240 em 9/9 tópicos**;
- Informática: **180/180 em 15/15 tópicos**;
- Conhecimentos Profissionais: **480/480 em 20/20 tópicos**;
- Direito Administrativo: **300/300 em 15/15 tópicos**;
- total tópico oficial: **1.200/1.200 questões**;
- lote de calibração separado: **50 questões**;
- total produzido na frente: **1.250 PENDENTE**;
- aulas em rascunho: **59/59**;
- Direito Administrativo final: **89 fácil / 113 média / 98 difícil**;
- gabarito Direito Administrativo: **A64/B64/C60/D57/E55**, ordem randomizada, max streak 3, 25/25 transições;
- erros estruturais locais em Direito Administrativo: **0**;
- duplicatas exatas de enunciado dentro do bloco Direito Administrativo: **0**;
- referências explícitas à posição correta A–E: **0**;
- próximo estágio: **Fase 5 — auditoria global, deduplicação e reposição se necessária**;
- nenhum dado de produção foi alterado.


### Fase 5 — gate global local preparado
- criado `content/tools/audit-auxiliar-administrativo-global.mjs`;
- o gate valida **59 arquivos tópicos / 1.200 questões / 50 calibração**;
- audita IDs, estrutura 5 alternativas, uma correta, PENDENTE, duplicata exata e referência explícita à letra correta;
- audita streak, repetição adjacente, blocos A-E, periodicidade e diversidade das transições por disciplina;
- compara as 1.200 tópicas contra os manifestos v3 versionados e `desafio-simulado`, com colisão exata e Jaccard >= 0,55;
- o script **não substitui** o baseline real read-only do PostgreSQL de produção;
- o próximo bloqueio real continua sendo executar `export-production-content-baseline.sh` no ambiente com acesso ao banco, sem escrita.


### Retomada e fechamento da primeira passagem de Informática — 01/10/2026

INF-14 (14/14) e INF-15 (12/12) lidos e retificados. INF-14: alternativas 001–002 e 004–014 revistas; 003 preservado; cenários difíceis 011–014 reforçados. Razão média 1,908 → 0,989; >1,25: 12 → 0; <0,80: 0. INF-15: alternativas 001–010 e 012 revistas; 011 teve assertivas/comentário reforçados; 008–012 ganharam distinções de verificação, propagação, contenção e recuperação. Razão média 2,016 → 1,074; >1,25: 11 → 1 (004: nomes técnicos curtos, sem alongamento artificial); <0,80: 0. IDs, posições dos gabaritos e dificuldades preservados. Microsoft/NIST/CISA conferidos. **CP 480 + DA 300 + INF 180 = 960/1.200 itens na primeira passagem**, todos PENDENTE, gate 0/1.000. Restam Português (240), calibração/fundamentos, decisões de reuso, revisão final, baseline real e ensaio isolado.

Auditoria global executada em Node 24.19.0: 59 arquivos / 1.200 tópicas / 50 calibração; baseline de 8 manifestos e 6 bancos de desafio, total 8.869; zero colisões exatas, 127 pares lexicais >=0,55, status REVIEW. Baseline local reconstruído dos blobs do commit 2375b9217c7b001a550419472f3081b76f057d47 por projeção fiel de IDs/enunciados (campos usados pelo comparador); não é exportação PostgreSQL nem revisão dos distratores legados. CP: média 1,054, zero >1,25; DA: 1,094, zero >1,25; INF: 1,057, dois sinais (referência literal INF-06-003 e nomes em INF-15-004); POR: 1,170, 52 sinais. Nenhuma migration, importação, publicação ou deploy desta frente.


### Revisão AUX-POR-01 — 01/10/2026

Acentuação gráfica (18/18) lida. Retificados 001–003, 006–007, 010–012, 014–015 e 017–018; preservados 004–005, 008–009, 013 e 016. 001 explicita o tempo verbal para evitar ambiguidade temporal; 007 elimina grafia caricatural e referência incorreta/fixa de gabarito no comentário; 012 deixa de fornecer no enunciado a alternativa a ser copiada. 006 combina hífen/hifens, Piauí e feiura; 010 distingue hiato após ditongo em oxítona/paroxítona; 015 foi reautorado para juiz/juízes; 017 combina duas justificativas e 018 trata derivação em -mente/-zinho. Acordo Ortográfico conferido na norma atualizada da Câmara (Decreto 6.583/2008, bases VIII–XIII): https://www2.camara.leg.br/legin/fed/decret/2008/decreto-6583-29-setembro-2008-581372-normaatualizada-pe.html . Razão média 1,027 → 1,067; >1,25: 1 → 0; <0,80: 2 → 0. IDs, dificuldades e posições de resposta preservados; estrutura íntegra, todos PENDENTE. **978/1.200 itens na primeira passagem; restam 222.** Próximo AUX-POR-02. Verificar sobreposição cognitiva de regras de hiato em 010/011 na triagem final; zero promoção global. Nenhuma ação em produção.

Auditoria global reexecutada após POR-01: REVIEW; 0 colisões exatas e 127 pares lexicais >=0,55; saída completa em docs/auxiliar-administrativo-trindade-2026-retificacao-global-2026-10-01.json. A aprovação semântica e contra produção permanece pendente.


### Revisão AUX-POR-02 — 01/10/2026

Análise e interpretação de textos (42/42) lida. Preservados 003, 021, 040 e 042; demais 38 itens retificados em alternativas, comentários e/ou enunciados. Itens difíceis 010, 013, 017, 025, 028, 031, 034, 038 e 041 reforçados com combinação de restrições, universos, finalidade/resultado, condição/exceção e limites de inferência. 013 foi reautorado para recomendação condicionada e decisão pendente, afastando repetição de causalidade; 034 distingue queda absoluta de dúvidas (100→60), aumento da razão dúvidas/atendimentos (50%→60%) e ausência de causa exclusiva comprovada; 007 elimina repartição 20/20 não informada; 012 não presume que o canal indicado no portal seja o próprio portal; 030 distingue percentual, pontos percentuais e volume absoluto. Distratores próximos do conteúdo substituem fatos aleatórios ou contradições caricaturais. Razão média 1,519 → 1,018; >1,25: 25 → 0; <0,80: 0 → 0. IDs, dificuldades e posições dos gabaritos preservados; 42/42 com cinco alternativas distintas e uma correta marcada, todos PENDENTE. **1.020/1.200 questões na primeira passagem; restam 180.** Próximo AUX-POR-03. Auditoria global: REVIEW, zero colisões exatas e 127 pares lexicais >=0,55. Revisão semântica global, calibração/fundamentos, baseline PostgreSQL e ensaio isolado permanecem pendentes. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-03 — 01/10/2026

Coerência textual (22/22) lida e retificada. Corrigido erro factual em 006: a versão anterior classificava como contraditórias as afirmações “nenhum recebido”/“todos os recebidos protocolados”, que podem coexistir com conjunto vazio; o distrator agora explicita três recebimentos no mesmo dia. 001 delimita disponibilidade dos anexos; 004 explicita partição exclusiva/exaustiva; 005 distingue queda em cada passagem de queda somente no saldo; 009 combina fluxo com regularização de pedido incompleto; 011 preserva a incerteza sobre qual registro divergiu; 012 trata avaliação e continuidade sem encerramento previamente definido; 013 distingue recebimento e análise em datas diferentes; 016 aproxima distratores por erros de implicação/quantificação; 018 usa assuntos administrativos próximos para unidade temática; 020 distingue condição necessária de suficiente. 002/008 especificam a relação discursiva pedida, evitando rejeitar continuações que seriam possíveis sob outra relação. Razão média 1,492 → 1,001; >1,25: 11 → 0; <0,80: 4 → 0. IDs, dificuldades e posições de gabarito preservados; todos PENDENTE, estrutura 22/22 íntegra. **1.042/1.200 na primeira passagem; restam 158.** Próximo AUX-POR-04 (coesão). Triagem transversal ainda deve decidir sobre COER-022/INTERP-034 e outras operações próximas; a leitura por tópico não certifica unicidade cognitiva. Auditoria global: REVIEW; zero colisões exatas e 127 pares lexicais >=0,55. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-04 — 01/10/2026

Coesão textual (24/24) lida; 18 itens retificados, preservados 001–003, 011, 017 e 019. Eliminados distratores sem sentido em 004, 007, 014, 018 e 021; 024 corrige explicação com letra de gabarito errada e fixa. 005 exige acompanhar duas retomadas; 006 combina concordância do possessivo, ambiguidade e explicitação do possuidor; 009 preserva emissor/destinatário ao esclarecer o titular do acesso; 012 distingue correlação aditiva de causalidade/oposição; 015 combina referente e elipse verbal; 018 compara condição e ordem temporal, com ajuste de flexão explícito; 020 distingue contraste, conclusão e sequência sem declarar um conectivo universalmente impossível; 022 explicita retomada do conjunto de ações; 023 exige preservar causa e concessão. Razão média 1,248 → 0,992; >1,25: 9 → 0; <0,80: 3 → 1 (019: nomes próprios curtos, mantidos sem alongamento artificial). IDs, dificuldades e posições de gabarito preservados, estrutura 24/24 íntegra, todos PENDENTE. **1.066/1.200 na primeira passagem; restam 134.** Próximo AUX-POR-05. Auditoria global reexecutada: REVIEW, zero colisões exatas e 127 pares lexicais >=0,55 contra 8.869 enunciados versionados. Revisão transversal de reuso cognitivo, calibração/fundamentos, baseline PostgreSQL e ensaio isolado seguem pendentes. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-05 — 01/10/2026

Concordância nominal (26/26) lida; retificados 006, 009–013 e 018–024, com aula revista. 013 deixa de rejeitar indiscriminadamente a concordância do adjetivo adnominal com o nome mais próximo; exige explicitamente plural para qualificar ambos. 023 foi reautorado porque “Segue anexo ao processo o ofício e a certidão”, antes marcado errado, admite concordância por proximidade com verbo/predicativo antepostos. A aula distingue essas construções e corrige a ordem pouco natural de “servidores próprios”. 006 remove flexões inventadas; 010 separa núcleo do complemento; 011 distingue número de gênero em “quite”; 018 usa referentes de números diferentes em “tal... qual”; 019 combina horário, advérbio e numeral; 020 combina valor e flexão de “só”; 021 avalia duas intervenções do revisor; 022 combina intensidade e agradecimento coletivo; 024 relaciona determinantes e predicativos. Fontes primárias conferidas: Manual de Redação da Câmara, seção 6.2.1.3, p. 139 (https://bd.camara.leg.br/bd/bitstream/handle/bdcamara/5684/manual_redacao.pdf), texto recuperado na busca apesar da indisponibilidade do download; Manual de Redação da Agência Senado/Jornal do Senado, verbete Concordância nominal (https://www2.senado.leg.br/bdsf/bitstream/handle/id/101978/manual_redacao_agencia.pdf), e FUNAG, Concordância verbal (https://funag.gov.br/manual/index.php?title=Concord%C3%A2ncia_verbal). Razão média 1,003 → 1,005; zero itens fora de 0,80–1,25 antes/depois. IDs, dificuldades e posições de resposta preservados, 26/26 com cinco alternativas distintas e uma correta marcada, todos PENDENTE. **1.092/1.200 na primeira passagem; restam 108.** Próximo AUX-POR-06. Auditoria global: REVIEW, zero colisões exatas e 127 pares lexicais >=0,55. A revisão por tópico não substitui a validação semântica global nem o baseline PostgreSQL. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-06 — 01/10/2026

Concordância verbal (28/28) lida; retificados 002, 008, 010–011, 015–017 e 019–028, com aula revista. 002/008 removem explicações com letras trocadas; alternativas corretas preservam a análise do núcleo sem pista inversa de comprimento. 011 contrapõe locuções com haver/existir; 015 contrapõe indeterminação e passiva; 016 inclui as duas concordâncias admitidas em expressão partitiva; 019 distingue relógio sujeito de horas sujeito; 021 delimita leitura plural do grupo em “um dos que”, sem condenar o singular de modo absoluto; 022 inclui a concordância de “quem” com o antecedente; 024 elimina erro de gate que tratava futuro do pretérito singular como erro de concordância; 025 combina correlação aditiva e revisão de auxiliar/particípio; 026 combina 1h30, 2h e meio-dia; 027 aceita terceira e primeira pessoa do plural com “quais de nós”; 028 combina três quantidades aproximadas. Fontes primárias: FUNAG/Senado, Concordância verbal (https://funag.gov.br/manual/index.php?title=Concord%C3%A2ncia_verbal); Incaper, Manual Editorial, capítulo 11 (https://manual-editorial.incaper.es.gov.br/capitulo_onze.htm); Manual de Redação Oficial do Poder Executivo do RS, pp. 66–67 (https://apers.rs.gov.br/upload/arquivos/202401/26090139-2024-manual-de-redacao-oficial-do-poder-executivo-do-rs-176p.pdf), trechos recuperados por busca. Razão média 0,983 → 1,027; >1,25: 0 → 0; <0,80: 2 → 0. IDs, dificuldades e posições de resposta preservados; estrutura 28/28 íntegra, todos PENDENTE. **1.120/1.200 na primeira passagem; restam 80.** Próximo AUX-POR-07. Auditoria global: REVIEW, zero colisões exatas e 127 pares lexicais >=0,55. Ainda pendentes validação transversal, calibração/fundamentos, baseline PostgreSQL e ensaio isolado. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-07 — 01/10/2026

Emprego da crase (28/28) lido; 21 itens retificados, preservados 002–003, 005, 008–009, 020 e 026. 017 corrige questão com alternativa também defensável: não se pode proibir “à distância” sem medida especificada, conforme Manual do Senado; aula complementada. 004 passa a pagamento parcelado, evitando “relatório entregue a prazo”; 010 substitui grafias caricaturais por análise do artigo no topônimo; 012 distingue proporção e causa; 013 contrasta palavras repetidas e locução “à frente de”; 014 trata expressão feminina subentendida antes de nome masculino, também incorporada à aula. 015/019/023–025 distinguem regências, objeto direto, locução e infinitivo; 021 combina três expressões; 022 delimita o emprego sem artigo de “casa” e o contrapõe à casa especificada e ao objeto de “vender”; 027 mantém três correlações de intervalos; 028 combina demonstrativo, hora e infinitivo. Fontes primárias: Senado, verbetes Crase (https://www12.senado.leg.br/manualdecomunicacao/estilos/crase), À distância/à distância de (https://www12.senado.leg.br/manualdecomunicacao/estilos/a-distancia-a-distancia-de) e À medida que/na medida em que (https://www12.senado.leg.br/manualdecomunicacao/estilos/a-medida-que-na-medida-em-que); FUNAG, Vocabulário e dúvidas frequentes (https://www.funag.gov.br/manual/index.php?title=Vocabul%C3%A1rio_e_d%C3%BAvidas_frequentes). Razão média 0,989 → 1,012; zero itens fora de 0,80–1,25. IDs, dificuldades e posições de resposta preservados; estrutura 28/28 íntegra, todos PENDENTE. **1.148/1.200 na primeira passagem; restam 52.** Próximo AUX-POR-08. Auditoria global: REVIEW, zero colisões exatas e 58 pares lexicais >=0,55. Seguem pendentes a triagem transversal de reuso, calibração/fundamentos, validação editorial, baseline PostgreSQL e ensaio isolado. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-08 — 01/10/2026

Ortografia oficial (28/28) lida; 21 itens retificados, preservados 002, 004–005, 015–016 e 027–028. 001/003/006/008 substituem formas artificiais por confusões de grafia mais próximas; 007 delimita substantivo para distinguir “análise” de “analise”, forma verbal válida. 009–014 combinam fronteiras de prefixos, vogais iguais/diferentes, “h”, duplicação de “s” e exceção de “co-”; 017 explica a condição anterior de “ex-”; 018 combina “vice-” com prefixos tônicos. 019 elimina encadeamento ambíguo de dois “porque”; 020 delimita a pergunta pelo sentido de “por qual motivo”; 021 combina os quatro porquês e plural substantivo; 022 reúne censo/senso/cessão; 023 aproxima distratores pela confirmação/correção de dois atos; 024 exige forma e justificativa de iminente/eminente; 025 combina mês/dia/instituição em texto corrido; 026 avalia três regras de prefixação. Aula diferencia formação com “bem” de comportamento geral de prefixos, inclui prefixos tônicos e substantivo plural “porquês”. Fontes primárias: Acordo Ortográfico, bases XV, XVI e XIX, norma atualizada da Câmara (https://www2.camara.leg.br/legin/fed/decret/2008/decreto-6583-29-setembro-2008-581372-normaatualizada-pe.html) e FUNAG, Uso do por que/por quê/porque/porquê (https://funag.gov.br/manual/index.php?title=Uso_do_por_que/por_qu%C3%AA/porque/porqu%C3%AA). Razão média 0,973 → 1,002; zero itens fora de 0,80–1,25. IDs, dificuldades e posições de resposta preservados; estrutura 28/28 íntegra, todos PENDENTE. **1.176/1.200 na primeira passagem; restam 24.** Próximo AUX-POR-09. Auditoria global: REVIEW, zero colisões exatas e 44 pares lexicais >=0,55. Validação global, calibração/fundamentos, baseline PostgreSQL e ensaio isolado seguem pendentes. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-09 e fechamento da primeira passagem tópica — 01/10/2026

Pontuação (24/24) lida; 17 itens retificados, preservados 001–003, 008–010 e 016. 004 corrige exemplo incompleto com “isto é”, que agora introduz reformulação. 005–007/013 substituem sinais soltos/frases truncadas por distratores próximos; 011 usa aposto nominal; 012 fixa o horário solicitado sem condenar outras posições possíveis dos parênteses; 014 exige adequação global, incluindo sujeito/verbo. 015 distingue hesitação de supressão em citação; 017 pede ponto e vírgula sem condenar toda coordenação por vírgula; 018 combina omissões nominal/verbal; 019 avalia oração explicativa e intercalação; 020 põe “porém” efetivamente intercalado e distingue oposição/consequência; 021 delimita dez documentos e recorte restritivo de quatro; 022 fixa convenção de fala citada; 023 combina oração reduzida e conector intercalado; 024 fixa alcance da informação explicativa. Aula revista. Fontes primárias: FUNAG, Vírgula (https://funag.gov.br/manual/index.php?title=V%C3%ADrgula) e Citações (https://funag.gov.br/manual/index.php?title=Cita%C3%A7%C3%B5es); Senado, Vírgula (https://www12.senado.leg.br/manualdecomunicacao/estilos/virgula). Razão média 1,131 → 1,011; >1,25: 6 → 0; <0,80: 0 → 0. IDs, dificuldades e posições de resposta preservados; estrutura 24/24 íntegra, todos PENDENTE.

**Primeira passagem por tópico concluída: 1.200/1.200 = CP 480 + DA 300 + INF 180 + POR 240. A retificação não está concluída: continuam 1.250 PENDENTE e 0/1.000 globalmente validadas.** Auditoria global reexecutada: 59 tópicos / 1.200 tópicas / 50 calibração; REVIEW, zero colisões exatas e 44 pares lexicais >=0,55 contra 8.869 enunciados versionados. Próximos passos: revisar calibração/fundamentos; decidir candidatos lexicais e reuso cognitivo transversal; revisão editorial final; baseline PostgreSQL somente-leitura e ensaio isolado conforme seção 5. Baseline local continua projeção dos blobs, não exportação do banco. Nenhuma migration/importação/publicação/deploy.


### Revisão das 50 questões de calibração — 01/10/2026

Leitura completa 50/50; 38 itens ajustados (CP 15, DA 13, INF 7, POR 3). CP-015 corrige comentário de atendimento que não correspondia ao relatório numérico; POR-005 corrige comentário com letra de resposta trocada, sem manter referência fixa à letra. Distratores de CP/DA/Word/Excel/phishing/ransomware aproximados do conteúdo. CP-010 distingue previsão de retorno externo de garantia; CP-014/015 delimitam universos de contagem. DA reconferida em CF/1988, Leis 9.784/1999, 14.133/2021 e 8.429/1992 compilada, CTN e Código Civil; fonte de poder hierárquico especificada como apostila ENAP e presunção relativa complementada por artigo da AGU. INF-006 passa a avaliar propagação da exclusão no OneDrive; INF-009 delimita mecanismo de extorsão sem declarar categorias de malware mutuamente exclusivas. POR-003 deixa de equiparar decisão administrativa inadequada a incoerência textual, explicitando a finalidade da continuação; POR-010 exige limites de inferência causal.

Razão média correta/média das erradas: CP 1,347→0,994; DA 1,183→1,056; INF 1,089→1,024; POR 1,102→1,059. Itens >1,25 caem de 16 para 1 (DA-001: termos jurídicos curtos, sem alongamento artificial); nenhum <0,80. IDs, dificuldades, posições dos gabaritos e referências históricas de inspiração preservados. Estrutura 50/50: cinco alternativas distintas e uma correta marcada; 15 fácil / 20 média / 15 difícil; dez respostas por letra. Os 50 continuam PENDENTE e não importáveis. Conferir fundamentos não comprova a atribuição estilística dos cadernos históricos nem substitui revisão independente.

Auditoria global local reexecutada com sucesso: 59 tópicos, 1.200 tópicas, 50 calibração, zero colisões exatas e 44 pares lexicais >=0,55 contra 8.869 enunciados versionados; status REVIEW. Primeira passagem editorial cobre agora 1.250/1.250 itens; aprovação global continua 0/1.000. Próximo: decidir os 44 pares lexicais e reuso cognitivo transversal, revisão final, baseline PostgreSQL somente-leitura e ensaio isolado. Nenhuma migration, importação, publicação ou deploy.


### Triagem dos 44 pares e reuso transversal — 01/10/2026

Conferidos enunciados, alternativas e comentários de oito blobs integrais (hashes e evidência por par em docs/auxiliar-administrativo-trindade-2026-retificacao-triagem-2026-10-01.json; síntese no .md correspondente). Os 44 pares envolvem 15 IDs: 42 mantidos com regra/operação distinta; dois ligados a CV-012 motivaram reautoria para intervenção mínima em locução temporal e preservação da oração seguinte. A comparação deixa de ser apenas reconhecimento de frase com prazo diferente. COER-022 também reautorado na triagem interna para hierarquia textual de critérios, afastando contagem/taxa já exigida por INTERP-034. IDs, dificuldades e posições dos gabaritos preservados.

Auditoria reexecutada: zero colisões exatas e 42 pares lexicais >=0,55; estrutura 1.200 tópicas + 50 calibração íntegra. Gate continua REVIEW, sem regra de exclusão automática de candidatos mantidos. A decisão documentada dos pares não certifica a ausência de reuso fora desse conjunto. Primeira passagem editorial 1.250/1.250; aprovação global 0/1.000, todos PENDENTE. Continuam pendentes revisão transversal independente, baseline PostgreSQL real somente-leitura e ensaio isolado. Nenhuma migration, importação, publicação ou deploy.


### Marco F5 local final — 01/10/2026

- revisão editorial tópica: **1.200/1.200**;
- calibração revisada: **50/50**;
- auditoria editorial estrita: **PASS**;
- auditoria global contra acervo versionado (8.869 questões): **PASS**;
- colisões exatas: **0**;
- candidatos lexicais >=0,55: **0**;
- dry-run do importador: **PASS**;
- ensaio PostgreSQL isolado: **PASS**;
- CI: workflow `Validate Auxiliar Administrativo` run **36926461808** = **SUCCESS**;
- migration de Auxiliar reservada como **000027**;
- produção: **sem escrita**;
- gate pendente único da Fase 5: baseline PostgreSQL real, somente leitura, via IAP, conforme Bloco B do runbook.
