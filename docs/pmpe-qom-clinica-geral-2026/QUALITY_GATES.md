# Quality gates

Estados: PENDING, PASS, FAIL, BLOCKED, NOT_RUN. PASS exige evidence_path, timestamp, escopo e revisor/executor identificável; null não é zero verificado.

## Inéditas

G1 schema; G2 edital; G3 tópico; G4 cinco opções; G5 única correta; G6 plausibilidade; G7 sem ambiguidade; G8 fonte; G9 currency; G10 dificuldade; G11 explicação; G12 originalidade; G13 anti-reuso; G14 médica; G15 editorial; G16 anti-padrão; G17 gabarito consistente. Qualquer falha impede VALIDATED.

## Anteriores

P1 prova; P2 banca; P3 ano; P4 cargo; P5 item; P6 gabarito oficial; P7 definitivo; P8 anulação; P9 match; P10 clínica; P11 duplicata; P12 direitos; P13 tema. Somente após isso VERIFIED e, com permissão comprovada, publicável.

## Banco e release

≥2.200 líquido, com metas por matéria LP500/HP100/GS500/SP100/CE1000 e divisão anteriores/inéditas definida e cumprida (pendente após revisão explícita do usuário no checkpoint060); matriz 100% e Português resolvido; retificações reconciliadas; currículo 140h testável; zero duplicata exata/crítica; zero erro médico/legal conhecido; zero fonte inválida; anti-padrão, médica, editorial, normativa e red team PASS; CRITICAL/HIGH=0 após auditoria efetiva; MEDIUM resolvido ou formalmente justificado. Schema/build/tests PASS no commit do candidate. Hash candidate/release. Dry-run real. Backup e restauração verificados. Import unpublished. Recontagem/relacionamentos e smoke de persistência/progresso/simulados. Ordem expressa antes de publicar.

## Gate documental por commit

Executar `python3 scripts/pmpe_checkpoint.py --check`. CI impede alteração no escopo PMPE sem STATUS/HANDOFF no mesmo commit. Esse gate checa completude documental/estado, **não valida medicina, direitos ou banco**. Relatórios que ainda não executaram a auditoria permanecem NOT_RUN.

Corpus estruturado: `scripts/pmpe_corpus.py` rejeita IDs/posições duplicadas, divergência de chave histórica, anulações aprovadas, temas/tipos inválidos e contagens não derivadas do ledger. VERIFIED requer 13 PASS e proveniência de revisão; publicável requer direitos. `scripts/pmpe_corpus_test.py` protege contra regressão. PASS automatizado significa consistência de registros, não autenticidade da evidência ou certificação médica/jurídica.

## Integridade da proveniência

Cada referência aponta para os IDs/URLs e descrição registrados em `past-exams.json`. Divergência de caderno, gabarito ou flag primária bloqueia o checkpoint, mesmo antes de VERIFIED. Tema deve pertencer à disciplina candidata; codificação de caso clínico é reservada a CE. Esses controles detectam inconsistências estruturais; não comprovam autenticidade, atualização ou licença.

Transcrições de HTML em `transcribed_post_resource_*` não preenchem `final_answer` nem a versão FINAL. X textual põe a referência em quarentena; ausência de X não resolve anulação. Obter PDF/primária/pareceres antes do pareamento documental.

## Contagens derivadas — lote 012

O validador compara status.json com contagens calculadas por disciplina candidata, banca e proveniência do gabarito: pareamentos históricos, primária, espelho documental e transcrição textual separada. Não são frequências de incidência no edital nem quantidades aprovadas. Datas previstas ficam em campos scheduled_*; não preencher exam_date só a partir de um calendário.

## Evidência não pode ser marcador pendente — lote 015

O controle automatizado exige texto não vazio em gate_evidence P1–P13 quando VERIFIED, e em permission_evidence quando publicável. Rejeita PENDING, NOT_RUN, TODO, TBD, UNKNOWN, booleanos e espaços. Vinte e sete testes incluem fixtures temporárias com evidência aceita e tentativas de promoção sem evidência. Isto valida estrutura e marcadores, não a veracidade ou suficiência médica/jurídica do texto. Registros reais continuam zero verificados/publicáveis.

## Consistência do mapa de coleta — lote 016

O checkpoint deriva topic-coverage.json e TOPIC_COVERAGE.md das duas entradas versionadas e rejeita diferenças. Anuladas não contam como candidatas; sem tópico e fora do escopo não cobrem tópicos. Unknown de anulação continua candidato pendente, não aprovação. Trinta testes cobrem esses limites e relatório desatualizado. Mapa não certifica cobertura pedagógica, medicina, direitos ou marco 1.

## Identificação e atualização clínica — lote 020

VERIFIED exige verification_reviewer como texto sem os marcadores pendentes do controle de evidência, e verified_at como data válida YYYY-MM-DD (sem timestamp ou formato compacto). Campo booleano, espaços e data inexistente bloqueiam a promoção. CE exige clinical_currency CURRENT; NOT_APPLICABLE é reservado às disciplinas não clínicas. Trinta e quatro testes incluem os caminhos negativos e a aceitação de uma fixture não clínica. A estrutura não autentica identidade, data efetiva da revisão ou atualização médica; P10 e evidências continuam necessários.

## Progresso derivado — lote 021

O checkpoint deriva progress.json/progress.svg de status.json, edital-topics.json e past-question-references.json e bloqueia divergências. Meta de aprovação 2.200; divisão entre anteriores e inéditas pendente após revisão060; pesquisa por tópico tem denominador próprio. A imagem não comprova conclusão de aulas, suficiência temática ou autorização de publicação. Após cada alteração das entradas, regerar com `python3 scripts/pmpe_progress.py --write`. Suíte atual: 37 testes.

## Separação do preliminar — lote 022

answer_key_version PRELIMINARY exige final_answer/official_answer null, independentemente de answer_pairing_status. Valores lidos ficam em preliminary_answer; não comprovam anulação resolvida ou definitivo. 38 testes incluem tentativa de transferir preliminar a campos finais em estado não histórico.

## CE-20 é legislação — lote 023

CE-20 reúne ECA/Estatuto da Juventude/Maria da Penha na matriz. VERIFIED exige normative_currency CURRENT; permite clinical_currency NOT_APPLICABLE nesse tópico legal. Demais tópicos CE exigem clínica CURRENT. Exceção explícita pelo tópico, sem dispensa dos 13 gates, evidências, direitos ou revisão independente. Suíte: 40 testes, incluindo aprovação normativa sintética e rejeição quando pendente. Nenhum registro real foi promovido.

## Resposta final exige versão e pareamento — lote 026

O validador rejeita final_answer preenchida sem answer_key_version FINAL, sem answer_pairing_status HISTORICAL_FINAL_KEY_PAIRED ou sem final_key_paired true no registro da prova. Três regressões cobrem versão UNKNOWN, marcação FINAL sem pareamento registrado e linha não pareada mesmo com key final registrado. São fixtures temporárias; nenhum registro real foi aprovado. Suíte com 43 testes.

SRC-045: catálogo PCI Médico Auditor SES-SC, ano 2025 no catálogo em contraste com SRC-044 2026. Lista nomes de caderno e key, mas exige verificação de segurança; PDFs não lidos. Não confirmar identidade, data, respostas ou primária pelo nome de arquivo. Coleta permanece 222 referências, 53/62 tópicos e nove lacunas; zero aprovadas.

## Atualização normativa em todo item verificado — lote 033

VERIFIED exige normative_currency CURRENT ou NOT_APPLICABLE; PENDING, UNKNOWN, NOT_RUN, null e booleanos não comprovam revisão concluída. CURRENT obrigatório em CE-20; GS-01/03/04/05/08/12/15/16/17/19; SP-02/03/04/05/07/08/09/10/11/12/13. Lista explícita vinculada à matriz atual, mantida em NORMATIVE_TOPICS; mudanças no edital exigem reconciliação dessa lista. Tópicos de teoria/história podem usar NOT_APPLICABLE após revisão e evidências dos gates, sem dispensa automática por disciplina.

Fixtures temporárias reproduzem o bypass antigo e testam política de atenção domiciliar, licitação, aceitação de revisão normativa completa e teoria de projetos sem atualização legal aplicável. 48 testes; nenhum registro real aprovado. Essa proteção estrutura a revisão, não executa a análise normativa nem autentica o revisor.

## Autoria condicionada ao marco 1 — lote 036

O checkpoint antes só verificava a relação entre contagens de inéditas; agora recusa qualquer contagem positiva sem milestone_1_review aprovado, revisor, data válida e oito gates PASS com evidência: auditoria do repositório, matriz, retificações, Português, âncoras, blueprint, currículo e capacidade. Estados concretos são confrontados: matriz FROZEN, Português CONFIRMED, retificações RECONCILED, capacidade DEMONSTRATED e ao menos uma âncora verificada. PASS_DOCUMENTARY não libera autoria.

Quatro regressões verificam ausência de revisão, aprovação alegada com requisitos bloqueados, cada gate/evidência/revisor/data e caminho positivo sintético. São 52 testes. O controle exige registro consistente, mas não autentica o parecer, autoria do revisor nem suficiência pedagógica. Estado real BLOCKED/PENDING, zero inéditas e zero aprovações.

## Revisão antecipada —061

Controle do usuário: relatório de produção a cada100 e revisão acumulada a cada20% do banco (440/880/1320/1760/2200). O checkpoint rejeita marco sem relatório por questão, critérios/retencões e hash de conteúdo. Uma inspeção com retenções registradas permite continuar a elaboração mantendo os itens bloqueados; não concede aprovação clínica, normativa, jurídica ou de publicação. [Rotina](INCREMENTAL_WORKFLOW.md).
