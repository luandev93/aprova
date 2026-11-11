# Status — PMPE QOM · Clínica Geral

## Harrison's 20th — API e visualização de imagens protegidas (07/11/2026)

Implementada **somente na branch de preparação** a visualização de imagens PNG em aulas e simulados, via API autenticada que confere matrícula no módulo, curso PMPE publicado e aprovação editorial individual da questão. Os 119 vínculos de figura estão registrados no catálogo embutido; o carregador valida o ZIP corrigido e pode enviar os 119 arquivos para **bucket privado de homologação** com prevenção obrigatória de acesso público. A CLI de importação aceita `-lesson-id` para associar questões inativas a aulas em staging, sem apagar tentativas. **Nenhuma imagem foi enviada ao bucket, nenhum acesso foi ativado e nenhum deploy ocorreu.** O conteúdo continua PREPARED_QA e fora da produção. [Operação e testes](harrison-final/HARRISON_MEDIA_IMPLEMENTATION_2026_11_07.md).


## Figuras do Harrison 20e — ZIP recebido e saneado (07/11/2026)

Foram recebidos 119 PNGs de 118 questões. Auditoria local dos arquivos contra o PDF: 119 nomes e vínculos presentes, 94 imagens idênticas a objetos do PDF; 10 recortes incorretos reparados no arquivo corrigido anexado à conversa. A correspondência dos arquivos no ZIP foi registrada no mapa, porém os PNGs **não foram enviados ao repositório nem estão ligados à API/UI**, portanto não há imagens exibidas pelo APROVA. Distribuição de imagens da obra depende de autorização; curso PMPE segue sem ativação. [Relatório](harrison-final/FIGURES_ZIP_REVIEW_2026_11_07.md).


## Atualização Harrison's 20th — 07/11/2026

Preparação técnica isolada no PR #7, sem alteração de curso publicado, usuários, progresso, simulados ou banco real. Nome previsto **Harrison's 20th** (Self-Assessment and Board Review, 20e), exclusivo para **PMPE QOM — Médico (402)** mediante autorização administrativa. Corpus fonte: **57 lotes ativos / 1.281 questões / 10 seções** em `PREPARED_QA`; não somar ao total vigente de **344 questões em preparação do curso** até haver importação e revisão válida. Figura→questão: **119 vínculos** mapeados, mas **0 binários de figuras da 20ª edição aprovados ou confirmados em público**. A obra teórica da 22ª edição é distinta.

Foi adicionada validação de pré-release somente leitura, testes e proteção do default legado de dificuldade na migração 000028. O PR mantém gates de liberação desativados e não implementa, por si só, entitlement na API/UI. Fonte de continuidade: [Harrison's 20th — release readiness](harrison-final/HARRISONS_20TH_RELEASE_READINESS.md). Gate clínico, jurídico, duplicidades contra produção e E2E continuam pendentes.


## Estado vigente — foco médico068

Checkpoint068 —22/10/2026. Ordem vigente: trabalhar somente em aulas/questões de especialidade médica. Entregues10 aulas focais escritas e caderno de21 questões médicas já existentes com comentários dirigidos e acompanhamento documental. Não são21 questões novas. CE permanece160/1000 em preparação (faltam840);0/1000 aprovadas. Total344/2200 em preparação;0/2200 aprovadas. Revisão acumulada obrigatória em440, a96 novas questões. CI06739764611866 success; CI068 pendente até sincronização.

Entrega e retomada: [medical-068/README.md](medical-068/README.md). As prioridades anteriores de Português estão suspensas pela nova ordem. Não retomar ExuLP neste ciclo. Registros abaixo são históricos.

## Atualização vigente — checkpoint067

Checkpoint067 — 22/10/2026: 200 questões de Português de Exu com primeira triagem de enunciado, gabarito marcado e comentário geral; 40 adaptações em quarentena (20 novas), com 200 justificativas de alternativas; 46 retenções semânticas e 114 aguardando revisão integral. Nenhuma revisão integral dos distratores originais ou revisão independente concluída. Quatro grupos sinalizados por proximidade pedagógica, sem declarar deduplicação semântica concluída. Staging permanece344 (LP0/HP9/GS156/SP19/CE160), todas bloqueadas;0/2200 aprovadas. Faltam96 até a revisão acumulada obrigatória em440. CI066:39762713295 success; CI067 pendente até sincronização.

Usar `reuse-exu/audit-067.json` e `reuse-exu/adaptations-067.json`. Verificar com `python3 scripts/pmpe_exu_reuse_067.py --check`. Os registros de066 abaixo são históricos e ficam substituídos por esta atualização quanto à contagem e ao próximo passo.


Atualizado em 21/10/2026 · checkpoint 066 · branch `content/pmpe-qom-clinica-geral-2026`.

**344 questões estruturadas e comentadas**, 1.720 alternativas e análises A–E. **0/2.200 aprovadas; faltam 2.200**. O checkpoint 065 acrescenta 40 questões (14 GS/5 SP/21 CE) e fecha o ciclo de 100 iniciado em244. Todas bloqueadas. Próxima revisão acumulada em440, a96 questões; o próximo ciclo deve parar nesse marco antes de continuar até444.

| Métrica | Estado |
|---|---|
| Matriz | 62 tópicos comparados com texto primário CEPE; NOT_FROZEN |
| Coleta por tópico | 62/62 com candidatas provisórias; zero com publicáveis |
| Português | BLOCKED_PENDING_OFFICIAL_CONFIRMATION |
| Retificações | INCOMPLETE; primeiro termo AOCP conciliado, inventário de atos e conflitos pendentes |
| Âncoras verificadas | 0 |
| Aulas / disciplinas concluídas | 0 / 0 |
| Revisões médica, editorial, jurídica, gabarito e anti-reuso | NOT_RUN |
| Defeitos do banco por gravidade | null; banco não auditado |
| Candidate / release | NOT_CREATED / BLOCKED |

[Estado estruturado](status.json) · [Capacidade e cobertura](CAPACITY_REPORT.md) · [Handoff](HANDOFF.md).

## Reaproveitamento Exu — checkpoint066

200LP inventariadas; primeira passagem de100 núcleos (enunciado, gabarito marcado e comentário geral), sem revisão integral dos distratores originais.20 adaptações com100 análises de opções em quarentena;21 retenções semânticas;59 pré-triadas aguardam revisão completa das alternativas; outras100 aguardam triagem. Nenhuma acrescida às344. Reuso autorizado pelo usuário, sem liberação de produção ou aprovação automática. [Relatório](reuse-exu/README.md). CI065 confirmado success: https://github.com/luandev93/aprova/actions/runs/39667765101 .

## Próximo passo

Triar101–200 de Exu, revisar alternativas originais e obter fontes específicas; confirmar programa oficial de Português antes de integrar. Ciclo100 anterior concluído:12+23+25+40=100, total344. Prosseguir no máximo96 até440 e realizar revisão acumulada de todos os itens porID/hash antes de escrever as4 que faltariam ao checkpoint444. Das38 referências ainda em pesquisa064,21 avançaram e17 ficaram retidas. Outras19 referências novas foram estruturadas, com fonte primária e gabarito pós-recurso. [Entrega065](INCREMENTAL_BATCH_065.md) · [Relação dos100](cycle-002-report.json).

## Histórico significativo

| Lote | Entrega |
|---|---|
| 001 | Branch, README, auditoria, SDD, especificação, matriz e método provisório |
| 002 | 50 referências PMGO; definitivo/pareceres primários |
| 003 | 50 posições PMGO pareadas; 40 CE codificadas em passagem preliminar |
| 004 | Validador de corpus e oito testes |
| 005 | 50 referências UFPA; preliminar isolado; dez testes |
| 006 | Anexo PMPE confrontado com CEPE; ED-001/002 também na primária |
| 007 | Definitivo UFPA espelhado pareado; guard de primária; onze testes |
| 008 | SES-PE Sanitarista, cobertura/capacidade e painel atual consolidado |
| 009 | Onze referências HP/cultura IAUPE com caderno/definitivo primários |
| 010 | Corrigida herança de metadados HP; proveniência vinculada à prova e 17 testes |
| 011 | SES-PE reconferida por número; cinco temas recuperados e transcrição pós-recursos isolada |
| 012 | Contagens do painel derivadas do corpus; 21 testes e cronologia primária IAUPE |
| 013 | Aderência SES-PE corrigida contra matriz SP; estatuto fora do escopo |
| 014 | Dez referências História PE da AOCP 2024, tipo 02; primária/key pendentes |
| 015 | Evidências pendentes impedem verificação/publicação; 27 testes e lead AOCP 714 |
| 016 | Cobertura derivada por tópico: 26 lacunas; relatório protegido no CI e 30 testes |
| 017 | Doze referências SES-SC GS/SP; cinco lacunas de coleta recebem candidatas |
| 018 | Hash da cópia edital, tabela/anexo visualmente conferidos e 62 textos comparados |
| 019 | Painel de capacidade consolidado; snapshots históricos identificados |
| 020 | Revisor/data de revisão validados; CE exige atualização clínica; 34 testes |
| 021 | Barras derivadas de aprovação e coleta; guard de desatualização no CI; 37 testes |
| 022 | Doze candidatas ENARE; três lacunas recebem referências; 38 testes |
| 023 | Doze candidatas PMDF; cinco lacunas recebem referências; CE-20 requer revisão normativa; 40 testes |
| 024 | Treze candidatas médicas ENARE; três lacunas recebem referências; 40 testes |
| 025 | Doze referências ENARE e auditoria de versões; CE-15 com candidata ampla |
| 026 | Resposta final exige versão FINAL e pareamento registrado; três regressões; 43 testes |
| 027 | Dezesseis referências de Administração Hospitalar; GS-22 com candidatas; oito lacunas de coleta |
| 028 | Definitivo administrativo UFPA pareado em 16 posições; seis candidatas IFPB; GS-19 com candidata |
| 029 | Nove referências SES-SC Infectologia; CE-14 com candidatas; seis lacunas de coleta |
| 030 | Oito candidatas Saúde Coletiva; quatro lacunas recebem referências; HP-08/GS-20 ainda vazios |
| 031 | Sete candidatas Médico Auditor; mantidas as duas lacunas e respostas pendentes |
| 032 | Corrigida HP Q13; GS-20 com candidata e definitivo espelhado; 62/62 tópicos provisórios |
| 033 | Corrigido bypass de atualização normativa; diagnóstico documental; 48 testes |
| 034 | Dez candidatas IAUPE reconferidas; quatro classificações corrigidas; P4–P7 documentais, zero aprovadas |
| 035 | PMGO: 50 símbolos reconciliados; pareceres 19/08 registrados; P8 documental em 47 não anuladas |
| 036 | Bloqueio de autoria antes do marco 1 aplicado no checkpoint; rascunho de esclarecimento; 52 testes |

## Integridade e validação

63 testes locais passam. O validador confere proveniência, tema/disciplina, estados P1–P13 e todas as contagens do painel. Metadados clínicos indevidos em HP e trocas de números na leitura SES-PE foram corrigidos. Evidências textuais de gabarito ficam separadas do pareamento documental. Estes controles não executam revisão médica, independente ou jurídica.

Último CI confirmado antes desta entrega: [checkpoint064 — success](https://github.com/luandev93/aprova/actions/runs/39664465601). O CI deste checkpoint deve ser consultado pelo SHA. `latest_commit`: resolver `git log -1 --format=%H -- docs/pmpe-qom-clinica-geral-2026/STATUS.md`; não gravar SHA autorreferencial.

Toda alteração significativa atualiza STATUS, HANDOFF e status.json no mesmo commit. Aplicação, produção, banco, importação e publicação não alterados.

## Aderência à matriz — lote 013

SES-PE Q13/18/26 correspondem a Redes de Atenção, Segurança do Paciente e Qualidade, tópicos SP-03/05/06 do edital alvo. Q20 trata do estatuto dos servidores estaduais e fica fora do escopo. Distribuição corrigida: GS 29, SP 3, fora 15. Temas candidatos, sem confirmação independente ou aprovação. CI lote 012 success: https://github.com/luandev93/aprova/actions/runs/37205702023 .

## História AOCP — lote 014

Dez referências HP da PMPE AOCP 2024, tipo 02 (Q11–20), recuperadas de SRC-027. 161 referências totais: 150 AOCP + 11 IAUPE; HP 21, das quais 10 AOCP. Primária, data, anulações, direitos e revisão independente pendentes; respostas null. SRC-028 corrobora temas, sem tomar sua numeração ou comentário por gabarito. Não contar outros tipos nem usar essas dez como âncora calibrada. CI lote 013 success: https://github.com/luandev93/aprova/actions/runs/37205820088 .

## Evidência de revisão e publicação — lote 015

VERIFIED exige evidência textual não vazia para cada P1–P13. Publicável exige evidência de permissão sob o mesmo controle. PENDING, NOT_RUN, TODO, TBD, UNKNOWN, valores booleanos e espaços não bastam. Fixtures temporárias testam os caminhos positivos e negativos; nenhum registro real foi aprovado. Os testes não autenticam evidências nem executam revisão médica/jurídica.

SRC-029: https://www.institutoaocp.org.br/concursos/714 . Busca indexada associa o endereço ao PMPE 001/2026; leitura direta retorna estrutura comum do site, sem documentos. É lead no domínio oficial, não confirmação integral do edital/retificações. Obter documentos publicados e reconciliar com SRC-015 antes de resolver Português. Não usar 588 (2024) ou 589 (outro certame).

## Cobertura por tópico — lote 016

[Mapa de lacunas](TOPIC_COVERAGE.md) e [dados vinculados às referências](topic-coverage.json): 36/62 tópicos com candidatas não marcadas como anuladas, 26 sem, zero com itens publicáveis. 43 referências sem tópico desta matriz (28 LP pendentes + 15 fora) não cobrem tópicos. Anulação desconhecida não é anulação resolvida; candidata não comprova cobertura dos subtemas. Relatório de coleta, sem frequência preditiva ou autorização de inéditas.

Após mudar matriz/corpus, executar `python3 scripts/pmpe_coverage.py --write`; checkpoint/CI rejeitam relatório desatualizado. Trinta testes incluem anulação, referências sem tópico e detecção de relatório alterado. Priorizar as lacunas no próximo ciclo de descoberta, mantendo a confirmação documental e o marco 1 pendentes.

## Coleta SES-SC — lote 017

[Auditoria da descoberta](SES_SC_RESEARCH.md): doze candidatas tipo 01 (sete GS, cinco SP), sem respostas ou aprovação. SRC-030 PDF espelhado, SRC-033→034 confirma vínculo oficial SES-SC/671, sem caderno/key primários. Divergência 10/11 de janeiro mantém data null. Cinco tópicos antes vazios recebem candidatas: GS-02/09, SP-07/12/13; 41/62 agora têm candidatas, 21 lacunas, zero com itens publicáveis. Q15 permanece GS-03 e não resolve SP-02; Q32/41 são match amplo. Após corpus/matriz, regerar mapa antes do checkpoint.

## Cópia do edital — lote 018

[Auditoria](EDITAL_COPY_AUDIT.md) e [manifesto](edital-copy-audit.json) identificam SRC-001 por hash. Tabela p.5 e QOM p.14 visualmente conferidos; 62/62 textos da matriz encontrados sob normalização. Português bloqueado, GS-11 ausente, retificações incompletas. Sem bytes/assinatura oficiais: esta é cópia PCI, não nova fonte independente. Se matriz mudar, refazer comparação antes de citar 62/62. Não trocar p.14 da cópia pelo locator p.26 do visualizador primário.

## Consolidação 019

Totais atuais: 173 referências, GS 36, SP 8; 41/62 tópicos com candidatas e 21 lacunas, zero publicáveis. Corrigido trecho antigo do painel de capacidade; snapshots dos lotes descrevem seus estados históricos. CI lote 018 confirmado, 30 testes. Próxima ação registrada em status.json continua primárias/gabaritos SES-SC 671, Português/retificações 714 e coleta das lacunas.

## Proveniência da revisão — lote 020

Corrigidos dois caminhos de aprovação indevida no validador: VERIFIED agora exige verification_reviewer textual sem marcador pendente e verified_at como data de calendário válida YYYY-MM-DD; CE exige clinical_currency CURRENT, rejeitando NOT_APPLICABLE. As quatro novas regressões cobrem revisor inválido, data inválida, dispensa clínica em CE e aceitação de NOT_APPLICABLE fora de CE. Fixtures sintéticas não aprovam registros reais. Total: 34 testes, 173 referências, zero verificadas/publicáveis.

A pesquisa de gabarito SES-SC continua sem documento final verificável. AOCP 671/714 não expôs os documentos na extração; o catálogo TEC exigiu login nos links de arquivos, e os links de download do Gran não foram expostos. Isso descreve limites de acesso, não ausência de gabarito ou retificação. Preservar respostas/data pendentes e continuar a coleta de primárias antes do marco 1.

## Progresso horizontal — lote 021

[Indicador](progress.svg) e [dados](progress.json) derivados por scripts/pmpe_progress.py: banco aprovado 0/3.000 (0%), anteriores publicáveis 0/2.000, inéditas validadas 0/1.000; coleta provisória 41/62 tópicos (66,1%). A coleta não indica conclusão do curso; uma candidata pode ter anulação, revisão e direitos pendentes. Não há percentual global confiável para planejamento, aulas e release.

Após alterar status, matriz ou corpus, executar `python3 scripts/pmpe_progress.py --write` antes do checkpoint. CI rejeita dados ou imagem desatualizados; README raiz e painel mostram o mesmo SVG. Três novas regressões protegem a separação coleta/aprovação, matriz vazia e detecção de progresso obsoleto. Total 37 testes; aprovações e bloqueios permanecem inalterados. Próxima ação mantém documentos primários, Português/retificações e as 21 lacunas.

## Coleta ENARE — lote 022

Doze referências comuns AOCP Odontologia ENARE 2023/2024 (cinco GS/sete SP): 185 totais, 174 AOCP + 11 IAUPE; GS 41/SP 15. SP-01/02/04 recebem candidatas: 44/62 tópicos com candidatas (71,0%), 18 lacunas. Zero verificadas/publicáveis. [Auditoria](ENARE_RESEARCH.md).

Gabarito preliminar espelhado SRC-036 transcrito em preliminary_answer; final_answer/official_answer null, anulação PENDING. Guard novo impede qualquer preliminar de preencher campos finais, mesmo fora do estado de pareamento histórico. 38 testes. Não duplicar o bloco comum por profissão/tipo; não usar como calibração QOM. Caderno/key primários, definitivo, pareceres, direitos e atualização pendentes.

## Coleta PMDF — lote 023

Doze referências AOCP Administrativo tipo 02 (nove GS/três CE-20 legais): 197 totais, 186 AOCP + 11 IAUPE; GS 50, CE 68 (65 médicas + três legais). GS-13/17/18/21 e CE-20 recebem candidatas: 49/62 tópicos com candidatas (79,0%), 13 lacunas. Zero aprovadas. [Auditoria](PMDF_RESEARCH.md).

GS é match amplo sem contexto hospitalar; ECA/Maria da Penha não cobrem Estatuto da Juventude nem atualização completa. Respostas null, key/anulação/primária/direitos pendentes. CE-20 requer revisão normativa CURRENT para VERIFIED e admite NOT_APPLICABLE clínico; demais CE continuam exigindo clínica CURRENT. Duas regressões adicionais, 40 testes. SRC-041 é lead oficial ENARE, sem PDFs extraídos; não libera primária nem capacidade.

## Coleta médica ENARE — lote 024

Treze candidatas AOCP acesso direto tipo 04, SRC-042; 210 referências totais, 199 AOCP + 11 IAUPE. CE 81 (78 médicas/três legais). CE-12/18/19 recebem candidatas: 52/62 tópicos (83,9%), dez lacunas. Zero aprovadas.

Respostas null; primária, definitivo, anulações, direitos e revisão clínica independente pendentes. Não transferir o preliminar de Odontologia para este caderno, nem multiplicar tipos/programas. Caso clínico é somente uma característica candidata do texto, sem validação médica. [Auditoria](ENARE_RESEARCH.md).

Lote 024: duas regressões de História agora selecionam subject_candidate HP explicitamente, sem depender da última linha do corpus. Quarenta testes mantidos; nenhuma regra de aprovação relaxada.

## Ampliação e versões ENARE — lote 025

Doze referências adicionais (sete CE, três SP, duas GS): 222 totais, 211 AOCP + 11 IAUPE; CE 88 (85 médicas/três legais), SP 18, GS 52. Coleta em 53/62 tópicos (85,5%), nove lacunas; zero aprovadas. CE-15 recebe candidata ampla, sem comprovar suficiência.

Auditoria de versões [ENARE_RESEARCH.md](ENARE_RESEARCH.md): SRC-042/043 têm gabaritos sem versão oficial certificada e divergências. Nenhuma resposta promovida, anulação PENDING. SRC-044 é lead Médico Auditor SES-SC, sem posição/tipo, excluído das quantidades. Quarenta testes permanecem.

## Resposta final exige versão e pareamento — lote 026

O validador rejeita final_answer preenchida sem answer_key_version FINAL, sem answer_pairing_status HISTORICAL_FINAL_KEY_PAIRED ou sem final_key_paired true no registro da prova. Três regressões cobrem versão UNKNOWN, marcação FINAL sem pareamento registrado e linha não pareada mesmo com key final registrado. São fixtures temporárias; nenhum registro real foi aprovado. Suíte com 43 testes.

SRC-045: catálogo PCI Médico Auditor SES-SC, ano 2025 no catálogo em contraste com SRC-044 2026. Lista nomes de caderno e key, mas exige verificação de segurança; PDFs não lidos. Não confirmar identidade, data, respostas ou primária pelo nome de arquivo. Coleta permanece 222 referências, 53/62 tópicos e nove lacunas; zero aprovadas.

## Administração Hospitalar UFPA — lote 027

Dezesseis referências específicas AOCP adicionadas: 238 totais, 227 AOCP + 11 IAUPE; Gestão 68. GS-22 recebe candidatas; coleta em 54/62 tópicos (87,1%), oito lacunas, zero aprovadas. [Auditoria](UFPA_ADMIN_RESEARCH.md).

SRC-046 é caderno espelhado do edital administrativo 04/2016; tipo e data efetiva não identificados. SRC-047 é catálogo, sem documento de gabarito. Respostas null, anulação desconhecida; todos os gates pendentes. Não reutilizar o gabarito médico SRC-016, nem recontar o bloco comum entre cargos. Primária, definitivo próprio, direitos, revisão e deduplicação textual pendentes.

## Pareamento UFPA e coleta IFPB — lote 028

Dezesseis posições UFPA Administração Hospitalar pareadas com definitivo espelhado SRC-048, página 2, seção do cargo; 127 pareamentos históricos (61 primários, 66 espelhados). Sem X nessa seção, primária/pareceres pendentes; tipo não presumido. SRC-049 aponta rota AOCP legada id=104, que retornou 404; isso não comprova inexistência de arquivo.

Seis candidatas IFPB Enfermeiro tipo 01: cinco GS, uma SP. 244 referências totais, 233 AOCP + 11 IAUPE; GS 73/SP 19. GS-19 recebe candidata ampla de tecnologia aplicada ao trabalho em saúde, sem cobrir todos os subtemas. Coleta em 55/62 tópicos (88,7%), sete lacunas; zero aprovadas. SRC-051 não confirma versão/cargo/tipo, respostas finais null. [Auditoria](IFPB_RESEARCH.md).

## Infectologia SES-SC — lote 029

Nove candidatas específicas tipo 01: sete CE-14 e duas SP-05. 253 referências totais, 242 AOCP + 11 IAUPE; CE 95 (92 médicas/três legais), SP 21. CE-14 recebe candidatas: coleta em 56/62 tópicos (90,3%), seis lacunas. Zero aprovadas; pareamentos definitivos permanecem 127. [Auditoria](SES_SC_RESEARCH.md).

SRC-052 é espelho T0558058N, edital 001/2025; SRC-053 catálogo secundário 2026. Data efetiva null, respostas null, versão UNKNOWN e anulação PENDING. Não transferir key Sanitarista, Auditor ou outros tipos. Primária, definitivo próprio, direitos e revisão médica/normativa independente pendentes.

## Saúde Coletiva ENARE — lote 030

Oito candidatas SP específicas tipo 01 adicionadas: 261 referências totais, 250 AOCP + 11 IAUPE; SP 29. SP-08/09/10/11 recebem candidatas: coleta em 60/62 tópicos (96,8%), duas lacunas — HP-08 e GS-20. Zero aprovadas; pareamentos definitivos permanecem 127. [Auditoria](ENARE_RESEARCH.md).

SRC-054 espelhado, T1050013N, edital 04/2023, Saúde Coletiva; bloco comum Q1–20 não recatalogado. Q30/SP-08 e Q56/SP-10 são match amplo. Q56 precede a Portaria 3.005/2024: não comprova domínio da norma atual. Respostas null; primárias, definitivo próprio, anulações, direitos e revisão normativa independente pendentes.

## Médico Auditor SES-SC — lote 031

Sete candidatas específicas tipo 01: três GS e quatro SP. Corpus com 268 referências (257 AOCP + 11 IAUPE), zero aprovadas; 127 pareamentos definitivos. Coleta permanece 60/62 tópicos; HP-08 e GS-20 ainda sem candidatas. [Auditoria](SES_SC_RESEARCH.md).

SRC-055 é espelho do caderno; respostas null, versão UNKNOWN, anulação PENDING. Caderno/key primários, pareceres, data, direitos e revisão independente pendentes. Q37 trata risco genérico e Q49 licitação: menções a projeto nas alternativas não comprovam gestão de projetos em saúde. Sem inéditas antes do marco 1. CI lote 030 confirmado success; 43 testes.

## Lacunas e pareamento UFSCAR — lote 032

Corrigida a classificação PMPE tipo 02 Q13, de HP-05 para HP-08 após releitura de SRC-027; mesma referência, sem duplicação. Adicionada uma candidata GS-20, UFSCAR Administração Q33/SRC-056, com definitivo espelhado SRC-057, resposta histórica B. São 269 referências (258 AOCP + 11 IAUPE), 128 pareamentos definitivos (61 primários/67 espelhados) e zero aprovadas.

Coleta: 62/62 tópicos com candidatas, zero lacunas iniciais. Isso não demonstra suficiência, subtemas cobertos, frequência, capacidade ≥2.000 ou autorização de inéditas. HP-08 trata quilombos genéricos sob o bloco História PE; GS-20 trata PMBOK em concurso hospitalar, sem caso aplicado à saúde. Aderência regional/hospitalar e revisão independente pendentes. [Auditoria](GAP_REVIEW.md).

Tipo/data UFSCAR não presumidos; gates, primárias, pareceres, direitos e atualização permanecem pendentes. CI lote 031 confirmado success; 43 testes. Próxima frente: validação documental e revisão de aderência, Português/retificações e capacidade, antes de ampliar volumes ou autorar inéditas.

## Atualização normativa e diagnóstico — lote 033

Reproduzido um caminho de aprovação indevida em fixture temporária: todos os gates PASS e clinical_currency CURRENT permitiam VERIFIED com normative_currency PENDING fora de CE-20. Corrigido: toda atualização normativa deve estar CURRENT ou NOT_APPLICABLE após revisão; tópicos explicitamente legais/políticas não aceitam dispensa. Cinco regressões adicionais; suíte com 52 testes. Nenhum registro real aprovado.

[Diagnóstico dos bloqueios](VALIDATION_AUDIT.md): 258 referências sem caderno primário, 208 sem key primário, 139 com anulação desconhecida, 92 com clínica PENDING, 122 com normativa PENDING e 269 com direitos REVIEW_REQUIRED. Contagens sobrepostas, não somar. Corpus permanece 269 referências, 128 pareamentos definitivos e 62/62 tópicos com candidatas; zero aprovadas. Priorizar dez candidatas IAUPE com documentos primários e caderno primário PMGO; revisões independentes e direitos ainda pendentes.

AOCP 714/588/671, reabertos em 06/10/2026, continuam expondo só navegação; arquivo ENARE SRC-041 sem links de caderno/key na leitura disponível. Isso não demonstra inexistência de documentos/retificações. CI lote 032 confirmado success.

## Conferência IAUPE e errata — lote 034

[Revisão por questão](IAUPE_REVIEW.md): dez candidatas e Q36 anulada reconferidas. Q41 → HP-08, Q42 → HP-05, Q45 → HP-08; Q44 tem contexto pernambucano explícito. P4–P7 PASS_DOCUMENTARY não equivalem a VERIFIED.

Errata do lote 032: HP-05 inclui Formação de Quilombos; AOCP Q13 retorna a HP-05. HP-08 agora tem Q41/Q45 IAUPE como candidatas regionais; continuam 62/62 tópicos provisórios, zero aprovados. Não reutilizar a justificativa anterior que excluía quilombos de HP-05.

## Reconciliação PMGO — lote 035

[Auditoria documental](PMGO_DOCUMENTARY_REVIEW.md): SRC-059 pareceres 19/08 e SRC-060 key 09/08 registrados. Cinquenta símbolos iguais ao definitivo SRC-006; anuladas Q24/25/28 mantidas com P8 FAIL. Outras 47 têm P8 PASS_DOCUMENTARY, sem revisão médica atual ou aprovação. AOCP 419 tem conflito de identidade; caderno primário continua pendente. Contagens: 269 referências, 128 pareamentos, zero verificadas/publicáveis.

## Marco 1 e esclarecimentos — lote 036

[Pedido documental](CLARIFICATION_REQUEST.md) preparado, não enviado. Consulta AOCP 714 retornou navegação; CEPE retornou Checking language requirements. Busca não autenticou retificação; Português bloqueado e retificações INCOMPLETE.

Checkpoint exige marco 1 APPROVED com oito gates PASS/evidências, revisor/data e estados coerentes antes de original_questions_drafted/validated > 0. Matriz FROZEN, Português CONFIRMED, retificações RECONCILED, capacidade DEMONSTRATED e âncoras verificadas são obrigatórios. Quatro regressões novas, 52 testes; fixtures não aprovam o projeto. Estado real permanece BLOCKED, oito gates PENDING e inéditas zero.

## Triagem GS e retenção conceitual — lote 037

Triagem de 25 candidatas GS (9 PMDF/16 UFPA): 9 com saúde explícita, 1 nas alternativas e 15 genéricas/policiais. Q39 UFPA retida por conflito conceitual missão/visão; gabarito histórico A preservado, sem inferir anulação. Revisão independente NOT_RUN; nenhuma aprovação. [Auditoria](GS_SCOPE_REVIEW.md). Corpus permanece 269 referências e 128 pareamentos; zero verificadas/publicáveis. CI lote 036 confirmado success; 52 testes.

## Primária AOCP e primeiro termo — lote 038

Abertura AOCP SRC-061 lida e 62/62 textos da matriz reconferidos. Primeiro termo SRC-062 (Portaria 310 de 14/10) conciliado: remissão 10.1.2 corrigida, cronograma substituído e QOM 30 pontos de redação mantidos. Anexo II não alterado: LP/GS-11/idioma pendentes. ED-005/006 abertos; inventário de atos INCOMPLETE. Bytes/assinatura não obtidos; nenhum item aprovado. [Revisão](RETIFICATION_01_REVIEW.md). Corpus: 269 referências, 128 pareamentos, zero verificadas/publicáveis; 52 testes. CI lote 037 confirmado success.

Comunicado SRC-063 de 08/10 também lido em primária: prazos de isenção 14/10 às 13h/14h concordam com termo 1; já encerrados em 17/10. Inventário global continua INCOMPLETE.

## Questões: primeiro lote comentado — lote 039

Primeiro lote com 10 comentários explicativos de anteriores HP redigidos (IAUPE Q33/37–45): 6 núcleos apoiados nas fontes lidas, 2 fundamentos parciais e 2 retenções específicas. Q36 anulada excluída. Revisão independente/distratores/direitos/transcrição autorizada pendentes; zero aprovadas/publicáveis. Não é pacote de importação. [Ler comentários](HISTORY_REVIEW_BATCH_001.md). Corpus: 269 referências, 128 pareamentos históricos; 52 testes. CI lote 038 confirmado success.

No lote 039, Q45 teve fundamento inicial reforçado por SRC-074; Q41 ficou com conflito bibliográfico confirmado, e Q44 exige revisão de possível problema de unicidade. Nenhuma anulação ou letra oficial alterada.

## Comentários A–E e fundamento Q40 — lote 040

Q40 teve a fundamentação inicial completada com dissertação UNICAP SRC-077. Lote mantém 10 questões históricas e 10 comentários principais: 7 apoiados inicialmente, 1 parcial e 2 retidos. Redigidas 50 análises por alternativa, com corroboração, inferências e lacunas explícitas; zero revisões independentes ou aprovações. [Conteúdo](HISTORY_REVIEW_BATCH_001.md). Corpus sem alteração: 269 referências, 128 pareamentos, zero verificadas/publicáveis; 52 testes. CI lote 039 confirmado success.

## Primeiro lote médico — checkpoint 041

[Cinco comentários de Clínica Geral e 25 análises A–E](CLINICAL_REVIEW_BATCH_001.md), PMGO Q11–15: síndrome nefrótica, doença péptica, gota, insuficiência cardíaca/choque e dengue. Corrigidas Q12 (intestinal → doença péptica; caso=true), Q14 (pé diabético/CE-06 → insuficiência cardíaca e choque/CE-02, aderência ampla) e Q15 (leptospirose → dengue; caso=true). As outras 35 referências médicas PMGO ainda exigem reconferência temática. Q11/Q12/Q13 retidas por contexto clínico/generalização/unicidade; Q14/Q15 exigem revisão de classificação e gravidade. Gabaritos históricos preservados.

Agora há 10 comentários HP + 5 CE, com 50 + 25 análises de alternativas. São rascunhos de revisão de anteriores, não inéditas ou itens importáveis. Zero aprovadas, zero publicáveis; 269 referências e 128 pareamentos mantidos. Revisão independente, direitos e comparação com caderno primário pendentes. CI checkpoint 040 confirmado success: https://github.com/luandev93/aprova/actions/runs/39050939780 .

## Reconferência temática médica — checkpoint 042

[40/40 referências médicas PMGO relidas por número](PMGO_THEMATIC_REVIEW.md): cinco no lote 041 e 35 agora. Neste checkpoint, 29 tópicos e 28 indicadores de caso corrigidos; demais descrições refinadas. São 13 casos individualizados no conjunto, não 40. Não houve revisão clínica independente ou mudança de gabaritos; Q24/25/28 permanecem anuladas.

Q23 é sorologia HBV, não ética. CE-11 perde sua única candidata: coleta corrigida para **61/62**, uma lacuna real, zero aprovadas. 269 referências e 128 pareamentos mantidos. Estatísticas temáticas antigas deste caderno não devem sustentar predição. CI lote 041 success: https://github.com/luandev93/aprova/actions/runs/39053010006 .

## Ética e segundo lote médico — checkpoint 043

[Cinco novos comentários médicos e 25 análises A–E](CLINICAL_REVIEW_BATCH_002.md), PMGO Q16–20: Child-Pugh, Glasgow, SOFA e pneumonia. São 10 comentários CE/50 análises CE, além de 10 HP/50 análises HP. Gabaritos históricos preservados; Q18/Q19 com retenções de definição/versão/limiar, zero aprovadas.

[Ética CE-11](ETHICS_REVIEW.md): candidata SES-SC Q58 catalogada com aderência ampla, sem letra oficial. Q55 foi lida, mas fica fora das contagens: a norma citada tem dispositivos assinalados como suspensos no arquivo oficial CFM. Não restaurado o erro PMGO Q23. Coleta volta a 62/62 com candidatas provisórias, sem comprovar suficiência ou publicação. Totais: 270 referências, CE96 (três legais), AOCP259/IAUPE11; 128 pareamentos históricos e zero verificadas/publicáveis. CI checkpoint042 success: https://github.com/luandev93/aprova/actions/runs/39053213320 .

## Lote médico ampliado — checkpoint044

[Dez novos comentários médicos e 50 análises A–E](CLINICAL_REVIEW_BATCH_003.md), Q21/22/23/26/27/29/30/31/32/33. Total CE20 comentários/100 análises; com HP, são30 comentários principais/150 análises. Não contam como questões inéditas ou aprovadas. Caxumba, sorologiaHBV, AVC, Parkinson, artrites, DII, delirium e sangramento digestivo abordados. Q27 retida por generalização sobre antipsicóticos; outras lacunas por alternativa estão indicadas. Q24/25/28 anuladas excluídas.

Corpus permanece270 referências,128 pareamentos e zero verificadas/publicáveis. Nenhum deploy/import/publicação. CI043 success: https://github.com/luandev93/aprova/actions/runs/39054106528 . A próxima execução prioriza comentários Q34–43, mantendo recepção de provas como apoio à extração e proveniência, não dispensa de revisão clínica ou direitos.

## Extração do PDF enviado — checkpoint045

[Extração concluída](PMGO_UPLOAD_EXTRACTION.md):69 páginas, quatro tipos,200 posições objetivas/1000 alternativas;50 objetivas únicas(40 específicas,8 Português,2 Goiás) e1 discursiva. Texto-base e destaques preservados; correspondências entre tipos no manifesto. Arquivos completos de leitura/JSON/ZIP preparados para o usuário. Sem gabarito nestePDF; respostasnull na extração.

Não são50 referências novas: o tipo01 já estava no catálogo. Mantidos270 achados,128 pareamentos históricos e zero aprovadas/publicáveis. Nenhuma importação/publicação. CI044 success: https://github.com/luandev93/aprova/actions/runs/39054644180 .

## Integração do conteúdo e gabarito — checkpoint046

[37 questões completas e 185 alternativas no schema v3](../../content/pmpe-qom-clinica-geral-2026/staging/pmgo-2022.json), com 50/50 respostas da imagem conciliadas ao definitivo primário já catalogado. [Auditoria do lote](PMGO_STAGING.md): 28 vínculos temáticos explícitos e 9 complementares; 3 anuladas excluídas, 2 de Goiás fora e 8 de Português aguardam programa oficial. Reutilizados 20 comentários/100 análises em revisão; 17 comentários pendentes. Todas BLOQUEADA, curso não publicado, zero aprovadas. CLI real incluído em job dedicado de dry-run no CI; não requer banco. CI045 success: https://github.com/luandev93/aprova/actions/runs/39056106593 .

## Nova prova e integração PMRN — checkpoint047

[PMRN2022 Consulplan](PMRN_STAGING.md): extraídas80 questões/400 alternativas e conciliadas80 respostas com PDF pós-recursos espelhado e imagem enviada; Q66 alterada para E, nenhuma anulação nesta seção. [Manifesto](../../content/pmpe-qom-clinica-geral-2026/staging/pmrn-2022.json) com60 questões/300 alternativas:45 vínculos explícitos e15 complementares.10 Português aguardam programa e10 Raciocínio Lógico fora do curso. Três casos compartilhados incorporados integralmente aos seis itens dependentes. Tabela/figura mantidas na extração; nenhum duplicado exato entre130 itens com texto completo comparados; semelhanças e restante do corpus pendentes.

Total estruturado97 questões/485 alternativas;20 comentários em revisão e77 ainda não redigidos. Corpus350 referências,208 pareamentos históricos; zero aprovadas. Nenhuma importação/publicação de banco. CI046 passou tanto documentação quanto importador Go real em dry-run: https://github.com/luandev93/aprova/actions/runs/39056751865 .

## Ampliação e conteúdo implementado — checkpoint048

[IBFC/Consulplan/IADES](EXPANDED_BOARDS_RESEARCH.md):60 referências IBFC com definitivo primário, Q56/57 anuladas;38 candidatas temáticas não anuladas. IADES e Consulplan adicionais permanecem leads sem inflar contagens. [17 comentários médicos/85 análises novos](CLINICAL_REVIEW_BATCH_004.md) incorporados ao manifesto PMGO; total37 CE/185 análises CE.97 questões estruturadas,37 comentadas e60 ainda pendentes. Não houve gravação em banco ou aprovação independente. CI047 success: https://github.com/luandev93/aprova/actions/runs/39057696371 .

## PMRN Gestão/Saúde Pública — checkpoint049

[14 comentários/70 análises novos](PUBLIC_HEALTH_REVIEW_BATCH_001.md) incorporados ao manifesto:Q21–32,Q38,Q80.97 questões estruturadas,51 comentadas/255 análises;46 clínicas PMRN ainda sem comentário. Q24/Q26/Q31/Q38 com ressalvas de unicidade/atualização;Q31/Q38/Q80 exigem revisão clínica apesar da classificação GS. Normativa independente e recorte temporal pendentes em todos os14. Nenhuma publicação de banco. CI048 success: https://github.com/luandev93/aprova/actions/runs/39058736439 .

## PMRN Clínica Geral — checkpoint050

[10 comentários/50 análises novos](CLINICAL_REVIEW_PMRN_BATCH_001.md),Q34/36/39/40/54/61/62/63/73/78,integrados ao manifesto. Cálculos conferidos;Q61 com retenção diagnóstica,demais ressalvas por questão. Agora61/97 questões comentadas com305 análises;36 sem comentário. Todas bloqueadas,zero aprovadas. Corpus410 referências/268 pareamentos,sem alteração de contagem nesta passagem. CI049 success: https://github.com/luandev93/aprova/actions/runs/39059074213 .

## Checkpoint051 — saldo obrigatório e cardiologia

[Saldo derivado da meta](GOAL_PROGRESS.md): **0/3.000 aprovadas; faltam3.000**. Em preparação:97 questões completas,73 comentadas,24 sem comentário. Anteriores0/2.000; inéditas0/1.000. Essa linha deve aparecer em cada atualização ao usuário.

[12 comentários/60 análises novos](CLINICAL_REVIEW_PMRN_BATCH_002.md) integrados:Q43/44/48/50/51/52/53/60/65/66/77/79. Gabaritos históricos preservados; nenhuma revisão independente ou importação de banco. CI050 ainda não observado; não confundir com CI049 aprovado. Relatório de saldo gerado automaticamente e verificado junto aos demais indicadores.

## Checkpoint052 — urgências e saldo

[12 comentários/60 análises novos](CLINICAL_REVIEW_PMRN_BATCH_003.md) integrados,Q47/49/55/56/57/58/59/67/69/71/72/74. **0/3.000 aprovadas; faltam3.000**.97 estruturadas,85 comentadas,12 sem comentário. [Relatório automático](GOAL_PROGRESS.md). Fontes parciais e históricas explicitadas; retenções Q56/59/67 registradas. Não houve aprovação independente,importação ou publicação. CI051 não observado.


## Checkpoint053 — comentários do lote atual concluídos

97 questões completas/485 alternativas; 97 comentadas em primeira autoria, 485 análises A–E e nenhuma sem comentário. Todas bloqueadas. **0/3.000 aprovadas; faltam 3.000**. Anteriores 0/2.000, inéditas 0/1.000. 54 testes de integridade. [12 comentários/60 análises novos](CLINICAL_REVIEW_PMRN_BATCH_004.md). Gabaritos, enunciados e alternativas preservados. Não houve importação ou publicação.


## Checkpoint054 — restauração da árvore remota

A comparação remota detectou que a árvore do checkpoint050 tinha apenas22 entradas, contra4541 no049. Os checkpoints seguintes herdaram a perda de arquivos; a suíte local não detectava a divergência. Restaurados os arquivos do049 por SHA, preservando todos os blobs presentes no053. União conferida:3781 blobs, incluindo aplicação, workflow e dados prévios. Nenhuma publicação ou gravação no banco.

97 questões estruturadas e comentadas; **0/3.000 aprovadas; faltam3.000**. CI remoto será verificado após salvar; testes locais não substituem essa verificação. [Auditoria](REMOTE_TREE_RECOVERY.md).


## Checkpoint055 — questões IBFC completas

135 questões completas/675 alternativas; 97 comentadas em primeira autoria e 38 comentários IBFC pendentes. **0/3.000 aprovadas; faltam 3.000**. Todas bloqueadas; sem importação ou publicação. [Auditoria IBFC](IBFC_STAGING.md). Extraídas40 questões com200 alternativas;38 incluídas,2 anuladas excluídas.60 respostas do definitivo primário reconciliadas. Nenhuma duplicata exata contra97 questões prévias.


CI054 confirmado: ambos os jobs (checkpoint e importador Go real em dry-run) passaram em https://github.com/luandev93/aprova/actions/runs/39096268518 . A validação do novo terceiro manifesto depende do CI055.


## Checkpoint056 — comentários SUS IBFC

135 questões completas/675 alternativas; 107 comentadas em primeira autoria e 28 comentários clínicos IBFC pendentes. **0/3.000 aprovadas; faltam 3.000**. Todas bloqueadas; sem importação ou publicação. Dez comentários e50 análises A–E integrados ao manifesto IBFC. [Relatório](PUBLIC_HEALTH_REVIEW_IBFC_BATCH_001.md).

CI055: https://github.com/luandev93/aprova/actions/runs/39096404234 — conferir resultado remoto; validação056 pendente.


## Checkpoint057 — primeira autoria IBFC concluída

135 questões completas/675 alternativas; **135 comentadas em primeira autoria**, com675 análises A–E e nenhum comentário pendente de redação no lote estruturado. **0/3.000 aprovadas; faltam3.000**. Todas bloqueadas; sem importação ou publicação. [28 comentários/140 análises novos](CLINICAL_REVIEW_IBFC_BATCH_001.md). Retenções incluemQ33 (sobreposição de conceitos),Q34 (LABA não especificado),Q44 (tabela original),Q45 (evidência farmacológica),Q49 (rim único) eQ54 (modelosGenebra). Gabaritos,enunciados e opções preservados. CI056 passou nos dois jobs; CI057 deve ser conferido.


## Checkpoint058 — retenções com evidência adicional

135 questões estruturadas e comentadas,675 análises A–E. **0/3.000 aprovadas; faltam3.000**. Cinco comentários IBFC aprofundados; nenhuma questão ou aprovação nova. [Auditoria](IBFC_DOCUMENTARY_FOLLOWUP_058.md). Genebra possui validações anteriores à prova; manterQ54 retida por ambiguidade. Q33 diferencia definição documental de inferência de sobreposição; Q34 explicita associação de alívio; Q44 obtém diretrizSBC primária; Q45 recebe bulas sem inferir segurança por ausência de contraindicação expressa. CI057 passou nos dois jobs,incluindo importador Go emdry-run.


## Checkpoint 059 — História PE no manifesto

144 questões completas/720 alternativas; 144 comentadas em primeira autoria. **0/3.000 aprovadas; faltam 3.000**. Nove questões de História PE integradas; Q36 anulada excluída e Q38 retida por imagem. Todas bloqueadas, sem importação ou publicação. [Auditoria](IAUPE_STAGING.md). Fontes primárias SRC-020/021 baixadas e identificadas por SHA-256; nove respostas históricas conciliadas com o catálogo e os comentários. Comparadas com as 135 questões anteriores: nenhuma duplicata exata. Proximidade temática, direitos e revisão independente pendentes. Comentários preexistentes reutilizados, sem alegar nova autoria ou nova referência. CI058 confirmado success: https://github.com/luandev93/aprova/actions/runs/39620129423 .


## Checkpoint 060 — metas por matéria revisadas

Meta revisada pelo usuário: **2.200 questões** — Português 500, História PE 100, Gestão 500, Saúde Pública 100 e Clínica Geral 1.000. Preparação: 144 questões completas e comentadas. **0/2.200 aprovadas; faltam 2.200**. Nova divisão entre anteriores/inéditas pendente; demais gates preservados. As metas anteriores dos checkpoints até059 são históricas. SPEC, currículo e indicadores seguem os novos valores. Não houve alteração de questões, importação ou publicação. CI059 confirmado success: https://github.com/luandev93/aprova/actions/runs/39639946283 .


## Checkpoint061 — primeiro lote de100 e revisão progressiva

**244 questões estruturadas e comentadas**, 1.220 alternativas e análises A–E. **0/2.200 aprovadas; faltam2.200**. Lote061 adiciona100 anterioresAOCP:66GS/26CE/8SP. Todas em primeira autoria e bloqueadas; fontes por alternativa e revisão independente pendentes. [Conteúdo e retenções](INCREMENTAL_BATCH_061.md) · [Rotina obrigatória](INCREMENTAL_WORKFLOW.md). Revisões acumuladas em440/880/1320/1760/2200; primeiro marco a196 questões. Relatar após mais100 (344); se o lote cruzar440, fracionar e revisar antes de continuar. Corrigidos29 vínculos temáticos;27 referências novas e40 posiçõesSES conciliadas ao PDF pós-recursos espelhado. Total437 referências/335 pareamentos. Não houve aprovação, importação ou publicação. CI060 confirmado success: https://github.com/luandev93/aprova/actions/runs/39641052515 .

| 062 | 48 novas referências,12 questões comentadas/60 análises com fontes por opção; parcial do lote100, sem aprovação |

| 063 | 23 questões/115 análises;13 retenções explícitas;34 novas referências;48 cadernos de referências confirmados na primária por hash |

## Checkpoint 064

25 novas estruturadas, 48 referências primárias novas, correção de extração de 207Q42 sem aumento de contagem e cinco críticas fora do staging. Oito manifestos mantidos bloqueados.

## Checkpoint065

Ciclo100 fechado em344, com200 novas análises e19 novas referências.17 pendentes064retidas; críticaM66Q53fora do manifesto. Nove builders; sem importação/publicação.


### Validação ZIP Harrison 20e — 07/11/2026

119 PNGs e 119 SHA-256 conferidos no pacote corrigido, sem órfãos. A CLI de homologação foi reforçada para rejeitar divergência entre pacote, checksum e questão. Não ocorreu upload GCP nem alteração de produção.


### Ensaio integral de importação (banco descartável)

Criado teste de CI que importa os 57 lotes e as 1.281 questões na base PostgreSQL descartável e não publicada, verifica 6.405 alternativas, vínculos de aula, zero tentativas e idempotência integral. Não confundir com homologação GCP: este é um ensaio automatizado e não altera alunos ou produção. O resultado do teste deve ser confirmado após a execução do CI.


### Resultado comprovado — ensaio integral 1.281/1.281

No commit `e44f6da9b835aa7f8a9a6a42da8e98386022abfc`, o workflow de homologação **descartável** [42424110461](https://github.com/luandev93/aprova/actions/runs/42424110461) concluiu **SUCCESS**: 57 lotes, 1.281 questões inativas PREPARED_QA, 6.405 alternativas, 1.281 vínculos com aula sintética, reimportação 1.281/1.281 sem duplicar, tentativas de aluno 0 e recusa de conteúdo alterado. Não houve importação real em GCP, upload de imagens ou promoção a produção.


## Preparação das 10 seções do Harrison 20e (07/11/2026)

Criado particionador determinístico dos 57 lotes em 10 arquivos staging `SECTION_I.json` … `SECTION_X.json`, conferindo os 1.281 IDs, as quantidades oficiais por seção e rejeitando duplicidades, itens não pendentes e totais divergentes. O CI também valida o particionamento e preserva lotes originais. São **arquivos para homologação**, não uma importação real; nenhuma publicação, imagem ou progresso do aluno foi alterado.


### Ensaio das dez seções no PostgreSQL descartável

O workflow foi preparado para testar **10 disciplinas e 10 aulas**, uma por seção I–X, com 1.281 questões, 6.405 alternativas, zero tentativas, recusa de conteúdo divergente e reimportação idempotente. Este passo não cria curso na homologação real e não publica nada. Registrar resultado somente depois da execução do CI.


### Resultado PASS — dez seções no banco descartável

O workflow [42426135420](https://github.com/luandev93/aprova/actions/runs/42426135420) concluiu com **SUCCESS** no commit `08c3859a08b0d71325f22abf01c03632b11ca456`. O CI particionou 57 lotes em 10 seções validadas e criou **10 disciplinas + 10 aulas** em PostgreSQL de teste, com 1.281 questões, 6.405 alternativas, nenhuma questão aprovada/publicada, nenhuma tentativa de aluno e 1.281 reimportações idempotentes; alteração divergente foi recusada. Nenhum dado foi enviado à homologação real, Cloud Storage ou produção. [Relatório](harrison-final/HARRISON_TEN_SECTION_CI_2026_11_07.md).


### Pinagem SHA-256 dos 119 PNGs do ZIP corrigido

O importador em `apps/api/cmd/harrison-media-upload` agora valida o SHA-256 da coleção inteira de 119 arquivos contra a assinatura confiável `484731eb08037bd9d7f4a74494703c148386cf85fe71e5faefbdb5e5bc5361f1`, calculada a partir do pacote corrigido recebido. A comparação inclui os IDs ordenados e hashes de cada PNG. Impede substituir imagens e manifestos conjuntamente sem validação explícita. O usuário não perde progresso; arquivo visual nenhum foi publicado. A integridade do ZIP não implica direitos autorais liberados.


### Correção factual de SHA-256 do pacote validado (07/11/2026)

Conferência independente dos PNGs do ZIP `harrison20_figuras_corrigidas_119.zip`, com 119 arquivos, 118 chaves de questão e ausência de divergências entre os 119 hashes do manifesto e os bytes, identificou que a antiga raiz `f7d24626205c33a2ace13f8e498b4e977edc149fb4e80a682f8032dfc13240cf` estava **incorreta**. A raiz canônica válida é **`484731eb08037bd9d7f4a74494703c148386cf85fe71e5faefbdb5e5bc5361f1`** (linhas `ID:SHA256\\n` em ordenação lexical). SHA-256 do próprio ZIP: `de75fd2ccac3b1f552a54824d9fae34f66f3fd4602fe6e2b196677e6ca875350`. O importador foi atualizado: manter a assinatura antiga teria impedido qualquer upload de pacote correto. Não houve upload ou deploy.
