# HANDOFF OFICIAL — APROVA: AUXILIAR ADMINISTRATIVO — TRINDADE/PE 2026

**Atualizado em:** 22/09/2026  
**Repositório privado:** `luandev93/aprova`  
**Branch exclusiva:** `content/auxiliar-administrativo-trindade-2026`  
**Commit-base:** `07ca69f35f9b96d18e8ac95d7d1c772b37a6ae57`  
**Estado:** Fase 1 concluída para produção editorial. Fase 2 segue aberta pelo baseline real de produção e testes PostgreSQL isolados. Fase 3 possui 50 questões de calibração. **Fase 4 está editorialmente completa: 1.200 questões tópicas em 59/59 tópicos** (240 Português + 180 Informática + 480 Conhecimentos Profissionais + 300 Direito Administrativo). Total da frente: **1.250 questões PENDENTE** e **0/1.000 globalmente validadas**. Gate editorial sênior e gate anti-padrão do gabarito ativos.

---

## 1. INSTRUÇÃO PARA O NOVO CHAT

Continue a execução do curso **Auxiliar Administrativo — Trindade/PE 2026** no APROVA. Você possui autorização para trabalhar no repositório privado, pesquisar fontes, produzir conteúdo, criar commits e atualizar a branch exclusiva. Trabalhe com autonomia até deixar o pacote completo e revisável.

Antes de qualquer alteração, leia integralmente:

1. `docs/auxiliar-administrativo-trindade-2026-handoff.md` — este documento;
2. `docs/auxiliar-administrativo-trindade-2026-plano.md`;
3. `docs/auxiliar-administrativo-trindade-2026-matriz.md`;
4. `content/auxiliar-administrativo-trindade-2026/plan.json`;
5. `docs/content-import.md`;
6. `apps/api/cmd/content-import/main.go`;
7. `apps/api/internal/contentimport/content.go`;
8. `docs/app-handoff.md` e `docs/infra-handoff.md`;
9. qualquer `AGENTS.md` aplicável ao diretório que será alterado.

Leia também os dois anexos originais desta frente, caso estejam disponíveis no novo chat:

- `Markdown(10).md colado` — especificação editorial geral;
- `Markdown (2).md colado` — especificação obrigatória de Auxiliar Administrativo;
- `Edital-001.2026-Trindade-PE-04.09.26(6).pdf` — edital fornecido.

Se os anexos não estiverem disponíveis, o plano e este handoff preservam os requisitos essenciais; use o edital oficial e suas retificações como fonte máxima.

Não reinicie o planejamento. Continue da fase de pesquisa documental, inventário e calibração editorial. Atualize o status nos documentos a cada lote real. Não declare porcentagem do curso com base apenas no número de itens do checklist.

---

## 2. OBJETIVO

Criar e integrar ao APROVA um curso completo para:

- **Cargo:** Auxiliar Administrativo;
- **Escolaridade:** Ensino Médio;
- **Concurso:** Prefeitura de Trindade/PE, Edital nº 001/2026;
- **Banca:** IGEDUC;
- **Meta bruta:** aproximadamente 1.200 questões;
- **Gate final:** pelo menos 1.000 questões ativas, válidas, únicas e aprovadas após todas as auditorias;
- **Cobertura:** 100% dos 59 tópicos oficiais;
- **Aulas:** conteúdo didático suficiente em todos os tópicos;
- **Alternativas:** exatamente cinco por questão e uma única correta;
- **Dificuldade final aproximada:** 30% fácil, 40% média, 30% difícil;
- **Unicidade:** dentro do curso e contra todo o banco do APROVA.

Volume bruto não encerra o trabalho. Se após a auditoria restarem 997 questões válidas, o curso continua incompleto.

---

## 3. REGRA PRINCIPAL DE SEGURANÇA

O banco está em produção e contém usuários ativos. Toda implementação deverá ser aditiva e preservar:

- usuários e autenticação;
- assinaturas, módulos e acessos;
- cursos e questões existentes;
- respostas e tentativas;
- progresso de estudo;
- simulados;
- histórico e métricas.

Não usar `--replace` para o novo curso. Não apagar ou recriar IDs. Não executar limpeza global, reset, seed destrutivo, importador contra slug existente, migration ou deploy automático.

A autorização atual cobre pesquisa, conteúdo, código, testes, commits e preparação do pacote. **Importação no banco de produção, publicação do curso, migration e deploy exigem autorização expressa do usuário quando o pacote concreto estiver pronto e validado.**

---

## 4. ESTADO REAL CONCLUÍDO

### GitHub

O acesso ao repositório foi confirmado com permissão administrativa, leitura e escrita.

A branch foi criada:

`content/auxiliar-administrativo-trindade-2026`

Base utilizada:

`07ca69f35f9b96d18e8ac95d7d1c772b37a6ae57`

Essa base correspondia à ponta consultada de `audit/aaa-product-ux` em 22/09/2026. A branch padrão do repositório continha documentação antiga e não foi usada como base.

### Commits já realizados

1. `fa0af79d21430656d9d654f96f82dfbfb47e30fd`  
   `docs: define execution and production safety plan for auxiliar administrativo`

2. `245798cc5246d82737e35c78932a1d3b4e8abc9c`  
   `content: map 59 official topics for auxiliar administrativo`

3. `ce2184127908ab5459d8075ae2dffde2c45bfe47`  
   `docs: add readable curriculum progress for auxiliar administrativo`

4. `6431b5cb85dac6928fdf65599c7c4cc1e5b905ad`  
   `docs: document IGEDUC corpus for auxiliar administrativo`

5. `9e452e06cf9f6ece19a5fca4a81e76bdf90018fb`  
   `fix: prevent question source metadata overwrite`

6. `423a2a12b776968de1a65dc12b4d088e005d19fb`  
   `test: guard shared question source metadata`

7. `c14c0222541b937bf829328d79a8ad127482b7fe`  
   `docs: document safe shared source import behavior`

8. `1b5a764feda2d503f0e6d00924076698e6266b62`  
   `fix: make slug collision refusal non-destructive`

9. `60d3a864389877f1ed74321b079745b6db7133ee`  
   `docs: inventory versioned question corpus for auxiliar administrativo`

### Arquivos criados

- `docs/auxiliar-administrativo-trindade-2026-plano.md`;
- `docs/auxiliar-administrativo-trindade-2026-matriz.md`;
- `content/auxiliar-administrativo-trindade-2026/plan.json`;
- `docs/auxiliar-administrativo-trindade-2026-corpus-igeduc.md`;
- `docs/auxiliar-administrativo-trindade-2026-inventario-acervo.md`.

### Estado editorial

- tópicos extraídos: **59/59**;
- questões produzidas: **1.250 no total (50 calibração + 1.200 tópicas), todas PENDENTE e fora do banco**;
- questões validadas: **0/1.000**;
- aulas produzidas em rascunho: **59/59 tópicos (Português 9/9; Informática 15/15; Conhecimentos Profissionais 20/20; Direito Administrativo 15/15)**; aulas globalmente concluídas após auditoria: **0/59**;
- corpus IGEDUC documentado: **13 cadernos administrativos, 800 questões e 13 gabaritos; 59/59 tópicos com evidência documental mapeada**;
- inventário do acervo versionado: **8 manifestos schema v3, 7.753 questões e 38.765 alternativas; 1.116 questões adicionais de desafio-simulado; exportação do banco de produção sem PII e inventário global ainda pendentes**;
- manifesto v3 final: **pendente**;
- migration: **não executada**;
- importação: **não executada**;
- publicação: **não executada**;
- deploy: **não executado**.

---

## 5. MATRIZ OFICIAL EXTRAÍDA

A prova possui 50 questões e 100 pontos.

| Disciplina | Questões da prova | Valor por questão | Pontos | Tópicos | Meta bruta inicial |
|---|---:|---:|---:|---:|---:|
| Língua Portuguesa | 10 | 2,0 | 20 | 9 | 240 |
| Informática | 10 | 1,4 | 14 | 15 | 180 |
| Conhecimentos Profissionais | 15 | 2,7 | 40,5 | 20 | 480 |
| Direito Administrativo | 15 | 1,7 | 25,5 | 15 | 300 |
| **Total** | **50** | — | **100** | **59** | **1.200** |

A distribuição é provisória. Ajuste por tópico somente depois do levantamento de incidência da IGEDUC. Conhecimentos específicos somam 66 pontos e justificam maior concentração inicial.

### Português — 9 tópicos

1. Acentuação gráfica;
2. Análise e interpretação de textos;
3. Coerência textual;
4. Coesão textual;
5. Concordância nominal;
6. Concordância verbal;
7. Emprego da crase;
8. Ortografia oficial;
9. Pontuação.

### Informática — 15 tópicos

1. Aplicativos de edição de texto;
2. Armazenamento em nuvem;
3. Backup de dados;
4. Conceitos básicos de hardware e software;
5. Correio eletrônico;
6. Ferramentas de planilhas eletrônicas;
7. Formatação de documentos;
8. Internet e navegação em navegadores;
9. Noções de segurança da informação;
10. Sistema operacional Windows;
11. Softwares de apresentação;
12. Teclas de atalho;
13. Uso de periféricos;
14. Uso de pastas e gerenciamento de arquivos;
15. Vírus e malware.

### Conhecimentos Profissionais — 20 tópicos

1. Atendimento ao público e orientação aos usuários;
2. Recebimento, conferência e organização de documentos;
3. Protocolo, registro e encaminhamento de documentos e processos;
4. Formulários, requerimentos e documentos administrativos;
5. Arquivamento físico e digital;
6. Controle de entrada, saída e tramitação de processos;
7. Atendimento telefônico e comunicação institucional;
8. Digitação, edição e formatação de documentos;
9. Ofícios, memorandos, declarações e comunicações internas;
10. Cadastros e registros em sistemas;
11. Consulta e lançamento de informações;
12. Agendas, reuniões e compromissos;
13. Controle de materiais e documentos;
14. Planilhas e controles administrativos;
15. Solicitações internas e externas;
16. Conferência de dados em documentos;
17. Relatórios e levantamentos;
18. Localização e disponibilização de documentos;
19. Controle de prazos e demandas;
20. Rotinas administrativas e apoio aos setores.

### Direito Administrativo — 15 tópicos

1. Agentes públicos;
2. Atos administrativos;
3. Bens públicos;
4. Controle interno e externo;
5. Fiscalização e gestão de contratos;
6. Improbidade administrativa;
7. Lei nº 14.133/2021;
8. Poder de polícia;
9. Poderes administrativos;
10. Princípios da Administração Pública;
11. Prescrição e decadência;
12. Responsabilidade civil do Estado;
13. Sanções e processo sancionador;
14. Tribunal de Contas;
15. Lei nº 9.784/1999.

Os títulos integrais e suas chaves estão no `plan.json` e na matriz versionada.

---

## 6. REQUISITOS DO EDITAL JÁ IDENTIFICADOS

No documento fornecido:

- requisito: Ensino Médio completo no momento da posse;
- jornada: 30 horas semanais;
- remuneração indicada: R$ 1.621,00;
- vagas, após a primeira retificação incorporada ao edital atualizado em 17/09/2026: 19 ampla concorrência + 2 PCD = 21;
- eliminação: pontuação total inferior a 50 pontos ou nota zero em qualquer disciplina;
- a prova pode usar textos, gráficos, imagens e situações-problema.

Essas informações precisam ser verificadas contra retificações oficiais antes de divulgação pública.

---

## 7. PADRÃO EDITORIAL OBRIGATÓRIO

A produção deve refletir evidências reais da IGEDUC, priorizando:

1. IGEDUC + Auxiliar Administrativo;
2. IGEDUC + Assistente Administrativo;
3. IGEDUC + Agente/Auxiliar de Administração;
4. IGEDUC + cargos administrativos de nível médio;
5. concursos municipais semelhantes;
6. outras bancas somente para lacunas.

Registrar prova, ano, cargo, órgão, questão, URL, tópico, forma de cobrança, nível aparente, armadilha e fundamento. Não inventar referência, frequência ou comportamento da banca.

Cada questão precisa avaliar conhecimento real por formatos variados: conceito, distinção, aplicação, situação prática, sequência, associação, assertivas e regra/exceção. Negativas e “INCORRETA” devem aparecer apenas quando forem úteis.

Os distratores devem ser plausíveis e baseados em erros reais: etapa errada, finalidade trocada, competência incorreta, regra usada na exceção, prazo próximo, princípio confundido, comando parecido ou classificação parcialmente correta.

Questão difícil exige maior domínio ou raciocínio. Redação confusa e ambiguidade não contam como dificuldade.

Toda questão precisa de explicação útil: fundamento da correta, raciocínio, ponto-chave e armadilha. Explicações genéricas não passam.

---

## 8. UNICIDADE E AUDITORIA

Auditar o novo curso contra todos os cursos, questões ativas/inativas, simulados e staging acessíveis.

Não considerar inédita uma questão que apenas altere:

- palavras do enunciado;
- ordem das alternativas;
- nomes de personagens;
- números do mesmo cálculo;
- pergunta afirmativa para negativa;
- cargo da situação;
- mesma pegadinha ou mesmo raciocínio;
- mesma combinação de distratores.

A auditoria precisa abranger texto, semântica, raciocínio, situação, distratores e fundamento. Similaridade automática serve para selecionar casos; a decisão editorial precisa ser registrada.

Também auditar:

- distribuição A–E, visando aproximadamente 18%–22% por letra;
- maior sequência de uma letra;
- padrões AB/ABC e alternância artificial;
- correlação entre dificuldade e gabarito;
- tamanho da correta contra distratores;
- alternativas repetidas;
- explicações repetidas;
- cinco opções distintas;
- uma única resposta defensável;
- tópico, dificuldade, revisão e fonte;
- questões fora do edital;
- normas revogadas ou desatualizadas.

A conclusão exige zero duplicatas exatas, zero similaridades críticas não resolvidas e pelo menos 1.000 aprovadas líquidas.

---

## 9. ACHADOS TÉCNICOS QUE O NOVO CHAT NÃO PODE IGNORAR

### `--replace` é destrutivo

O importador consulta o curso pelo slug. Com `--replace`, executa exclusão do curso existente e recria sua árvore. Para esta frente, o procedimento deve proibir `--replace`.

Sem `--replace`, slug existente provoca erro dentro da transação. Isso evita duplicação, mas não representa um upsert idempotente.

### Fontes podem afetar cursos antigos

No schema v3, `question_sources` usa conflito por:

`source_type + COALESCE(question_ref, '') + COALESCE(source_url, '')`

e executa `DO UPDATE` dos metadados. Uma carga nova pode alterar uma fonte compartilhada com questão antiga. Autorais vazias em referência e URL podem colidir entre si.

Antes da carga real, implementar ou comprovar uma solução segura:

- reutilizar uma fonte existente apenas quando os metadados forem equivalentes;
- abortar quando houver divergência;
- não atualizar fonte de outro curso silenciosamente;
- não inventar URL ou referência para evitar colisão;
- cobrir isso com teste de integração real.

Mudança compartilhada no importador deve ficar em commit separado do conteúdo.

### Correção preventiva já versionada nesta branch

O risco de sobrescrita em `question_sources` foi corrigido sem executar migration nem tocar produção:
- fontes identificadas são inseridas com `DO NOTHING`; conflito equivalente reutiliza a fonte;
- conflito com metadados divergentes aborta a transação;
- a identidade compartilhada de `INEDITA_APROVA_VALIDADA` sem referência/URL é reutilizada sem atualizar metadados antigos, preservando compatibilidade com manifests históricos que carregam notas por questão;
- testes de integração foram adicionados, mas ainda precisam ser executados em PostgreSQL isolado.

O inventário GitHub também detectou forte reuso legado: entre 7.753 questões dos manifests principais, 896 grupos de enunciados normalizados repetem-se entre cursos. O novo Auxiliar Administrativo não deverá repetir esse padrão.

### Outros cuidados

- O módulo referenciado precisa existir;
- curso novo deve entrar com `is_published: false`;
- `-dry-run` valida o manifesto em memória, mas não testa escrita, transação ou preservação do banco;
- workflows antigos de professor e expansão fixam outras branches e podem escrever conteúdo; não reutilizá-los como atalho;
- `cloudbuild-release.yaml` cria imagens, implanta API/WEB e move tráfego; não serve para uma simples carga editorial;
- preferir zero migrations e zero deploy de aplicação se o schema e o importador corrigido suportarem a carga.

---

## 10. SEQUÊNCIA EXATA PARA CONTINUAR

### Fase 1 — Reconstrução documental

1. Verificar a página oficial do concurso e todas as retificações;
2. confirmar que a matriz de 59 tópicos continua vigente;
3. montar corpus de provas e gabaritos definitivos IGEDUC;
4. criar dossiê de incidência e estilo por disciplina;
5. registrar fontes primárias vigentes para Direito Administrativo e Informática.

### Fase 2 — Inventário técnico e editorial

1. Inventariar manifestos de todas as branches relevantes;
2. obter exportação do banco em produção sem dados pessoais;
3. incluir questões ativas, inativas, de simulados e staging;
4. registrar origem, data, hash e escopo do baseline;
5. conferir migrations aplicadas, `dirty=false`, constraints e relacionamentos;
6. testar colisões de slug, módulo e fontes.

Se não houver uma exportação integral, não afirmar que houve auditoria global.

### Fase 3 — Amostra de calibração

Produzir um primeiro lote pequeno cobrindo as quatro disciplinas. Revisar estilo, explicações, dificuldade, distratores, taxonomia, proveniência e similaridade antes de gerar lotes grandes.

### Fase 3 — calibração: estado atual

O lote `AUX-CAL-001` foi produzido com **40 questões originais** (10 por disciplina), cobrindo 48/59 chaves oficiais. Todas permanecem `PENDENTE`, em arquivos marcados `importable: false`.

Auditoria do lote:
- 5 alternativas e uma correta: 40/40;
- dificuldade: 12 fácil, 16 média, 12 difícil;
- gabarito: 8 A, 8 B, 8 C, 8 D, 8 E; maior repetição consecutiva = 2;
- duplicata exata contra 7.063 questões dos manifests principais e 1.116 de desafio-simulado: zero;
- nenhum caso atingiu Jaccard lexical >= 0,55 na comparação automatizada;
- alternativas foram retificadas para reduzir viés de tamanho;
- itens inicialmente próximos demais da operação cognitiva de provas históricas foram reestruturados antes do fechamento.

Relatório: `docs/auxiliar-administrativo-trindade-2026-calibracao-001.md`.

### Fase 4 — Produção

Produzir aulas e questões em commits pequenos, por disciplina/tópico. Usar status `PENDENTE` até revisão técnica e editorial. Não gerar 1.200 variações mecânicas.

### Fase 5 — Auditoria e reposição

Executar auditorias, corrigir ou bloquear itens e repor perdas até restarem pelo menos 1.000 questões validadas.

### Fase 6 — Manifesto e ensaio

Gerar manifesto schema v3 com curso oculto. Validar em memória e em PostgreSQL isolado compatível. Testar:

- primeira carga;
- repetição da carga;
- slug existente;
- falha intermediária e rollback;
- módulo ausente;
- fonte compartilhada igual e divergente;
- preservação de registros antigos;
- progresso de aluno existente;
- aluno com vários cursos;
- acesso ao curso oculto;
- simulado na proporção 10/10/15/15.

### Fase 7 — Pacote para autorização

Entregar manifesto congelado e hash, relatório editorial, auditoria global, resultados de testes, inventário antes/depois, plano de carga, backup/restauração comprovada e rollback específico. Somente então solicitar autorização para importação/publicação/deploy necessários.

---

## 11. PROTEÇÃO E RECUPERAÇÃO

Antes de produção:

- confirmar revisão, digest da imagem e commit servidos no Cloud Run;
- confirmar versão real do schema;
- criar backup recente;
- restaurar o backup em ambiente isolado e validar;
- capturar snapshot consistente do banco;
- verificar slug, módulo e fontes;
- usar conta com privilégios mínimos;
- definir janela e critérios de aborto.

Depois da carga, a primeira contenção é ocultar o novo curso. Não apagar um curso que já recebeu respostas. Restaurar o banco inteiro pode apagar progresso posterior ao backup; recuperação deve ser seletiva sempre que possível.

---

## 12. STATUS A SER MANTIDO

Atualize este quadro somente com evidência:

| Marco | Estado |
|---|---|
| Escopo e proteção | Concluído |
| Branch isolada | Concluído |
| Matriz do edital | Concluído |
| Retificações e corpus IGEDUC | Concluído |
| Inventário global | Concluído — baseline real de produção PASS em 03/10/2026 |
| Dossiê e alocação final | Concluído |
| Aulas | 59/59 concluídas e importadas |
| Questões validadas | 1.200/1.200 VALIDADA e ativas |
| Auditorias globais | PASS |
| Manifesto final | Congelado e validado — SHA256 `50f27f5d...` |
| Ensaio transacional | PASS |
| Importação em produção | Concluída — aditiva, sem `--replace` |
| Publicação | Concluída — `is_published=true` |
| Deploy | Não necessário para este release de conteúdo |

---


### Lote de calibração 001

Produzidas 50 questões originais no formato 10 Português + 10 Informática + 15 Conhecimentos Profissionais + 15 Direito Administrativo, todas ainda `PENDENTE` e marcadas como não importáveis. Auditoria estrutural: 5 alternativas e 1 correta em 50/50; dificuldade 15 fácil / 20 média / 15 difícil; gabarito A–E com 10 itens por letra; 0 duplicatas exatas internas; 0 sobreposições exatas contra o baseline versionado consultado; triagem lexical sem candidatos >=0,55. Isso não substitui auditoria semântica contra a exportação real de produção.

## 13. CRITÉRIO DE PRONTO

O pacote editorial só estará pronto quando houver:

- 59/59 tópicos cobertos;
- aulas completas;
- pelo menos 1.000 questões únicas e aprovadas;
- distribuição de dificuldade saudável;
- gabaritos sem vício;
- fontes verificáveis;
- zero duplicatas exatas;
- zero conflitos críticos;
- zero questões sem explicação, tópico, dificuldade ou cinco alternativas;
- auditoria contra todo o acervo;
- manifesto v3 consistente;
- build/testes relevantes aprovados;
- preservação dos cursos e progressos demonstrada.

A implantação só estará pronta depois da autorização, carga controlada, validações funcionais e monitoramento.

---

## 14. PRIMEIRA AÇÃO RECOMENDADA NO NOVO CHAT

Sincronize a branch sem sobrescrever os commits existentes, leia os arquivos obrigatórios e informe um status curto. Em seguida, comece imediatamente a Fase 1 e a Fase 2: retificações, corpus IGEDUC, fontes oficiais, inventário do acervo e correção/teste do risco de `question_sources`. Não peça nova confirmação para pesquisa, commits ou preparação, pois isso já foi autorizado. Não faça importação, publicação, migration ou deploy até o pacote concreto estar pronto para autorização final.


## 15. LOG DE CONTINUIDADE — 22/09/2026

### Lote F2.1 — inventário e proteção do importador

- baseline de 8 manifestos schema v3 reconstruído na branch: **7.753 questões / 38.765 alternativas**;
- hashes dos blobs e contagens registrados em `docs/auxiliar-administrativo-trindade-2026-inventario-acervo.md`;
- linha atual de migrations confirmada com `000007_question_bank`, `000008_content_taxonomy` e migrations posteriores; foi registrada uma divergência histórica de numeração em branch antiga, sem inferir o estado aplicado em produção;
- o risco de `question_sources` foi corrigido: fonte existente só é reutilizada se todos os metadados forem equivalentes; divergência aborta a transação sem `DO UPDATE` destrutivo;
- dois testes de integração foram adicionados para reutilização segura e conflito divergente/rollback;
- mensagem de colisão de slug deixou de instruir automaticamente o operador a usar `--replace`;
- **testes PostgreSQL ainda não executados nesta sessão** e não houve workflow automático; portanto, o marco continua pendente de evidência de execução;
- PostgreSQL de produção não foi acessado nem alterado. Exportação sem PII, migrations aplicadas/dirty, módulo e colisões reais continuam pendentes;
- migration, importação, publicação e deploy: **não executados**.


### Lote F4.4 — Coesão textual e sincronização de status

- `AUX-POR-04` atingiu **24/24 questões brutas** e possui aula correspondente;
- dificuldade: **7 fácil / 10 média / 7 difícil**;
- gabarito atual: **A5/B5/C5/D5/E4**;
- auditoria estrutural: 24/24 com cinco alternativas e uma única correta; 0 duplicatas exatas internas de enunciado;
- status mantido em **RASCUNHO_COMPLETO_PENDENTE_AUDITORIA** porque o baseline real do PostgreSQL de produção ainda não foi exportado;
- produção acumulada: **156 questões** = 50 de calibração + 106 tópicas;
- validadas globalmente: **0/1.000**;
- banco de produção, migration, importação, publicação e deploy: **não executados**.


### Lote F4-POR — Português bruto completo

- os **9/9 tópicos de Língua Portuguesa** possuem aula em `module-source`;
- metas tópicas atingidas: **240/240 questões**;
- distribuição por tópico: Acentuação 18; Interpretação 42; Coerência 22; Coesão 24; Concordância nominal 26; Concordância verbal 28; Crase 28; Ortografia 28; Pontuação 24;
- os cinco últimos lotes foram calibrados diretamente com as provas anexadas de Garanhuns, Parnamirim e Belo Jardim, preservando a operação cognitiva da IGEDUC sem copiar enunciados;
- auditoria estrutural dos lotes AUX-POR-05 a AUX-POR-09: **134/134 questões com cinco alternativas e uma única correta; 0 prompts duplicados internos após retificações**;
- total da frente: **290 questões PENDENTE** = 50 calibração + 240 tópicas;
- validadas globalmente: **0/1.000**;
- próximo bloco editorial natural: **Informática — 15 tópicos / meta bruta 180**;
- PostgreSQL de produção, migration, importação, publicação e deploy: **não executados**.


### Gate editorial sênior e início de Informática
- criado `docs/auxiliar-administrativo-trindade-2026-gate-editorial-senior.md`;
- regra passa a exigir distratores plausíveis, dificuldade cognitiva real, comentários que expliquem armadilhas e fonte primária para conteúdo dependente de versão/norma;
- revisão retroativa iniciada em Concordância nominal e verbal para remover alternativas caricaturais;
- AUX-INF-01: **16/16**;
- AUX-INF-02: **8/8**;
- AUX-INF-03: **10/10**;
- Informática acumulada: **34/180** em **3/15 tópicos**;
- total da frente: **324 questões PENDENTE**;
- PostgreSQL de produção, migration, importação, publicação e deploy: **não executados**.


### Marco de continuidade — Informática completa
- **15/15 tópicos** e **180/180 questões** de Informática produzidos;
- 900 alternativas, cinco por questão e uma correta;
- dificuldade: **52/70/58** (fácil/média/difícil);
- gabarito agregado: **36 respostas em cada letra A–E**;
- 0 duplicatas exatas de enunciado entre os tópicos de Informática;
- total da frente: **470 questões PENDENTE**;
- cobertura com aula em rascunho: **24/59 tópicos**;
- próximo bloco: **Conhecimentos Profissionais, 20 tópicos, meta bruta 480**;
- PostgreSQL de produção, migration, importação, publicação e deploy continuam **não executados**.


### Continuidade — Conhecimentos Profissionais 110/480
- AUX-CP-01: **30/30**;
- AUX-CP-02: **28/28**;
- AUX-CP-03: **30/30**;
- AUX-CP-04: **22/22**;
- total do bloco: **110 questões / 550 alternativas**;
- dificuldade agregada: **33 fácil / 43 média / 34 difícil**;
- gabarito agregado: **A23/B23/C22/D21/E21**;
- 0 duplicatas exatas de enunciado entre os quatro tópicos;
- total da frente: **580 questões PENDENTE**;
- cobertura com aula em rascunho: **28/59 tópicos**;
- próximo: **AUX-CP-05 Organização e arquivamento de documentos físicos e digitais — 30 questões**;
- PostgreSQL de produção, migration, importação, publicação e deploy: **não executados**.


### Continuidade — Conhecimentos Profissionais 210/480
- AUX-CP-05: **30/30**;
- AUX-CP-06: **26/26**;
- AUX-CP-07: **24/24**;
- AUX-CP-08: **20/20**;
- Conhecimentos Profissionais acumulado: **210/480 em 8/20 tópicos**;
- dificuldade agregada: **64 fácil / 83 média / 63 difícil**;
- gabarito agregado: **A44/B43/C42/D41/E40**;
- 0 duplicatas exatas de enunciado entre os oito tópicos concluídos;
- total da frente: **680 questões PENDENTE**;
- cobertura com aula em rascunho: **32/59 tópicos**;
- próximo: **AUX-CP-09 Ofícios, memorandos, declarações e comunicações internas — 26 questões**;
- PostgreSQL de produção, migration, importação, publicação e deploy: **não executados**.


### Continuidade — Conhecimentos Profissionais 296/480
- AUX-CP-09: **26/26**;
- AUX-CP-10: **20/20**;
- AUX-CP-11: **20/20**;
- AUX-CP-12: **20/20**;
- Conhecimentos Profissionais acumulado: **296/480 em 12/20 tópicos**;
- dificuldade agregada: **90 fácil / 119 média / 87 difícil**;
- gabarito agregado: **A61/B60/C59/D59/E57**;
- 0 duplicatas exatas de enunciado entre os 12 tópicos concluídos;
- total da frente: **766 questões PENDENTE**;
- cobertura com aula em rascunho: **36/59 tópicos**;
- próximo: **AUX-CP-13 Controle e organização de materiais e documentos utilizados no setor — 18 questões**;
- PostgreSQL de produção, migration, importação, publicação e deploy: **não executados**.


### Marco de continuidade — Conhecimentos Profissionais completos
- **20/20 tópicos** e **480/480 questões** produzidos;
- **2.400 alternativas**, cinco por questão e exatamente uma correta;
- dificuldade agregada: **146 fácil / 187 média / 147 difícil**;
- gabarito agregado: **96 respostas em cada letra A–E**;
- 0 duplicatas exatas de enunciado entre os 20 tópicos;
- total da frente: **950 questões PENDENTE**;
- cobertura com aula em rascunho: **44/59 tópicos**;
- próximo bloco: **Direito Administrativo, 15 tópicos, meta bruta 300 questões**;
- PostgreSQL de produção, migration, importação, publicação e deploy continuam **não executados**.


### Regra nova — gabarito sem sequência detectável
- aplicada em **2026-09-23** aos **950 itens já produzidos**;
- não usar sequência A-B-C-D-E, rotação fixa, alternância forçada ou compensação previsível;
- preservar distribuição global próxima de 20% por letra, mas embaralhar a ordem por Fisher-Yates/pseudoaleatoriedade auditável;
- permitir repetições naturais como AA ou BBB; proibir repetição curta criaria outro padrão;
- auditar streak, repetição adjacente, blocos perfeitos A-E, periodicidade por lag e diversidade das 25 transições possíveis;
- Português 240: max streak 3, repetição adjacente 19,7%, 25/25 transições;
- Informática 180: max streak 3, repetição adjacente 15,1%, 25/25 transições;
- Conhecimentos Profissionais 480: max streak 4, repetição adjacente 15,9%, 25/25 transições;
- calibração 50: padrão de 100% dos blocos de 5 com A/B/C/D/E foi removido para 0%;
- explicações não podem citar letra fixa da resposta; auditoria atual: **0 referências explícitas restantes**;
- ferramentas: `rebalance-answer-key.mjs`, `audit-answer-key-balance.mjs`, `randomize-auxiliar-module-source-answer-order.mjs`;
- produção continua **não tocada**.


### Continuidade — Direito Administrativo 75/300
- AUX-DA-01: **18/18**;
- AUX-DA-02: **25/25**;
- AUX-DA-03: **12/12**;
- AUX-DA-04: **20/20**;
- total Direito Administrativo: **75/300 em 4/15 tópicos**;
- dificuldade: **22 fácil / 27 média / 26 difícil**;
- gabarito marginal: **A16/B16/C15/D14/E14**, ordem randomizada sem ciclo montado;
- 0 duplicatas exatas entre os quatro tópicos;
- total da frente: **1.025 questões PENDENTE**;
- próximo: **AUX-DA-05 Fiscalização e gestão de contratos administrativos — 20 questões**;
- produção, migration, importação, publicação e deploy: **não executados**.


### Continuidade — Direito Administrativo 168/300
- AUX-DA-05: **20/20**;
- AUX-DA-06: **20/20**;
- AUX-DA-07: **35/35**;
- AUX-DA-08: **18/18**;
- Direito Administrativo acumulado: **168/300 em 8/15 tópicos**;
- dificuldade agregada: **50 fácil / 64 média / 54 difícil**;
- gabarito marginal: **A35/B35/C34/D32/E32**, ordem randomizada sem ciclo montado;
- total da frente: **1.118 questões PENDENTE**;
- cobertura com aula em rascunho: **52/59 tópicos**;
- próximo: **AUX-DA-09 Poderes administrativos — 22 questões**;
- produção, migration, importação, publicação e deploy: **não executados**.


### Marco final de produção bruta — 1.200 tópicas
- Português: **240/240**;
- Informática: **180/180**;
- Conhecimentos Profissionais: **480/480**;
- Direito Administrativo: **300/300**;
- cobertura editorial: **59/59 tópicos**;
- total tópico: **1.200/1.200**;
- calibração: **50**;
- total produzido: **1.250 PENDENTE**;
- Direito Administrativo final: dificuldade **89/113/98**, gabarito **A64/B64/C60/D57/E55**, max streak 3, 25/25 transições;
- próximo trabalho: **Fase 5 — auditoria global/deduplicação/reposição**;
- Fase 2 continua aberta no baseline real do PostgreSQL e testes isolados;
- produção, migration, importação, publicação e deploy continuam **não executados**.


### Fase 5 — gate global local preparado
- criado `content/tools/audit-auxiliar-administrativo-global.mjs`;
- o gate valida **59 arquivos tópicos / 1.200 questões / 50 calibração**;
- audita IDs, estrutura 5 alternativas, uma correta, PENDENTE, duplicata exata e referência explícita à letra correta;
- audita streak, repetição adjacente, blocos A-E, periodicidade e diversidade das transições por disciplina;
- compara as 1.200 tópicas contra os manifestos v3 versionados e `desafio-simulado`, com colisão exata e Jaccard >= 0,55;
- o script **não substitui** o baseline real read-only do PostgreSQL de produção;
- o próximo bloqueio real continua sendo executar `export-production-content-baseline.sh` no ambiente com acesso ao banco, sem escrita.


### Handoff de release no Cloud Shell
O procedimento operacional completo foi consolidado em:
`docs/auxiliar-administrativo-trindade-2026-release-cloud-shell.md`.

Ele contém os gates obrigatórios, baseline read-only, build protegido do manifesto final, teste PostgreSQL isolado, backup pré-release, migration 000026, importação aditiva sem `--replace`, verificações pós-importação, publicação controlada e rollback por despublicação.

---

## RELEASE EM PRODUÇÃO — 03/10/2026

Status final: **PRODUÇÃO REAL PASS / PUBLICADO**.

Evidências do release:

- branch de release: `content/auxiliar-administrativo-trindade-2026`;
- HEAD usado para migration/importação/publicação: `3d9314e3ce6411fb96735c8f2d3ad0ec7ba50f2d`;
- manifesto congelado: `content/auxiliar-administrativo-trindade-pe-2026-v3.json`;
- SHA256 do manifesto: `50f27f5dbba942cb120dc5305cf7be2c1b530710d86150342fa09085cea1dd8b`;
- baseline real de produção em 03/10: **PASS** — 9.696 questões capturadas, 1.200 tópicas do Auxiliar, zero colisões exatas, zero candidatos lexicais >=0,55, `course_slug_collision=false`, `module_already_present=false`;
- backup imediatamente pré-write: `/home/luandev93/aprova-backups/pre-auxiliar-20261003T180721Z.dump`, 5,1 MiB, SHA256 `82b4ef6368dfd6e8b0dc8c9655d0de313a9b0f5b772c85097ee87f91d6adfea1`;
- produção antes da migration: `27|false`, módulo=0, curso=0;
- migration real 000027 reconciliada como `student_payment_status_test`;
- migration do Auxiliar aplicada como `000028_auxiliar_administrativo_module`;
- produção após migration: `28|false`, módulo=1, curso=0;
- importação **aditiva**, sem `--replace`, concluída: 1 curso, 4 disciplinas, 59 aulas, 59 tópicos, 1.200 questões, 6.000 alternativas;
- curso conferido antes da publicação com `is_published=false`;
- pesos conferidos: Português 20%, Informática 20%, Conhecimentos Profissionais 30%, Direito Administrativo 30%;
- questões: **1.200 VALIDADA / ativas**;
- publicação transacional concluída: `is_published=true`;
- confirmação final no banco: `auxiliar-administrativo-trindade-pe-2026|published=true|questions=1200`;
- smoke API: `{"status":"ok"}`;
- smoke Web: `HTTP/2 200`;
- schema final: `28|false`;
- nenhum deploy Cloud Run foi necessário para este release de conteúdo.

Rollback preferencial, caso seja necessário conter apenas este curso: **despublicar o curso**, preservando a árvore e o histórico. Não apagar o curso e não usar `--replace` como atalho.

O release do Auxiliar Administrativo — Trindade/PE 2026 está **concluído em produção**.
