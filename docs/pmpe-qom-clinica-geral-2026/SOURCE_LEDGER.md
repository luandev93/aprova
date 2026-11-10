# Registro de fontes

Campos por fonte: source_id, topic_id, title, institution, document_type, version, publication_date, effective_date, url, checked_at, status, notes. Datas desconhecidas ficam null; URL inferida não recebe status verificado.

| ID | Tópico | Título / instituição | Tipo / versão | Publicação / vigência | URL ou localização | Conferência | Estado / notas |
|---|---|---|---|---|---|---|---|
| SRC-001 | Todos | DOE PE · Edital 001/2026 · SAD/SDS 299 | Edital, cópia usuário | 2026-09-29 / corte 2026-09-29 | edital_de_abertura_001_2026_1705642(1).pdf | 2026-10-04 | USER_PROVIDED_MIRROR; hash/cópia conferidos no lote 018; texto primário confrontado no 006; bytes/assinatura primários e retificações pendentes |
| SRC-002 | Pesquisa | PMGO 003/2022 retificado · SEAD Goiás / AOCP | Edital | 2022 / null | https://goias.gov.br/administracao/wp-content/uploads/sites/27/2022/04/171122-EdPM003Retificado-ade.pdf | 2026-10-04 | PRIMARY_ACCESSED; comprova banca/cargo, não questões/gabarito 2022 |
| SRC-003 | Pesquisa | PMGO QOSPM Clínica Geral · Goiás | Gabarito definitivo A | null / null | https://goias.gov.br/administracao/wp-content/uploads/sites/27/2014/02/g2-definitivo_prova-a_oficial-clin-geral_medicina-a48.pdf | 2026-10-04 | PRIMARY_ACCESSED; não associar ao certame 2022, caminho 2014 não prova ano da aplicação |
| SRC-004 | Edital | AOCP · concursos em andamento | Página web | null / null | https://www.institutoaocp.org.br/concursos/status/em-andamento | 2026-10-04 | ACCESSED_INCOMPLETE_DYNAMIC; não comprova ausência de retificações |

Fontes clínicas e normativas ainda não cadastradas para autoria. Não há questão com referência validada nesta frente.

## Lote 002 — pareamento documental PMGO 2022

| ID | Tópico | Título / instituição | Tipo / versão | Publicação / vigência | URL | Conferência | Estado / notas |
|---|---|---|---|---|---|---|---|
| SRC-005 | Pesquisa | PMGO 003/2022 · SEAD Goiás | Página oficial do certame | null / null | https://goias.gov.br/administracao/edital-003-2022-concurso-pm-go-cadete-e-2o-tenente/ | 2026-10-04 | PRIMARY_ACCESSED; links oficiais de gabarito/pareceres |
| SRC-006 | Pesquisa | PMGO 003/2022 · SEAD Goiás | Gabarito pós-recursos definitivo, 25 páginas | 2022-08-19 / null | https://goias.gov.br/administracao/wp-content/uploads/sites/27/2022/04/190822-GabDefTenente-961.pdf | 2026-10-04 | PRIMARY_ACCESSED; Clínica Geral tipo 1 na página 5 |
| SRC-007 | Pesquisa | PMGO 003/2022 · SEAD Goiás | Pareceres de recursos, 11 páginas | 2022-08-09 / null | https://goias.gov.br/administracao/wp-content/uploads/sites/27/2022/04/090822-AtaRecGabPrelTenente-4ff.pdf | 2026-10-04 | PRIMARY_ACCESSED; Clínica Geral na página 3 |
| SRC-008 | Pesquisa | PMGO 003/2022 · espelho Qconcursos | Caderno tipos 01–04, 69 páginas | null / null | https://arquivos.qconcursos.com/prova/arquivo_prova/88968/instituto-aocp-2022-pm-go-2-tenente-medico-clinica-geral-prova.pdf | 2026-10-04 | MIRROR_ACCESSED; capa/numeração compatíveis; fonte primária ainda necessária |

Datas de publicação SRC-006/007 vêm da página oficial, não do timestamp de indexação. SRC-003 continua key histórico separado: não foi usado para parear 2022.

## Lote 003 — documentos históricos adicionais

| ID | Documento | URL | Conferência / alcance |
|---|---|---|---|
| SRC-009 | Anexo II PMGO retificado, ligado pela página oficial 003/2022 | https://goias.gov.br/administracao/wp-content/uploads/sites/27/2022/04/120522-AnexoIIRetificado-88e.pdf | 2026-10-04; PRIMARY_ACCESSED; Clínica Geral p.3; rodapé registra 01/2022, divergência preservada |
| SRC-010 | Comunicado de recursos PMGO 003/2022 | https://goias.gov.br/administracao/wp-content/uploads/sites/27/2022/04/250722-Comunicado-be4.pdf | 2026-10-04; PRIMARY_ACCESSED; informa aplicação em 24/07/2022 |

Não confundir documentos PMGO com retificações PMPE. Página CEPE encaminhou para login de publicação; a edição alvo não foi obtida. O link secundário anunciado como PDF no Yatta aponta para página genérica CEPE, sem documento individual. Conteúdo comercial secundário não resolve Português.

## Lote 005 — EBSERH/CH-UFPA 2016

| ID | Documento | URL | Estado |
|---|---|---|---|
| SRC-011 | Catálogo secundário CH-UFPA Clínica Médica | https://www.estudegratis.com.br/provas/instituto-aocp-2016-ebserh-medico-clinica-medica-ch-ufpa | 2026-10-04; SECONDARY; data anunciada não confirmada por primária |
| SRC-012 | Caderno M02780, 11 páginas | https://www.estudegratis.com.br/images/provas/38954-instituto-aocp-2016-ebserh-medico-clinica-medica-ch-ufpa-prova.pdf | MIRROR_ACCESSED; 50 itens, conteúdo médico/SUS examinado visualmente |
| SRC-013 | Gabarito Área Médica, 15 páginas | https://www.estudegratis.com.br/images/provas/38954-instituto-aocp-2016-ebserh-medico-clinica-medica-ch-ufpa-gabarito.pdf | MIRROR_ACCESSED; explicitamente PRELIMINAR; Clínica Médica p.5 |
| SRC-014 | Edital 02 Área Médica, 15 páginas | https://www.estudegratis.com.br/images/provas/edital-ebserh-2016-area-medica-ch-ufpa.pdf | MIRROR_ACCESSED; ainda não auditado integralmente |

Link primário legado `https://www.institutoaocp.org.br/concurso.jsp?id=102` retornou 404 na extração. Isso não demonstra inexistência de arquivo em outra rota nem autoriza tratar espelho como primária.

## Lote 006 — primária PMPE acessada

SRC-015 · CEPE / DOE PE · Portaria conjunta SAD/SDS 299, edital 001/2026 · edição extra de 29/09/2026 · conferida em 04/10/2026 · PRIMARY_TEXT_ACCESSED.

[Catálogo oficial](https://diariooficial.cepe.com.br/diariooficialweb/#/visualizar-diario?dataPublicacao=29-09-2026&diario=MQ%3D%3D): selecionar EXTRA → Administração → Portaria 299. Visualizador da matéria: 29 páginas; identificação/cargo 402 na página 1, programa comum QOM/QOD e Clínica Geral na página 26. Comparação textual confirma as 62 unidades da matriz, início em História e salto Gestão 10→12. Português permanece sem programa confirmado.

A consulta pública é distinta do login para enviar publicação; corrige a limitação descrita no lote 003. Download não recebido, bytes/hash não confrontados e assinatura digital não validada. Não armazenar URL blob temporária como fonte. A fonte comprova o texto consultado, não ausência de retificações nem direito de republicação de provas.

## Lote 007 — definitivo UFPA em espelho

SRC-016 · Gabarito Definitivo, EBSERH CH-UFPA 01/2016, edital 02 Área Médica · [PDF](https://arquivos.qconcursos.com/prova/arquivo_gabarito/50872/instituto-aocp-2016-ebserh-medico-urologia-ch-ufpa-gabarito.pdf) · 15 páginas, Clínica Médica página 5 · conferido visualmente em 04/10/2026 · FINAL_MIRROR_ACCESSED_PRIMARY_PENDING. O nome do arquivo cita Urologia, mas o documento cobre a área médica e contém Clínica Médica. Data de publicação/vigência desconhecida. Não substitui o preliminar SRC-013; não confirma primária, pareceres completos ou direitos.

## Lote 008 — SES-PE Sanitarista 2018

| ID | Documento | URL | Estado / alcance em 04/10/2026 |
|---|---|---|---|
| SRC-017 | Caderno Sanitarista Diarista prova 01, 13 páginas | https://www.eticaconcursos.com.br/provas/arquivos/prova/instituto-aocp-2018-ses-pe-analista-em-saude-sanitarista-prova.pdf | MIRROR_ACCESSED; capa e itens 16–40 lidos; 11–15 não examinados individualmente |
| SRC-018 | Catálogo secundário Sanitarista | https://www.eticaconcursos.com.br/provas/instituto-aocp-2018-ses-pe-analista-em-saude-sanitarista | SECONDARY; anuncia data 21/10/2018, primária pendente |
| SRC-019 | Link de gabarito exposto no catálogo | https://www.eticaconcursos.com.br/provas/arquivos/gabarito/instituto-aocp-2018-ses-pe-analista-em-saude-sanitarista-gabarito.pdf | LINK_IDENTIFIED_CONTENT_NOT_ACCESSED; resposta 429; versão/respostas/anulações desconhecidas |

Catalogadas 40 referências por caderno/tipo/posição; não equivalem a 40 questões integralmente examinadas. Capa: 10 Português, 10 SUS, 20 específicos. A classificação de 16–40 é candidata; questão 17 depende de plano estadual histórico fora do PMPE. Cabeçalhos não substituem aderência individual. Nenhum enunciado/alternativa republicado.

## Lote 009 — História PE, outra banca

| ID | Documento | URL | Estado / alcance em 04/10/2026 |
|---|---|---|---|
| SRC-020 | IAUPE Praças PMPE 2018, caderno 01, 24 páginas | https://www.upenet.com.br/concluido/2018/18_pm/Provas_Gab/PROVA%20%20CADERNO%2001.pdf | PRIMARY_ACCESSED; somente Q33 e Q36–45 catalogadas/lidas, páginas 12–17 |
| SRC-021 | IAUPE gabaritos definitivos Praças PMPE 2018, 4 páginas | https://www.upenet.com.br/concluido/2018/18_pm/Provas_Gab/110918_GABARITOS%20DEFINITIVOS.pdf | PRIMARY_ACCESSED; caderno 01 p.1, Q36 NULA |
| SRC-022 | Página oficial do certame Praças 2018 | https://www.upenet.com.br/concluido/2018/18_pm/PM_18.html | PRIMARY_ACCESSED; banca IAUPE e Portaria SAD/SDS 083 de 07/06/2018; data de aplicação ainda não pareada |

IAUPE é outra banca, não AOCP. Estes itens preenchem pesquisa de lacuna de HP, excluídos da calibração/predição de estilo AOCP. Q33 trata cultura apesar do bloco Geografia. Q36 arqueologia pré-colonial anulada; Q42/44 têm aderência ampla/contextual a revisar. Não catalogar 60 posições nem multiplicar tipos sem necessidade. Fonte oficial não equivale a permissão comercial.

## Lote 011 — espelhos textuais SES-PE

| ID | URL | Estado |
|---|---|---|
| SRC-023 | https://www.passeidireto.com/arquivo/117624305/prova-secretaria-de-estado-da-saude-pernambuco-instituto-aocp-2018-para-sanitari | HTML público: caderno e tabela intitulada pós-recursos. Quarenta símbolos transcritos em campos próprios; Q9/Q35 X. PDF/primária/pareceres pendentes. Não é pareamento definitivo aprovado. |
| SRC-024 | https://www.passeidireto.com/arquivo/154598548/instituto-aocp-2018-ses-pe-analista-em-saude-sanitarista-prova | Segundo espelho textual do caderno; Q11–15 comparadas. Mesma origem provável, sem independência documental comprovada. |

SRC-019 permanece link não lido; candidato PDF Qconcursos 65876 respondeu DisabledError. Não contornar limites ou interpretar falha como prova de autenticidade.

## Lote 012 — cronologia e descoberta

| ID | URL | Estado |
|---|---|---|
| SRC-025 | https://www.upenet.com.br/concluido/2018/18_pm/Arquivos/Anexo%20II.pdf | Calendário primário, 4 páginas incluindo Anexo III. Prova agendada 26/08/2018 (p.1), definitivo agendado 11/09/2018 (p.2). Não comprova execução/publicação efetiva; exam_date permanece null. |
| SRC-026 | https://institutoaocp.org.br/concursos/588 | Link observado em notícia sobre PMPE 2024; extração retorna somente estrutura comum do site. Caderno, cargo e gabarito não confirmados nesta página; lead, sem novas questões. |

SRC-026 não é o concurso PMPE QOM 001/2026. Não inferir conteúdo por ID nem misturar retificações dos certames.

## Lote 014 — História AOCP PMPE 2024

| ID | URL | Estado |
|---|---|---|
| SRC-027 | https://pt.scribd.com/document/990594925/prova-PMPE-2024-co-pia | Espelho textual M2397001N, tipo 02, capa 60 objetivas + redação. Só Q11–20 catalogadas; páginas impressas 5–7. PDF/primária/anulações pendentes. |
| SRC-028 | https://concursos.estrategia.com/portal/pm-pe-2024-prova-de-historia-comentada-gabarito-preliminar/ | Comentário secundário de 29/01/2024 corroborando dez temas; numeração editorial não é número oficial da questão. Respostas do comentário não transpostas. |

SRC-026 é apenas lead da página do concurso, sem key: os dez registros mantêm answer_source_status=CONTEST_LANDING_PAGE_ONLY_NO_KEY_DOCUMENT, versão UNKNOWN e respostas null. Tipos 01/03/04 não contados. Nenhuma calibração ou autenticidade certificada.

## Lote 015 — localização da página AOCP alvo

| ID | URL | Estado |
|---|---|---|
| SRC-029 | https://www.institutoaocp.org.br/concursos/714 | DISCOVERY_ONLY_DYNAMIC_CONTENT_UNAVAILABLE. Endereço no domínio oficial localizado por resultado indexado associado ao PMPE 001/2026, QOPM/QOM/QOD. Leitura direta em 04/10/2026 expõe só estrutura comum, sem título completo, PDF ou lista de publicações do certame. |

A associação indexada é pista de descoberta; não autentica o conteúdo integral nem demonstra ausência de retificações. Não substituir SRC-015, congelar a matriz ou resolver Português com esta pista.

## Lote 017 — SES-SC Sanitarista 2026

| ID | URL | Estado |
|---|---|---|
| SRC-030 | https://arquivos.qconcursos.com/prova/arquivo_prova/147963/instituto-aocp-2026-ses-sc-sanitarista-prova.pdf | Espelho PDF T0594028N, Sanitarista tipo 01, edital 001/2025; 19 páginas, 60 questões. Texto extraído de posições selecionadas, confirmação primária/visual independente pendente. Só 12 referências catalogadas. |
| SRC-031 | https://www.qconcursos.com/questoes-de-concursos/provas/instituto-aocp-2026-ses-sc-sanitarista | Catálogo secundário: 2026, 60 questões, data 10/01/2026; diverge de SRC-032. Classificações/frequências do site não transferidas ao blueprint. |
| SRC-032 | https://www.acheconcursos.com.br/noticias/gabarito-concurso-resultado-provas-ses-sc-2026-86935 | Notícia secundária datada 13/01/2026 informa aplicação 11/01/2026 e link AOCP 671. Calendário não comprova publicação efetiva do definitivo. Link de consulta redirecionou para início AOCP, sem caderno/key. |
| SRC-033 | https://saude.sc.gov.br/index.php/pt/servicos/concursos-e-selecoes | Portal primário SES-SC: seção concurso SES 2025, link MAIS INFORMAÇÕES aponta para SRC-034; vínculo primário do certame confirmado, caderno/key não. |
| SRC-034 | https://www.institutoaocp.org.br/concursos/671 | Página do concurso vinculada pelo portal SES-SC; extração só navegação. CONTEST_LANDING_PAGE_ONLY_NO_KEY_DOCUMENT. Não é fonte de resposta lida. |

Doze respostas null, anulações desconhecidas e todos os gates PENDING. Não transformar data de cronograma em exam_date, não multiplicar tipos/cargos, não tratar espelho como primária ou prova calibrada.

## Lote 018 — identidade de SRC-001

A mesma cópia enviada foi reconferida, sem novo ID. Hash 402c3f9349a42a262e6a04b27620b2ef3865197a40d4985203a4273a4050f6a1, 565.203 bytes, 15 páginas. Tabela p.5 e anexo QOM p.14 visualmente conferidos; 62/62 textos da matriz encontrados sob normalização. [Auditoria e limites](EDITAL_COPY_AUDIT.md); assinatura e bytes primários não validados. Não confundir marca/declaração impressa de certificação com validação criptográfica.

## Lote 022 — ENARE 2023/2024, bloco comum Odontologia

| ID | URL | Estado |
|---|---|---|
| SRC-035 | https://arquivos.qconcursos.com/prova/arquivo_prova/146534/instituto-aocp-2023-ebserh-residencia-multiprofisisonal-e-em-area-profissional-da-saude-odontologia-prova.pdf | Espelho PDF T1048011N, 18 páginas, tipo 01, edital 04/2023; 12 posições selecionadas do bloco comum. Primária/visual independente pendentes. |
| SRC-036 | https://arquivos.qconcursos.com/prova/arquivo_gabarito/146533/instituto-aocp-2023-ebserh-residencia-multiprofisisonal-e-em-area-profissional-da-saude-nutricao-gabarito.pdf | PDF espelhado de 30 páginas, explicitamente PRELIMINAR. Odontologia Prova 1 na p.21; o nome do arquivo Nutrição não define a seção. Respostas só em preliminary_answer. |
| SRC-037 | https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-norte/hdt-ufnt/comunicacao/noticias/ebserh-abre-as-inscricoes-para-residencias-medica-e-multiprofisional-com-67-vagas-em-tocantins | Notícia primária publicada 22/08/2023, página atualizada 27/07/2026. Identifica AOCP/quarta edição e anuncia aplicação em 29/10; previsão registrada em scheduled_exam_date, ocorrência efetiva não confirmada. |

Tipos e bloco comum de outras profissões não multiplicados. Definitivo, pareceres, direitos e atualização normativa pendentes. Todos os gates permanecem PENDING.

## Lote 023 — PMDF Administrativo e lead oficial ENARE

| ID | URL | Estado |
|---|---|---|
| SRC-038 | https://arquivos.qconcursos.com/prova/arquivo_prova/95968/instituto-aocp-2023-pm-df-2-tenente-administrativo-prova.pdf | Espelho PDF T2275001N, tipo 02, 26 páginas, edital 66/2022-DGP/PMDF. Doze posições selecionadas de oitenta. Texto/rótulos lidos; primária e visual independente pendentes. |
| SRC-039 | https://www.qconcursos.com/questoes-militares/provas/instituto-aocp-2023-pm-df-2-tenente-administrativo | Catálogo secundário informa 16/04/2023, 80 questões, AOCP. Data efetiva primária não confirmada; exam_date null. Frequências/categorias não usadas como blueprint. |
| SRC-040 | https://portal.pm.df.gov.br/concursos/ | Endereço oficial PMDF; resultado indexado identifica seleção interna 66/2022. Leitura direta expõe estrutura geral, sem caderno/key. OFFICIAL_PORTAL_LEAD_NO_KEY_DOCUMENT; não é fonte de resposta. |
| SRC-041 | https://www.gov.br/hubrasil/pt-br/ensino-e-pesquisa/exame-nacional-de-residencia-enare/edicoes-anteriores/2023-2024/provas | Lead de arquivo oficial ENARE 2023/2024. Busca indexada lista PDFs médicos; leitura direta só navegação, sem links de anexos extraídos. URL legada gov.br/ebserh redireciona para esta. Nenhum PDF/key primário lido ou autenticado por essa página. |

PMDF 66/2022 é seleção interna administrativa; não confundir com saúde/QOPMS nem com o QOM alvo. Doze respostas null; anulações desconhecidas; direitos pendentes. SRC-041 não gera referência nem prova de capacidade.

## Lote 024 — acesso direto ENARE

| ID | URL | Estado |
|---|---|---|
| SRC-042 | https://site-medway.s3.sa-east-1.amazonaws.com/wp-content/uploads/sites/5/2023/10/30124003/Prova-Enare-R1.pdf | Espelho Medway, T4361001N, tipo 04, 27 páginas, cem objetivas declaradas. Capa identifica edital médico 03/2023, quarta edição 2023/2024; cabeçalhos AOCP. Apenas treze posições médicas selecionadas; texto e páginas impressas lidos, visual independente pendente. Sem gabarito lido ou licença. |

SRC-041 permanece lead oficial sem documento de resposta. Data efetiva null; ano da edição não prova aplicação.

## Lote 025 — leitura ampliada e versões não confirmadas

| ID | URL | Estado |
|---|---|---|
| SRC-043 | https://site-medway.s3.sa-east-1.amazonaws.com/wp-content/uploads/sites/5/2023/12/22111553/ENARE-2024-Objetiva-R1.pdf | Reprodução didática Medway, 54 páginas; não documento oficial definitivo. Respostas na página PDF 46, sem versão oficial confirmada. Q5 sem letra no texto; marcadores ANULADA destacados sem vínculo visual confirmado. Nenhuma resposta promovida. |
| SRC-044 | https://www.qconcursos.com/questoes-de-concursos/provas/instituto-aocp-2026-ses-sc-medico-auditor | Catálogo SES-SC Médico Auditor, sessenta questões declaradas, data secundária 10/01/2026. Links de questões e categorias são leads; nenhum caderno/tipo/posição confirmado. Não gera referências. |

SRC-042 ampliada em doze posições. Sua última página tem GABARITO sem identificação preliminar/definitiva; permanece UNKNOWN. SRC-043 diverge em Q23 e tem entradas sem letra: não certificar anulações pelo alinhamento da extração.

## Lote 026 — acesso documental pendente

| ID | URL | Estado |
|---|---|---|
| SRC-045 | https://www.pciconcursos.com.br/provas/download/medico-auditor-ses-sc-instituto-aocp-2025 | Catálogo secundário: ano 2025; nomes medico-auditor.pdf e gabarito-definitivo.pdf. Verificação de segurança/JavaScript impede acesso aos arquivos nesta extração. Nenhum PDF, tipo, posição ou resposta lido; divergência de ano com SRC-044 não resolvida. Não gera referência. |

## Lote 027 — Administração Hospitalar UFPA

| ID | URL | Estado |
|---|---|---|
| SRC-046 | https://www.estudegratis.com.br/images/provas/39000-instituto-aocp-2016-ebserh-analista-administrativo-administracao-hospitalar-ch-ufpa-prova.pdf | MIRROR_PDF_TEXT_READ; capa e 16 posições específicas lidas em 04/10/2026; 13 páginas; edital administrativo 04; tipo/data efetiva não identificados. Primária e licença pendentes. |
| SRC-047 | https://www.qconcursos.com/questoes-de-concursos/provas/instituto-aocp-2016-ebserh-analista-administrativo-administracao-hospitalar-ch-ufpa | SECONDARY_CATALOG_NO_KEY_DOCUMENT; cargo/edição corroborados em 04/10/2026; sem documento de resposta recuperado. |

## Lote 028 — definitivo administrativo UFPA e IFPB

| ID | URL | Estado em 04/10/2026 |
|---|---|---|
| SRC-048 | https://www.estudegratis.com.br/images/provas/39000-instituto-aocp-2016-ebserh-analista-administrativo-administracao-hospitalar-ch-ufpa-gabarito.pdf | FINAL_MIRROR_ACCESSED_PRIMARY_PENDING; seis páginas; título definitivo, concurso 01/2016, edital 04 área administrativa tarde; seção Hospitalar p.2 visualmente conferida. Dezesseis posições pareadas, sem X na seção. |
| SRC-049 | https://www.estudegratis.com.br/provas/instituto-aocp-2016-ebserh-analista-administrativo-administracao-hospitalar-ch-ufpa | SECONDARY_CATALOG; link observado para http://www.institutoaocp.org.br/concurso.jsp?id=104 retornou 404; data secundária não promovida. |
| SRC-050 | https://arquivos.qconcursos.com/prova/arquivo_prova/149430/instituto-aocp-2025-if-pb-enfermeiro-prova.pdf | MIRROR_PDF_TEXT_READ; 20 páginas; T1559017N, Enfermeiro tipo 01, edital 2/2025, tarde; seis posições selecionadas. |
| SRC-051 | https://arquivos.qconcursos.com/prova/arquivo_gabarito/149430/instituto-aocp-2025-if-pb-enfermeiro-gabarito.pdf | MIRROR_KEY_VERSION_AND_IDENTITY_UNCONFIRMED; duas páginas impressas da página AOCP, timestamp 16/02/2026; sem identificação inequívoca de versão/cargo/tipo. Nenhuma resposta promovida. |

## Lote 029 — Infectologia SES-SC

| ID | URL | Estado em 04/10/2026 |
|---|---|---|
| SRC-052 | https://arquivos.qconcursos.com/prova/arquivo_prova/147937/instituto-aocp-2026-ses-sc-medico-infectologia-prova.pdf | MIRROR_PDF_TEXT_READ; 17 páginas, T0558058N, Médico Infectologia tipo 01, edital 001/2025, tarde; nove posições específicas lidas. Caderno primário e direitos pendentes. |
| SRC-053 | https://www.qconcursos.com/questoes-de-concursos/provas/instituto-aocp-2026-ses-sc-medico-infectologia | SECONDARY_CATALOG; identifica cargo, ano 2026 e data 10/01/2026; data efetiva não confirmada por primária. Sem key recuperado. |

SRC-034 segue lead oficial do certame, não documento de resposta deste cargo/tipo.

## Lote 030 — Saúde Coletiva ENARE

| ID | URL | Estado em 05/10/2026 |
|---|---|---|
| SRC-054 | https://arquivos.qconcursos.com/prova/arquivo_prova/146536/instituto-aocp-2023-ebserh-residencia-multiprofisisonal-e-em-area-profissional-da-saude-saude-coletiva-prova.pdf | MIRROR_PDF_TEXT_READ; 17 páginas, T1050013N, Saúde Coletiva tipo 01, edital 04/2023, tarde; oito posições específicas lidas. Data efetiva não identificada. Primária/key/direitos pendentes. |

SRC-041 continua lead oficial sem gabarito desta área/tipo recuperado.

## Lote 031 — Médico Auditor SES-SC

| ID | URL | Estado em 06/10/2026 |
|---|---|---|
| SRC-055 | https://arquivos.qconcursos.com/prova/arquivo_prova/147899/instituto-aocp-2026-ses-sc-medico-auditor-prova.pdf | MIRROR_PDF_TEXT_READ; 19 páginas, T0535081N, Médico Auditor tipo 01, edital 001/2025, tarde; sete posições específicas selecionadas. Data efetiva, primária/key/direitos pendentes. |

SRC-044 permanece catálogo secundário; SRC-034, lead oficial sem definitivo próprio recuperado. SRC-045 não foi usado como PDF de gabarito.

## Lote 032 — UFSCAR e correção de HP

| ID | URL | Estado em 06/10/2026 |
|---|---|---|
| SRC-056 | https://www.estudegratis.com.br/images/provas/33538-instituto-aocp-2015-ebserh-analista-administrativo-administracao-he-ufscar-prova.pdf | MIRROR_PDF_TEXT_READ; 11 páginas, Administração, concurso 01/2015, edital 04, tarde; Q33 p.8 selecionada. Tipo/data/primária pendentes. |
| SRC-057 | https://www.estudegratis.com.br/images/provas/33538-instituto-aocp-2015-ebserh-analista-administrativo-administracao-he-ufscar-gabarito.pdf | FINAL_MIRROR_ACCESSED_PRIMARY_PENDING; quatro páginas, Gabarito Definitivo, edital administrativo 04 retificado; seção Administração p.2 Q33=B; conferência textual, visual independente pendente. |
| SRC-058 | https://www.estudegratis.com.br/provas/instituto-aocp-2015-ebserh-analista-administrativo-administracao-he-ufscar | SECONDARY_CATALOG; informa 10/05/2015, não promovida a data primária; link legado AOCP id=66 retornou 404. |

SRC-027 Q13 p.5 relida: quilombos, não revoltas. Correção HP-05→HP-08 sem nova fonte ou questão; revisão regional pendente.

## Reconciliação PMGO — lote 035

| ID | Documento | URL | Conferência / alcance |
|---|---|---|---|
| SRC-059 | PMGO 003/2022 · pareceres publicados 19/08/2022 · 11 páginas | https://goias.gov.br/administracao/wp-content/uploads/sites/27/2022/04/190822-PareceresTenente-910.pdf | 2026-10-06; PRIMARY_ACCESSED; Clínica Geral p.3; anulações Q24/25/28 tipo 01, concordantes com SRC-007 |
| SRC-060 | PMGO 003/2022 · key pós-recursos de 09/08/2022 · 25 páginas | https://goias.gov.br/administracao/wp-content/uploads/sites/27/2022/04/090822-GabDef-Tenente-d5b.pdf | 2026-10-06; PRIMARY_ACCESSED; Clínica Geral tipo 01 p.5; 50/50 símbolos concordam com SRC-006 |

Datas de publicação vêm de SRC-005. Os documentos não são novos cadernos nem novas questões. [Reconciliação](PMGO_DOCUMENTARY_REVIEW.md). Link 2º Tenente em SRC-005 leva a /concursos/419; navegação direta não identifica cargo, enquanto indexação descreve CBMGO. Conflito preservado, sem promoção de caderno primário.

## Documentos primários AOCP — lote 038 · 17/10/2026

| ID | URL | Estado / alcance |
|---|---|---|
| SRC-061 | https://arquivos-site.institutoaocp.org.br/publicacoes/2900b54e-fae0-462e-8a77-58784523dfa0.pdf | PRIMARY_PDF_TEXT_READ_AND_ANNEX_VISUALLY_CHECKED; abertura 001/2026, Portaria 299; 15 páginas PDF; QOM/Clínica p.PDF14/impressa26; 62 textos comparados; bytes/assinatura pendentes |
| SRC-062 | https://arquivos-site.institutoaocp.org.br/publicacoes/9d200cc4-05df-4d87-9185-0df026e9d3fa.pdf | PRIMARY_RECTIFICATION_TEXT_READ; Portaria 310 de 14/10/2026; 4 páginas; I–X conciliados com pendências ED-005/006; visual p.1–3; publicação DOE não confirmada nesta passagem |

Descoberta secundária: https://pontuaconcursos.com.br/noticias/concurso-pmpe-2026-edital/ ; não usada para sanar ambiguidades. [Auditoria](RETIFICATION_01_REVIEW.md). Não declarar ausência de outros atos nem RECONCILED global.

## Comunicado de isenção — lote 038

| ID | URL | Estado / alcance |
|---|---|---|
| SRC-063 | https://arquivos-site.institutoaocp.org.br/publicacoes/58f9a794-16e3-43d0-b742-0d55a402880e.pdf | PRIMARY_COMMUNICATION_TEXT_AND_VISUAL_READ; comunicado datado 08/10/2026, PMPE 001/2026; uma página; ampliação de isenção até 14/10, 13h solicitação/14h documentos; compatível com termo 1; sem efeito no Anexo II |

## Fundamentação dos comentários HP — lote 039

| ID | Documento / URL | Acesso / limite |
|---|---|---|
| SRC-064 | [Iphan — reconhecimento internacional do Frevo](https://bcr.iphan.gov.br/acoes-de-salvaguarda/reconhecimento-do-frevo-pela-unesco-como-patrimonio-cultural-imaterial-da-humanidade/) | BODY_READ; Descrição da ação; reconhecimento em 2012 |
| SRC-065 | [Iphan — Maracatu de Baque Solto](https://bcr.iphan.gov.br/bens-culturais/maracatu-baque-solto/) | BODY_READ; Descrição completa; caboclo de lança, território e religiosidade; síntese institucional declara auxílio de IA e revisão humana |
| SRC-066 | [Pedro Calmon — História do Brasil, acervo Ministério da Justiça](https://dspace.mj.gov.br/bitstream/1/8714/1/historia%20do%20brasil.pdf) | PDF_EXCERPTS_READ; Página PDF166, impressa166: cerco de Igarassu e socorro de Itamaracá; vocabulário histórico não deve ser reproduzido como voz editorial |
| SRC-067 | [Danielly Francisco — Obras de Arte nos livros didáticos, eduCAPES](https://educapes.capes.gov.br/bitstream/capes/553685/1/Obras%20de%20Arte%20nos%20livros%20did%C3%A1ticos_per%C3%ADodo%20holandes%20-%20Danielly%20Francisco_ProfHistoria.pdf) | PDF_EXCERPTS_READ; Página PDF86, figura44: Frans Post, 1657; não confundir figura45 de 1662 |
| SRC-068 | [MultiRio — A nobreza da terra e os mascates](https://multi.rio/index.php/historia-do-brasil/america-portuguesa/8746) | BODY_READ_WITH_LIMIT; Embate municipal Olinda/Recife; não adotar a afirmação da página sobre capital em 1711 sem conferir cronologia própria |
| SRC-069 | [Fundaj — Duarte Coelho](https://pesquisaescolar.fundaj.gov.br/pt-br/artigo/duarte-coelho/) | SEARCH_EXCERPT_ONLY_BODY_TIMEOUT; Trecho indexado sobre feitores com experiência Madeira/São Tomé; confirmação integral pendente |
| SRC-070 | [Marcus J. M. de Carvalho — Liberdade: rotinas e rupturas do escravismo no Recife, 1822–1850, 2ª ed., UFPE, 2010](https://editora.ufpe.br/books/catalog/download/407/418/1233?inline=1) | PDF_EXCERPTS_READ; Páginas PDF42 mobilidade; PDF124 manufaturas no tráfico; PDF186–188 Catucá. Direitos reservados; referência bibliográfica não autoriza copiar o livro |
| SRC-071 | [Aline Cristina Pereira de Araújo Ramos — dissertação UFPE](https://repositorio.ufpe.br/bitstream/123456789/12823/1/DISSERTA%C3%87%C3%83O%20Aline%20Cristina%20Pereira%20de%20Ara%C3%BAjo%20Ramos.pdf) | PDF_EXCERPTS_READ; Página PDF144, impressa143: trabalho e corporativismo cristão; não comprova sozinha a marcha específica de 1º de maio |
| SRC-072 | [Arquivo Nacional — documento CNV, acervo BR RJANRIO CNV 0 VDH 00092003207201468](https://imagem.sian.an.gov.br/acervo/derivadas/br_rjanrio_cnv/0/vdh/00092003207201468/br_rjanrio_cnv_0_vdh_00092003207201468_d0001de0001.pdf) | PDF_EXCERPTS_READ; Página PDF86: Julião, prisão, México em 1965 e retorno em 1979 |
| SRC-073 | [Fundaj — Badia, a grande dama do carnaval de Recife](https://pesquisaescolar.fundaj.gov.br/pt-br/artigo/badia-a-grande-dama-do-carnaval-de-recife/) | SEARCH_EXCERPT_ONLY_BODY_TIMEOUT; Trecho indexado usa Xangô como denominação religiosa regional; confirmação integral pendente |
| SRC-074 | [Iphan/SICG — Maracatu Nação](https://sicg.iphan.gov.br/sicg/bemImaterial/rel/605/) | BODY_READ; descrição: xangôs como denominação da religião dos orixás em Pernambuco |
| SRC-075 | [Revista Brasileira de História — A questão agrária, o governo Goulart e o golpe de 1964 meio século depois](https://www.scielo.br/j/rbh/a/R85xbJj5tVgt6YSDphF5gZS/?format=html) | BODY_EXCERPT_READ; trecho sobre ligações cubanas e documentos revelados em 1962; apoio ao treinamento não prova sozinho todos os quantificadores e eventos da alternativa E |
| SRC-076 | [Charles Darwin — Journal of Researches, página impressa499, fac-símile/transcrição Wikisource](https://en.wikisource.org/wiki/Page:Darwin_Journal_of_Researches.djvu/521) | PRIMARY_TEXT_TRANSCRIPTION_READ; passagem de agosto1836 sobre saída do Brasil; obra diferente de Origin of Species |

## Fundamentação e alternativas HP — lote 040

| ID | Referência | Acesso e limite |
|---|---|---|
| SRC-077 | [Jussara Rocha Koury — Raízes antropológicas do preconceito religioso: diálogo com Darcy Ribeiro, UNICAP, 2017](https://tede2.unicap.br/server/api/core/bitstreams/772613d6-bb56-4076-bb4a-f8f0ff78c2e2/content) | PDF_EXCERPTS_READ; página PDF50, trecho sobre técnicos de engenhos e feitores Madeira/São Tomé; fonte substitui a dependência do snippet SRC-069 |
| SRC-078 | [Rita de Cássia Guaraná Bello — Revisitando o Estado Novo através das imagens da Grande Exposição Nacional de Pernambuco 1939–1940, UFPE, 2006; espelho textual](https://www.livrosgratis.com.br/ler-livro-online-141214/revisitando-o-estado-novo-atraves-das-imagens-da-grande-exposicao-nacional-de-pernambuco-1939-1940) | AUTHOR_WORK_TEXT_EXCERPTS_READ_ON_MIRROR; festas cívicas/1º de maio, remoção de moradores e propaganda; não confirma isoladamente a marcha específica do item |
| SRC-079 | [Bruno Maia Halley — Disfarces, esconderijos e geossimbolismos na Veneza Americana: os catimbolados no Recife (1937–1945), Geo UERJ, 2020](https://www.e-publicacoes.uerj.br/geouerj/article/view/44404) | ARTICLE_ABSTRACT_READ; DOI 10.12957/geouerj.2020.44404; perseguição e resistência afrorreligiosa no Recife; acesso ao resumo não é leitura integral do PDF |

## Fundamentação médica — checkpoint 041

| ID | Fonte | Leitura e limites |
|---|---|---|
| SRC-080 | [Ministério da Saúde — PCDT da síndrome nefrótica primária em adultos, publicação 2021; Portaria conjunta 13/2019](https://www.gov.br/conitec/pt-br/midias/protocolos/publicacoes_ms/20210416_sindrome_nefrotica_primaria_adulto.pdf/@@display-file/file) | PDF_EXCERPTS_READ; PDF pp.9 e 17: definição/diagnóstico etiológico e hepatite B como doença subjacente na glomerulopatia membranosa. Escopo primário não autoriza extrapolar imunossupressão para toda síndrome secundária; vigência integral não certificada. |
| SRC-081 | [ACG/CAG — Management of Dyspepsia, 2017; DOI 10.1038/ajg.2017.154](https://www.cag-acg.org/_Library/clinical_cpgs_position_papers/CAG_CPG_Dyspepsia_AJG_Aug2017.pdf) | PDF_EXCERPTS_READ; PDF pp.1–4, tabela 1 e statement 1. Endoscopia a partir de 60 anos: sugestão condicional, evidência muito baixa. Definição temporal da diretriz não equivale à queixa aguda do item. Não certificada atualização integral/erratas até 2026. |
| SRC-082 | [ACR — Guideline for the Management of Gout, 2020; DOI 10.1002/art.41247](https://acrjournals.onlinelibrary.wiley.com/doi/full/10.1002/art.41247) | BODY_SECTIONS_READ; Seções Gout flare management e Timing of ULT initiation: anti-inflamatórios na crise; início de hipouricemiante durante crise pode ser considerado quando indicado. Não demonstra obrigatoriedade da associação da alternativa C nem exclusividade diante de B. |
| SRC-083 | [Ministério da Saúde — Dengue: diagnóstico e manejo clínico, adulto e criança, 6ª edição, 2024](https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/dengue/dengue-diagnostico-e-manejo-clinico-adulto-e-crianca/@@download/file) | PDF_EXCERPTS_READ; Páginas 13–16, 27 e 32–36: alarme, avaliação de choque e grupos C/D. Atualização da página em 2026 não muda a edição do PDF. Não reduzir gravidade à plaquetometria ou classificar automaticamente como grupo C. |
| SRC-084 | [Sinha et al. — ACC Concise Clinical Guidance: Cardiogenic Shock, 2025; DOI 10.1016/j.jacc.2025.02.018](https://www.inovanewsroom.org/wp-content/uploads/2025/06/Sinha-et-al-JACC-2025-ACC-Concise-Clinical-Guidance-on-Cardiogenic-Shock.pdf) | PDF_EXCERPTS_READ_AUTHOR_DOCUMENT_MIRROR; PDF pp.11–12, seção 4.5: noradrenalina como primeira escolha razoável em muitos pacientes hipotensos, sem consenso universal. Cópia contém marcas de prova tipográfica; comparação com versão editorial final pendente. Não é norma única para perfis A/B/C/L. |
| SRC-085 | [ACC — apresentação institucional do consenso sobre choque cardiogênico, 17/03/2025](https://www.acc.org/latest-in-cardiology/journal-scans/2025/03/17/18/39/accs-first-concise-clinical-guidance-focuses-on-evaluation-and-management-of-cardiogenic-shock) | BODY_READ; Confirma título, DOI e abordagem com equipe, avaliação de congestão/hipoperfusão e reavaliação seriada. Resumo institucional, não leitura integral da versão editorial final. |

## Ética e segundo lote médico — checkpoint 043

| ID | Fonte | Leitura e limites |
|---|---|---|
| SRC-086 | [CFM — Resolução 2.448/2025, arquivo oficial anotado](https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2025/2448_2025.pdf) | PDF_TEXT_READ; PDF pp.1–3, arts.4, 9, 10–12. O próprio arquivo assinala suspensão de dispositivos pelo processo 1017752-74.2026.4.01.3400; art.4 está marcado. Data/alcance da decisão no corte de 29/09/2026 não certificados; decisão judicial integral não lida. |
| SRC-087 | [AASLD — Evolution of the MELD Scores, 08/10/2026](https://www.aasld.org/liver-fellow-network/core-series/back-basics/evolution-meld-scores) | BODY_SECTION_READ; Seção Child-Turcotte-Pugh e tabela1: variáveis e distinção em relação a MELD. Material educacional institucional, não diretriz integral. A publicação é posterior ao corte normativo, mas serve aqui à conferência clínica do escore, sem alterar norma do edital. |
| SRC-088 | [Glasgow Coma Scale — FAQ e instrumento de avaliação](https://www.glasgowcomascale.org/faq/) | BODY_SECTIONS_READ; Seções Scale versus score e Not testable. Mínimo 3, máximo 15; componente não testável não deve virar automaticamente 1. Instrumento acessado pelo link da página inicial: https://glasgowcomascale.org/downloads/GCS-Assessment-Aid-English.pdf?v=3 . |
| SRC-089 | [Singer et al. — Sepsis-3, JAMA 2016; DOI 10.1001/jama.2016.0287](https://jamanetwork.com/journals/jama/fullarticle/2492881) | BODY_SECTIONS_READ; Tabela1 e definição de sepse: domínios do SOFA clássico e disfunção orgânica associada à resposta desregulada à infecção. Não equivale a conferir todas as versões posteriores do escore ou protocolos terapêuticos até 2026. |
| SRC-090 | [NICE — Pneumonia: diagnosis and management, NG250, 2025](https://www.nice.org.uk/guidance/NG250/chapter/recommendations) | INDEXED_PRIMARY_EXCERPTS_ONLY_BODY_403; Box1 CRB65: idade ≥65 e domínios clínicos; recomendação de combinar escore com julgamento clínico. Trechos indexados consultados; HTML e PDF retornaram 403. Não registrar leitura integral. |
| SRC-091 | [Corrêa et al. — Recomendações para o manejo da PAC 2018, SBPT/JBP; DOI 10.1590/S1806-37562018000000130](https://www.scielo.br/j/jbpneu/a/9S7zVZvTdSw5DBs7nC3JV5J/?lang=pt) | BODY_SECTIONS_AND_ERRATA_READ; Seções CURB65/CRB65 e tratamento de internados: domínios prognósticos e agentes cobertos. Erratas de biomarcador e quadro posológico identificadas; não usar doses neste lote. Documento de 2018, sem certificação de vigência integral até 2026. |

## Terceiro lote clínico — checkpoint044

| ID | Fonte | Leitura e limites |
|---|---|---|
| SRC-092 | [NIH — Pneumocystis pneumonia, diretriz de infecções oportunistas em adultos/adolescentes com HIV](https://clinicalinfo.hiv.gov/en/guidelines/hiv-clinical-guidelines-adult-and-adolescent-opportunistic-infections/pneumocystis) | INDEXED_PRIMARY_EXCERPTS_ONLY_BODY_403; Pista oficial para vínculo entre pneumocistose e imunodeficiência; corpo retornou403. Não é leitura integral ou verificação de todos os contextos de imunossupressão. |
| SRC-093 | [ATS/IDSA — HAP/VAP guideline, 2016](https://www.idsociety.org/practice-guideline/hap_vap/) | BODY_SECTIONS_READ; Etiologia/riscos microbiológicos de pneumonia hospitalar e associada à ventilação. Fonte histórica; atualização integral até2026 pendente. |
| SRC-094 | [Ministério da Saúde — Caxumba](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/c/caxumba/caxumba) | BODY_SECTIONS_READ; Sintomas/complicações, tratamento e prevenção. Não reproduzir como absolutas as generalizações da página sobre proteção vacinal ou diagnóstico; isolamento atual precisa de referência própria. |
| SRC-095 | [CDC — Clinical Testing and Diagnosis for Hepatitis B](https://www.cdc.gov/hepatitis-b/hcp/diagnosis-testing/index.html) | BODY_TABLE_READ; Tabela de interpretação HBsAg/anti-HBc/anti-HBs e notas sobre vacinação. Conferir série vacinal e contexto; não diagnostica hepatite C nem exclui toda janela de sífilis. |
| SRC-096 | [Ministério da Saúde — PCDT AVC isquêmico agudo, Portaria conjunta29/2023](https://www.gov.br/conitec/pt-br/midias/protocolos/tromb-lise-no-acidente-vascular-cerebral-isqu-mico-agudo.pdf/@@display-file/file) | PDF_SECTIONS_READ; PDF pp.2 e5–6: predomínio isquêmico e seleção por tempo/imagem. Não usar este trecho isoladamente como atualização completa das janelas de reperfusão até2026. |
| SRC-097 | [Ministério da Saúde — PCDT Doença de Parkinson, Portaria conjunta16/2025](https://www.gov.br/saude/pt-br/assuntos/pcdt/d/doenca-de-parkinson/@@download/file) | PDF_SECTIONS_READ; PDF p.12: clozapina na psicose associada a Parkinson, com necessidade de monitorização. Contrapõe-se à exclusão genérica de todos os antipsicóticos; não é orientação individual de uso. |
| SRC-098 | [Ministério da Saúde — PCDT Artrite Reumatoide, Portaria conjunta33/2026; anexo alterado20/05/2026](https://www.gov.br/conitec/pt-br/midias/protocolos/pcdt-da-artrite-reumatoide/@@display-file/file) | PDF_SECTIONS_READ; PDF pp.2–5 e14–15: manifestações sistêmicas/articulares, diagnóstico e metotrexato. Não transformar critérios classificatórios em diagnóstico automático. |
| SRC-099 | [Ministério da Saúde — PCDT Espondilite Ancilosante, Portaria conjunta25/2018; página informa anexo alterado18/06/2025](https://www.gov.br/saude/pt-br/assuntos/pcdt/e/espondilite-ancilosante/@@download/file) | PDF_SECTIONS_READ; PDF pp.1–3: conteúdo interno é espondilite, apesar de título técnico do PDF HepatiteB.docx; envolvimento axial, extra-articular e HLA-B27. Não atribuir nova portaria2025 ao PDF. |
| SRC-100 | [ASAS — The ASAS handbook, Ann Rheum Dis2009; DOI10.1136/ard.2008.104018](https://www.asas-group.org/wp-content/uploads/2020/07/ASAS-handbook.pdf) | PDF_SECTIONS_READ; PDF pp.31 e37, box33: Schober modificado como medida de mobilidade lombar. Documento metodológico histórico; não copiar tabelas nem certificar toda a terapêutica atual. |
| SRC-101 | [Ministério da Saúde — PCDT Doença de Crohn, Portaria conjunta51/2026; página informa anexo alterado19/08/2026](https://www.gov.br/saude/pt-br/assuntos/pcdt/d/pcdt-doenca-de-crohn.pdf/@@download/file) | PDF_SECTIONS_READ; PDF pp.2,4–5: padrão segmentar/transmural, manifestações extraintestinais e eritema nodoso. Esses trechos não estabelecem sozinhos ranking de frequência das manifestações cutâneas. |
| SRC-102 | [NICE — Delirium, CG103, recomendações](https://www.nice.org.uk/guidance/cg103/chapter/Recommendations) | INDEXED_PRIMARY_EXCERPTS_ONLY_BODY_UNAVAILABLE; Trechos oficiais indexados: intervenção multicomponente, identificar/tratar causas e cautela com antipsicóticos. Leitura integral não obtida; instrumentos diagnósticos por cenário requerem conferência. |
| SRC-103 | [Laine et al. — ACG Upper Gastrointestinal and Ulcer Bleeding,2021; DOI10.14309/ajg.0000000000001245](https://docs.bvsalud.org/biblioref/2021/07/1281327/acg_clinical_guideline__upper_gastrointestinal_and14.pdf) | AUTHOR_DOCUMENT_MIRROR_PDF_SECTIONS_READ; PDF pp.1–2: ressuscitação/estratificação, endoscopia e terapia combinada de sangramento ulceroso. Escopo não varicoso; correção PMID34732677 identificada, conteúdo ainda não conciliado. Não é auditoria integral das hemorragias digestivas. |

## PDF fornecido — checkpoint045

SRC-104: arquivo enviado pelo usuário, `instituto-aocp-2022-pm-go-2-tenente-medico-clinica-geral-prova.pdf`,69 páginas, SHA256 `497bacad962784765e258d5683d17a4c9d01d56c71a56363f149183f5805b0a9`. BYTES_EXTRACTED_LOCAL; mesmos quatro tipos do cadernoSRC-008. Extraídos200 itens/50 únicos e1 discursiva. Upload não comprova publicação primária, licença ou validade clínica. Ver PMGO_UPLOAD_EXTRACTION.md.

## Gabarito enviado — checkpoint046

SRC-105: imagem enviada pelo usuário, `image(20261017-175457).png`, SHA256 `26d0218ca5ad368c56bc9391e9b4c163b5ffae29e4c738a0b638b130cfc825af`. VISUALLY_READ_LOCAL; título Clínica Geral PROVA 1; 50 símbolos lidos, incluindo X em 24/25/28. Concorda 50/50 com SRC-006 já pareada. A imagem isolada não identifica edição definitiva, data ou URL oficial; o estado FINAL continua sustentado por SRC-006. Não modifica respostas clínicas atuais ou pendências de direitos.

## PMRN enviada — checkpoint047

SRC-106: `qoaspm_medico_clinica_medica.pdf`, arquivo enviado,20 páginas, SHA256 `aa95b1c10c6b188b70e10d707f0617dc5fdadda43c283e21b2ca68fd9c2bc570`. BYTES_EXTRACTED_LOCAL; PMRN2022, edital01/2022, QOSPM Clínica Médica, Consulplan, Tipo01 Branca.80 questões/400 alternativas. Publicação primária e direitos pendentes.

SRC-107: imagem enviada `image(20261017-180705).png`, SHA256 `fa98ff92cabc291cbdd9328ed0cd2dafc2fc5e1c5c846a6dc375120a19f88e72`. VISUALLY_READ_LOCAL;80 respostas, seção Clínica Médica tipo01 branca, Q66E em vermelho; coincidem com SRC-108.

SRC-108: [Gabarito PMRN pós-recursos — espelho PCI](https://arq.pciconcursos.com.br/provas/29338195/94459c201969/gabarito_definitivo.pdf),47 páginas, SHA256 `45f19dd6ef11700e10ec58aafca9a3852e13c3acb9bb55ed973549f47d2140c5`. PDF_NATIVE_TEXT_AND_VISUAL_READ;p.4 Clínica Médica tipo01 Branca;80 respostas,nenhum #;p.1 legenda: # anula e negrito altera resposta; Q66E em vermelho/negrito. FINAL_MIRROR_PRIMARY_PENDING. Não inferir primária nem revisão clínica.

SRC-109: [Catálogo PCI PMRN Clínica Médica](https://www.pciconcursos.com.br/provas/download/qoaspm-medico-clinica-medica-policia-militar-rn-instituto-consulplan-2022). PAGE_READ; confirma2022/Consulplan/cargo e lista caderno e gabarito-definitivo. Não comprova data efetiva da prova, primária ou licença.

## Ampliação de bancas — checkpoint048

SRC-110: [SRC-110](https://arquivos.qconcursos.com/prova/arquivo_prova/114982/ibfc-2023-ebserh-medico-clinica-medica-prova.pdf) — IBFC_26,13 páginas físicas,60 itens. Capa/numeração e texto por coluna lidos. MIRROR_BOOKLET_PRIMARY_PENDING.

SRC-111: [SRC-111](https://fs.ibfc.org.br/arquivos/2317/MGabarito_definitivomedicoWsalej/pdf/GABARITO_DEFINITIVO_MED_IBFC_26.pdf) — PDF primário IBFC,uma página, GABARITO OFICIAL PÓS-RECURSO;60 posições,56/57* anuladas. FINAL_PRIMARY_READ.

SRC-112: [SRC-112](https://concursos.ibfc.org.br/informacoes/434/) — Página primária de publicações EBSERH2023; definitivo médico listado31/01/2024. Índice específico https://fs.ibfc.org.br/arquivos/2317/MGabarito_definitivomedicoWsalej/ lido,linkpdf em subpasta pdf/.

SRC-113: [SRC-113](https://www.iades.com.br/inscricao/upload/93/2014041713336123.pdf) — Definitivo primário16/04/2014;807 Clínica Médica,p.1. Contexto HUGV-UFAM confirmado no processo71ee6b (hostteste). Caderno ainda não pareado; zero referências novas. Não associar807 de outro hospital.

SRC-114: [SRC-114](https://arquivos.qconcursos.com/prova/arquivo_gabarito/100879/instituto-consulplan-2023-prefeitura-de-nova-friburgo-rj-medico-intensivista-24-hs-gabarito.pdf) — PDF espelhado pós-recursos Nova Friburgo; contém Clínica Geral24h, mas caderno ainda não pareado. Zero referências novas. Catálogo PCI Clínica Geral consultado.

SRC-115: [SRC-115](https://www.qconcursos.com/questoes-de-concursos/provas/ibfc-2023-ebserh-medico-clinica-medica) — Catálogo secundário aponta68 questões; rejeitado como contagem do caderno IBFC_26,que possui60. Divergência preservada.


## Apoio clínico lote004 — checkpoint048

SRC-116: [EAU Urological Infections](https://uroweb.org/guidelines/urological-infections/chapter/the-guideline) — PRIMARY_WEB_SECTIONS_READ; Capítulo de infecções urinárias; apoio ao núcleo etiológico/terapêutico, sem validar todos os cenários de candidúria.

SRC-117: [CDC Urethritis and Cervicitis](https://www.cdc.gov/std/treatment-guidelines/urethritis-and-cervicitis.htm) — PRIMARY_WEB_SECTIONS_READ; Etiologia/testagem e seção NGU Treatment; não generalizar quinolonas para toda uretrite.

SRC-118: [ESC2024 Atrial Fibrillation](https://academic.oup.com/eurheartj/article/45/36/3314/7738779) — INDEXED_PRIMARY_EXCERPTS_ONLY; Conteúdo indexado; corpo integral indisponível. Escore, risco e controle de ritmo requerem revisão clínica contextual.

SRC-119: [ESC2025 Myocarditis and Pericarditis](https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/myocarditis-and-pericarditis) — PRIMARY_INDEX_AND_PRIMARY_INDEXED_EXCERPTS; Índice e resumo essencial indexado sobre CMR; PDF essencial retornou403. Não confirma etiologia viral individual.

SRC-120: [GOLD2026 / comparação2025](https://goldcopd.org/2026-gold-report-and-pocket-guide/) — PRIMARY_INDEX_2026_AND_INDEXED_PRIMARY_2025_EXCERPTS; Relatório2026 localizado; leitura integral pendente. Trechos primários2025: https://goldcopd.org/wp-content/uploads/2024/11/GOLD-2025-Report-v1.0-12Nov2024_WMV-Draft.pdf ; núcleo AAT/obstrução em passagem preliminar, sem certificar atualização integral.

SRC-121: [EAU Urolithiasis](https://uroweb.org/guidelines/urolithiasis/chapter/metabolic-evaluation-and-recurrence-prevention) — PRIMARY_WEB_SECTIONS_READ; Capítulo4 prevenção e capítulo3 diagnóstico, este em https://uroweb.org/guidelines/urolithiasis/chapter/guidelines ; TC/US e individualização metabólica.

SRC-122: [ACG Acute Pancreatitis2024](https://pubmed.ncbi.nlm.nih.gov/38857482/) — PRIMARY_GUIDELINE_INDEXED_EXCERPTS; DOI10.14309/ajg.0000000000002645; trechos da diretriz em https://pmc.ncbi.nlm.nih.gov/articles/PMC13221274/ sobre alimentação/antibióticos. Corpo PMC bloqueado; não alegar leitura integral nem validação da pancreatite crônica.

SRC-123: [ATA Hypothyroidism in Children and Adolescents](https://www.thyroid.org/hypothyroidism-children-adolescents/) — PRIMARY_WEB_BODY_READ; Hashimoto como principal causa adquirida e reposição hormonal; comparação etária da alternativa necessita delimitação.

SRC-124: [Methimazole: fabricante e NLM](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=74238d87-5f82-4a5e-a920-a9fc68115e91) — OFFICIAL_LABEL_BODY_READ; Síntese hormonal/indicação. Mecanismo também em https://meshb.nlm.nih.gov/record/ui?ui=D008713 ; não é auditoria integral do hipertireoidismo.

SRC-125: [ADA/EASD Consensus2024](https://doi.org/10.2337/dci24-0032) — PRIMARY_REPORT_INDEXED_EXCERPTS; Precipitantes de CAD; texto indexado em https://pmc.ncbi.nlm.nih.gov/articles/PMC11272983/ ; acesso ao corpo limitado.

SRC-126: [Acetadote: bula do fabricante](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=472f158a-5ab9-4308-8e49-1116e6ea3d39) — OFFICIAL_LABEL_INDEXED_SECTIONS; Antídoto para paracetamol e avaliação temporal; não reproduzida posologia ou bula.

SRC-127: [AHA2025 Special Circumstances](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-and-pediatric-special-circumstances-of-resuscitation) — PRIMARY_WEB_BODY_SECTIONS_READ; Seções benzodiazepínicos e opioides. Flumazenil restrito a pacientes selecionados; risco de convulsão/arritmia e suporte respiratório.

SRC-128: [Flumazenil: bula do fabricante](https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid=a72d9fc1-121c-455d-93a9-002378c9968f) — OFFICIAL_LABEL_INDEXED_SECTIONS; Precauções de convulsões, dependência e coingestão; não representa indicação automática após autoenvenenamento.

SRC-129: [NIA: sintomas de Alzheimer](https://www.nia.nih.gov/health/alzheimers-symptoms-and-diagnosis/what-are-signs-alzheimers-disease) — OFFICIAL_INSTITUTE_INDEXED_EXCERPTS; Julgamento pode ser afetado cedo; corpo não retornou texto utilizável. Revisão de estágios/imagem ainda necessária.

SRC-130: [MS PCDT AVC Isquêmico Agudo2023](https://www.gov.br/saude/pt-br/assuntos/pcdt/a/acidente-vascular-cerebral-isquemico-agudo/@@download/file) — PRIMARY_PDF_SECTIONS_READ; Portaria conjunta29/2023,83 páginas; contraindicações pp.5–6 e25; cirurgia grande porte14 dias. Não substitui avaliação de elegibilidade integral.

SRC-131: [AASLD e NIDDK: cirrose](https://www.aasld.org/liver-fellow-network/core-series/back-basics/back-basics-conundrum-coagulopathy-cirrhosis) — SOCIETY_INDEXED_EXCERPTS_AND_OFFICIAL_WEB_READ; Plaquetopenia e hemostasia; complicações em https://www.niddk.nih.gov/health-information/liver-disease/cirrhosis/definition-facts . Evidência específica óssea/hematológica adicional pendente.

SRC-132: [GINA Summary Guide2026](https://ginasthma.org/wp-content/uploads/2026/07/GINA-Summary-Guide-2026-WEB-WMS.pdf) — PRIMARY_PDF_SECTIONS_READ; Julho2026,47 páginas; definições/gravidade p.13 e tratamento p.23. Comentário próprio, sem copiar tabelas/fluxogramas; uso comercial dos materiais depende de autorização indicada pelo titular.

SRC-133: [ACC/AHA/ACCP/HRS AF2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC11095842) — PRIMARY_GUIDELINE_INDEXED_EXCERPTS; Componentes CHA2DS2-VASc e idade≥75, sem certificar acesso ao texto integral.


## PMRN Gestão/Saúde Pública — checkpoint049

SRC-134: [Lei8.080](https://www.planalto.gov.br/ccivil_03/leis/l8080.htm) — PRIMARY_LEGAL_BODY_READ; Arts.2,6,7 e estrutura SUS. Página consolidada contém alterações2026; não houve certificação integral do recorte29/09/2026.

SRC-135: [Lei8.142](https://www.planalto.gov.br/ccivil_03/leis/l8142.htm) — PRIMARY_LEGAL_BODY_READ; Participação da comunidade e transferências.

SRC-136: [Constituição Federal](https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm) — PRIMARY_LEGAL_SECTIONS_READ; Seguridade e saúde,arts.194/196/198; sem auditoria integral de emendas.

SRC-137: [Portaria1660/2009 VIGIPOS](https://bvsms.saude.gov.br/bvs/saudelegis/gm/2009/prt1660_22_07_2009.html) — PRIMARY_LEGAL_BODY_READ; Art.1 objetivo e atribuições; texto histórico, consolidação posterior pendente.

SRC-138: [DATASUS institucional](https://datasus.saude.gov.br/sobre-o-datasus/) — PRIMARY_WEB_BODY_READ; Competências gerais; correspondência de decreto/regimento pendente.

SRC-139: [DATASUS TABNET](https://datasus.saude.gov.br/informacoes-de-saude-tabnet/) — PRIMARY_WEB_BODY_READ; CNES Recursos Humanos e Trabalho e renda (censos) explicitamente presentes; retençãoQ26 por abrangência da exceção.

SRC-140: [Lei13.595/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13595.htm) — PRIMARY_LEGAL_BODY_READ; Atribuições ACE; conciliação com Lei11.350 consolidada e alterações pendente.

SRC-141: [Portaria399/2006 Pacto](https://bvsms.saude.gov.br/bvs/saudelegis/gm/2006/prt0399_22_02_2006.html) — PRIMARY_LEGAL_BODY_READ; Três componentes do Pacto; contexto histórico sem certificar todas as regras atuais.

SRC-142: [CDC: níveis de prevenção](https://www.cdc.gov/mmWR/preview/mmwrhtml/00016403.htm) — PRIMARY_REPORT_BODY_READ; Definições primária/secundária/terciária; documento conceitual histórico, não protocolo clínico atualizado.

SRC-143: [Portaria1820/2009 direitos usuários](https://bvsms.saude.gov.br/bvs/saudelegis/gm/2009/prt1820_13_08_2009.html) — PRIMARY_LEGAL_BODY_READ; Art.4,parágrafo único,I: nome social independente do registro civil. Consolidação/alterações posteriores pendentes.

SRC-144: [INCA detecção precoce](https://www.gov.br/inca/pt-br/assuntos/gestor-e-profissional-de-saude/controle-do-cancer-do-colo-do-utero/acoes/deteccao-precoce) — PRIMARY_WEB_BODY_READ; Faixa25–64 e diretriz2025 DNA-HPV; implementação progressiva e especificidades clínicas a revisar.

SRC-145: [MS vacina dT](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/d/dt) — PRIMARY_WEB_BODY_READ_AND_HISTORICAL_TABLE_INDEXED; Reforço5anos em ferimentos graves; tabela do Guia5ed em https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/m/meningite/publicacoes/guia-de-vigilancia-em-saude-5a-edicao.pdf indica histórico3doses/<5anos. Conferir tabela atual completa e exceções.


## PMRN Clínica Geral lote001 — checkpoint050

SRC-146: [CDC BMI adulto](https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html) — PRIMARY_WEB_BODY_READ; Faixas IMC adulto e limites do indicador; cálculo100/1.8² conferido separadamente.

SRC-147: [CFM Resolução2217/2018](https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2018/2217_2018.pdf) — PRIMARY_PDF_SECTIONS_READ; PDF17 páginas,considerandos/preâmbulo/princípios pp.1–3; alterações2222/2018 e2226/2019 indicadas na capa. Sem certificação integral do inventário normativo.

SRC-148: [MS Manual acidentes animais peçonhentos](https://bvsms.saude.gov.br/bvs/publicacoes/manual_diagnostico_tratamento_acidendes_animais_peconhentos_2ed_rev.pdf) — OFFICIAL_MANUAL_PDF_SECTIONS_READ; PDFp.23,açõe locais/coagulantes/hemorrágicas; documento histórico para núcleo fisiopatológico,sem atualizar soroterapia.

SRC-149: [IDSA bacteriúria assintomática2019](https://www.idsociety.org/practice-guideline/asymptomatic-bacteriuria/) — PRIMARY_WEB_BODY_SECTIONS_READ; Página marcada CURRENT;seçãoDefinitions e população saudável não gestante. EAS isolado não satisfaz definição quantitativa por cultura.

SRC-150: [MS SAMU suporte avançado2016](https://bvsms.saude.gov.br/bvs/publicacoes/protocolo_suporte_avancado_vida.pdf) — OFFICIAL_PROTOCOL_PDF_SECTION_READ; PDFp.550,ATox2 tabela4: síndrome anticolinérgica;fonte histórica sobre reconhecimento de padrão,não certificação de conduta atual.

SRC-151: [WHO meningitis2025](https://www.who.int/publications/i/item/9789240108042) — PRIMARY_INDEX_AND_HOSTED_PRIMARY_EXCERPTS_READ; Definições e perfil liquórico indexados no documento OMS hospedado em https://www.ncbi.nlm.nih.gov/books/NBK614844/table/ch3.tab1/ ;corpo do espelho não retornou texto. Não reproduzida a tabela.

SRC-152: [IMACS câncer e miopatias2023](https://www.nature.com/articles/s41584-023-01045-w) — PRIMARY_GUIDELINE_INDEXED_EXCERPTS; Texto e resumo primários indexados em https://pubmed.ncbi.nlm.nih.gov/37945774/ ; associação adulta com câncer. Correção2024 identificada https://www.nature.com/articles/s41584-024-01111-x ,corpo não conciliado; sem aplicar algoritmos de rastreamento.

SRC-153: [MS Intoxicação exógena e notificação](https://www.gov.br/saude/pt-br/composicao/svsa/saude-ambiental/vigipeq) — PRIMARY_OFFICIAL_INDEXED_EXCERPTS; Notificação/Sinan,também https://bvsms.saude.gov.br/bvs/publicacoes/intoxicacao_exogena_sinan.pdf ;lista normativa e recorte temporal ainda pendentes.


## Checkpoint051 — cardiologia PMRN

| ID | Fonte | URL | Alcance e pendências |
|---|---|---|---|
| SRC-154 | SBC/SBH/SBN — Diretrizes Brasileiras de Hipertensão Arterial 2020 | https://pmc.ncbi.nlm.nih.gov/articles/PMC9949730/ | PRIMARY_ARTICLE_SECTIONS_READ; Quadros4.4 e9.1, exercício e capítulos13/15. Fonte histórica da prova2022. PDF da edição oficial também consultado anteriormente; não representa conduta atual. |
| SRC-155 | SBC/SBH/SBN — Diretriz Brasileira de Hipertensão Arterial 2025 | https://www.scielo.br/j/abc/a/BXT7Vk4B9VKQnJFsJhgJ4Hn/?format=html&ilang=pt_BR | PRIMARY_ARTICLE_SECTIONS_READ; Início de fármaco com PA≥140/90; capítulo11: lesão aguda de órgão-alvo e nomenclatura. Painel completo e aplicação por população ainda não conciliados. PDF inicialmente localizado retornou404, não tratado como lido. |
| SRC-156 | ESC — acute coronary syndromes2023 | https://academic.oup.com/eurheartj/article/44/38/3720/7243210 | PRIMARY_GUIDELINE_INDEXED_EXCERPTS_READ; ECG com depressãoV1–V3 e extensão posterior;120min entre diagnóstico e reperfusão por angioplastia, não só tempo de transporte. Corpo integral não obtido; fármacos e parecer do recurso Q66 pendentes. |
| SRC-157 | AHA/ACC/HFSA — Heart Failure2022, Top Things to Know | https://professional.heart.org/en/science-news/2022-guideline-for-the-management-of-heart-failure/top-things-to-know | PRIMARY_SOCIETY_SUMMARY_READ; Resumo oficial, item1: quatro classes incluindoSGLT2i. Não utilizado como certificação da diretriz contemporânea completa. |
| SRC-158 | ESC — publicação da diretriz Heart Failure2026 | https://www.escardio.org/news/press/press-releases/major-changes-made-to-the-esc-guidelines-on-heart-failure/ | PRIMARY_SOCIETY_RELEASE_READ_FULL_GUIDELINE_PENDING; Publicação28/08/2026,doi10.1093/eurheartj/ehag100. Atualização identificada; conciliação integral ainda não realizada. Não afirmar que o trio da questão antiga é tratamento contemporâneo completo. |
| SRC-159 | SBC — Insuficiência Cardíaca Crônica e Aguda2018 | https://www.abccardiol.org/wp-content/uploads/articles_xml/0066-782X-abc-111-03-0436/0066-782X-abc-111-03-0436.x60556.pdf | PRIMARY_PDF_SELECTED_SECTIONS_READ; Classificação clínica de congestão e perfusão. PDF baixado na passagem anterior; excertos sobre frio-congesto lidos. Tratamento atual e particularidades da furosemida ainda exigem revisão independente. |

## Checkpoint052 — urgências, trauma e infecções

| ID | Fonte | URL | Alcance e pendências |
|---|---|---|---|
| SRC-160 | WAO Anaphylaxis Guidance2020 | https://www.worldallergyorganizationjournal.org/article/S1939-4551%2820%2930375-6/fulltext | PRIMARY_GUIDELINE_INDEXED_EXCERPTS; Adrenalina IM como primeira linha; espelhoPMC bloqueado porcaptcha. Dose e observação ainda não conciliadas. |
| SRC-161 | NICE NG39 major trauma | https://www.nice.org.uk/guidance/ng39/chapter/Recommendations | PRIMARY_GUIDELINE_INDEXED_EXCERPTS; Descompressão antes da imagem no comprometimento respiratório grave/instabilidade; técnica de toracostomia aberta seguida de dreno no hospital. Leitura direta não expôs o corpo completo. |
| SRC-162 | NICE CG97 LUTS men | https://www.nice.org.uk/guidance/cg97/chapter/recommendations | PRIMARY_GUIDELINE_INDEXED_EXCERPTS; Cateterização imediata na retenção aguda; corpo completo indisponível nesta consulta. Contraindicações e protocolo local pendentes. |
| SRC-163 | IDSA encephalitis2008 | https://www.idsociety.org/practice-guideline/encephalitis/ | PRIMARY_INDEX_AND_GUIDELINE_INDEXED_EXCERPTS; Documento2008,DOI10.1086/589747, também https://academic.oup.com/cid/article/47/3/303/313455 ;aciclovir empírico em suspeita. Corpo integral não obtido; fonte atual adicional pendente. |
| SRC-164 | ASAM Alcohol Withdrawal Management2020 | https://downloads.asam.org/sitefinity-production-blobs/docs/default-source/quality-science/the_asam_clinical_practice_guideline_on_alcohol-1.pdf | PRIMARY_GUIDELINE_INDEXED_EXCERPTS; RecomendaçãoV.13 e classe benzodiazepínica como primeira linha; escolha e monitorização exigem avaliação. Página oficial https://www.asam.org/quality-care/clinical-guidelines/alcohol-withdrawal-management-guideline . |
| SRC-165 | AO Surgery Reference open fractures | https://surgeryreference.aofoundation.org/orthopedic-trauma/adult-trauma/further-reading/principles-of-management-of-open-fractures | PRIMARY_PROFESSIONAL_REFERENCE_EXCERPTS; Classificação por gravidade/partes moles e antibiótico precoce; cefazolina como exemplo, sem copiar doses. Energia e contaminação impedem classificar apenas pelo comprimento da ferida. |
| SRC-166 | AHA/ACC Acute PE2026 Top Things to Know | https://professional.heart.org/en/science-news/2026-guideline-for-the-evaluation-and-management-of-acute-pulmonary-embolism-in-adults/top-things-to-know | PRIMARY_SOCIETY_SUMMARY_BODY_READ; Resumo oficial19/02/2026, categoriasA–E e terapias avançadas conforme gravidade. Não certifica trombólise universal por troponina/hipoxemia. |
| SRC-167 | WSES Jerusalem Guidelines edição2025 | https://pubmed.ncbi.nlm.nih.gov/41604201/ | PRIMARY_GUIDELINE_ABSTRACT_INDEXED; DOI10.1001/jamasurg.2025.6218. Escores/imagem, seleção para tratamento não operatório e cirurgia; acesso direto não retornou corpo. Não substituir juízo cirúrgico por resumo. |
| SRC-168 | NIH/NINDS Common Data Element — subdural acute status | https://cde.nlm.nih.gov/deView?tinyId=DMau9W869sG | PRIMARY_DATA_DICTIONARY_INDEXED; Definição oficial do padrão extra-axial em crescente; também https://pdbp.ninds.nih.gov/dictionary/publicData/dataElementAction%21view.action?dataElementName=SubDurHematmAcutInd&publicArea=true&style.key=pdbp-style . Não sustenta classificação temporal ou indicação operatória isolada. |
| SRC-169 | ATS Home Oxygen Therapy2020 | https://pmc.ncbi.nlm.nih.gov/articles/PMC7667898/ | PRIMARY_GUIDELINE_INDEXED_EXCERPTS; PaO2≤55 ouSpO2≤88 para hipoxemia grave em estabilidade. DOI10.1164/rccm.202009-3608ST. Conciliação integral GOLD2026 e condições de confirmação pendentes. |
| SRC-170 | AHA/ASA Acute Ischemic Stroke2026 Top Things to Know | https://professional.heart.org/en/science-news/2026-guideline-for-the-early-management-of-patients-with-acute-ischemic-stroke/top-things-to-know | PRIMARY_SOCIETY_SUMMARY_BODY_READ; Resumo oficial26/01/2026: janela4,5h, déficit incapacitante e elegibilidade; alteplase outenecteplase. Não é algoritmo completo de contraindicações. |

SRC-121 relida:EAU urolithiasis,seção3.4.2,obstrução infectada,descompressão e controle do foco.


## Checkpoint053 — fontes e limites

SRC-171: [MS Nota Técnica Conjunta 419/2025](https://www.gov.br/saude/pt-br/composicao/saps/notas-tecnicas-e-informativas/nota-tecnica-conjunta-no-419-2025-dgci-desco-saps-ms) — PRIMARY_PDF_SELECTED_SECTIONS; Implante e acesso de adolescentes; leitura seletiva, não auditoria jurídica completa.

SRC-172: [INCA Comunicação de notícias difíceis 2010](https://www.inca.gov.br/sites/ufu.sti.inca.local/files/media/document/comunicacao-de-noticias-dificeis-compartilhando-desafios-na-atencao-a-saude-2010.pdf) — PRIMARY_PDF_SELECTED_SECTIONS; Comunicação individualizada; obra histórica, não diretriz clínica atual.

SRC-173: [CFM Resolução 1665/2003](https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2003/1665_2003.pdf) — PRIMARY_PDF_ARTICLES_9_10_READ; Sigilo e exceções. O art.10 não contém ordem automática de convocar parceiro após recusa.

SRC-174: [Lei 14.289/2022](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/lei/l14289.htm) — PRIMARY_BODY_READ; Sigilo HIV, inclusive no trabalho; exceções do art.2. Aplicação individual requer revisão jurídica.

SRC-175: [CPS manejo de cetoacidose pediátrica](https://cps.ca/en/documents/position/current-recommendations-for-management-of-paediatric-diabetic-ketoacidosis) — PRIMARY_BODY_SELECTED_SECTIONS; Cetonas, potássio antes de insulina quando <=3, fluidos individualizados e vigilância neurológica.

SRC-176: [ATA hipotireoidismo 2014](https://pmc.ncbi.nlm.nih.gov/articles/4267409/) — PRIMARY_GUIDELINE_INDEXED_EXCERPTS; Recomendação21: levotiroxina IV e cobertura glicocorticoide prévia; leitura direta bloqueada por captcha.

SRC-177: [Joint consensus myxoedema coma 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13452032/) — PRIMARY_GUIDELINE_INDEXED_ABSTRACT_ONLY; Novo consenso localizado; corpo bloqueado por captcha. Não usado para declarar atualidade validada.

SRC-178: [ATA hipertireoidismo 2016](https://doi.org/10.1089/thy.2016.0229) — PRIMARY_GUIDELINE_INDEXED_RECOMMENDATION_35; Tratamento multimodal da tempestade. Abertura direta falhou; indexação da recomendação lida.

SRC-179: [AHA AIT 2023 resumo institucional](https://professional.heart.org/en/science-news/diagnosis-workup-risk-reduction-of-transient-ischemic-attack-in-the-emergency-department-setting/top-things-to-know) — PRIMARY_SUMMARY_BODY_READ; Investigação vascular e cardíaca; não estabelece predominância universal de aterosclerose.

SRC-180: [AHA definição de AIT 2009](https://professional.heart.org/en/science-news/definition-and-evaluation-of-transient-ischemic-attack/top-things-to-know) — PRIMARY_SUMMARY_AND_INDEXED_COMMENTARY; Definição baseada em tecido; comentário institucional indexado sobre retirada do limite temporal. Fonte histórica.

SRC-181: [ERS/ATS ventilação não invasiva 2017](https://www.thoracic.org/statements/resources/cc/niv-guidelines.pdf) — PRIMARY_PDF_SELECTED_SECTIONS; VNI na acidose respiratória por exacerbação de DPOC; monitorização e acesso à intubação. Atualização completa com GOLD pendente.

SRC-182: [MS Meu SUS Digital antivenenos escorpiônicos](https://miniapps.saude.gov.br/animais-peconhentos/guia-de-vigilancia/antivenenos/acidentes-escorpionicos) — PRIMARY_PAGE_INDEXED_EXCERPTS; Indexação cita PCDT2025: grave6 ampolas; página dinâmica sem corpo na abertura direta. Conferir PCDT integral.

SRC-183: [MS Acidentes por Escorpiões](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/a/animais-peconhentos/acidentes-por-escorpioes) — PRIMARY_PAGE_INDEXED_EXCERPTS; Tabela indexada ainda registra grave4a6; divergência com guia PCDT2025 preservada.


## Checkpoint056 — reconferência normativa IBFC

SRC-184: [CNS453/2012](https://bvsms.saude.gov.br/bvs/saudelegis/cns/2012/res0453_10_05_2012rep.html) — PRIMARY_BODY_SELECTED_SECTIONS; Diretrizes1–4; reconferência em18/10/2026. Inventário completo de alterações/revogações não encerrado.

SRC-185: [Constituição Federal](https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm) — PRIMARY_BODY_SELECTED_SECTIONS; Arts194 e197; reconferência em18/10/2026. Inventário completo de alterações/revogações não encerrado.

SRC-186: [Lei8080/1990](https://www.planalto.gov.br/ccivil_03/leis/l8080.htm) — PRIMARY_BODY_SELECTED_SECTIONS; Art2 e parágrafos; reconferência em18/10/2026. Inventário completo de alterações/revogações não encerrado.

SRC-187: [Lei8142/1990](https://www.planalto.gov.br/ccivil_03/leis/l8142.htm) — PRIMARY_BODY_SELECTED_SECTIONS; Art1 e parágrafos; reconferência em18/10/2026. Inventário completo de alterações/revogações não encerrado.

SRC-188: [RDC63/2011](https://bvsms.saude.gov.br/bvs/saudelegis/anvisa/2011/rdc0063_25_11_2011.html) — PRIMARY_BODY_SELECTED_SECTIONS; Arts2,3,5,6; reconferência em18/10/2026. Inventário completo de alterações/revogações não encerrado.

SRC-189: [CNS553/2017](https://bvsms.saude.gov.br/bvs/saudelegis/cns/2018/res0553_15_01_2018.html) — PRIMARY_BODY_SELECTED_SECTIONS; Primeira e segunda diretrizes; reconferência em18/10/2026. Inventário completo de alterações/revogações não encerrado.

SRC-190: [Decreto7508/2011](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/decreto/d7508.htm) — PRIMARY_BODY_SELECTED_SECTIONS; Art2; reconferência em18/10/2026. Inventário completo de alterações/revogações não encerrado.

SRC-191: [RDC36/2013](https://bvsms.saude.gov.br/bvs/saudelegis/anvisa/2013/rdc0036_25_07_2013.html) — PRIMARY_BODY_SELECTED_SECTIONS; Art6; reconferência em18/10/2026. Inventário completo de alterações/revogações não encerrado.


## Checkpoint057 — clínica IBFC

SRC-192: [FDA metotrexato 2026](https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/008085s072lbl.pdf) — PRIMARY_PDF_SELECTED_SECTIONS; Bula: dose semanal paraAR e risco fatal de administração diária; não valida todas as opções reprodutivas.

SRC-193: [ACR gota 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC10563586/) — PRIMARY_GUIDELINE_INDEXED_EXCERPTS; Tratamento e medicamentos concomitantes; cronologia diagnóstica, epidemiologia e todos os fármacos daQ32 ainda precisam de fonte específica.

SRC-194: [IDSA AMR Guidance2026](https://www.idsociety.org/practice-guideline/amr-guidance/) — PRIMARY_WEB_SELECTED_SECTIONS; ESBL: distinguir infecção baixa/complicada e fosfomicina oral/IV; comparação histórica2024 também localizada em DOI10.1093/cid/ciae403.

SRC-195: [ESC HF focused update2023](https://www.escardio.org/education/content-collections/focus/heart-failure/) — PRIMARY_INDEX_AND_PRIMARY_INDEXED_EXCERPTS; SGLT2 ampliado na atualização2023; fonte institucional ESC365 sobre expansão em https://esc365.escardio.org/journal/104561 . Tabela integral de ferro e atualização2026 pendentes.

SRC-196: [ADA Standards2026 farmacoterapia](https://diabetesjournals.org/care/article/49/Supplement_1/S183/163934/9-Pharmacologic-Approaches-to-Glycemic-Treatment) — PRIMARY_GUIDELINE_INDEXED_EXCERPTS; Comorbidades, função renal e sinal de IC com saxagliptina; não é auditoria integral de bulas brasileiras.

SRC-197: [ADA Standards2026 neuropatia](https://diabetesjournals.org/care/article/49/Supplement_1/S261/163919/12-Retinopathy-Neuropathy-and-Foot-Care-Standards) — PRIMARY_GUIDELINE_INDEXED_EXCERPTS; Avaliação da polineuropatia distal e diagnósticos diferenciais, incluindo deficiênciaB12 em uso crônico de metformina.

SRC-198: [EMA trimetazidina](https://www.ema.europa.eu/en/medicines/human/referrals/trimetazidine) — PRIMARY_WEB_SELECTED_SECTIONS; Identificação como agente metabólico; indicação e restrições precisam de conciliação com bula brasileira.

SRC-199: [SBC valvopatias2020](https://www.scielo.br/j/abc/a/ZQhHYbGRF9RM5PTb8c8M8Xs/?format=html) — PRIMARY_GUIDELINE_INDEXED_EXCERPTS; Predomínio da etiologia reumática de estenose mitral no Brasil na referência histórica; atualização epidemiológica pendente.

SRC-200: [Romhilt e Estes1968](https://pubmed.ncbi.nlm.nih.gov/4231231/) — PRIMARY_ARTICLE_METADATA_AND_ABSTRACT_ONLY; Artigo original localizado, DOI10.1016/0002-8703(68)90035-5. Tabela de critérios não validada integralmente;Q44 retida.

SRC-201: [SCCM intubação2023](https://www.sccm.org/clinical-resources/guidelines/guidelines/guidelines-rapid-sequence-intubation) — PRIMARY_GUIDELINE_INDEXED_EXCERPTS; Indutor e bloqueador na intubação; insuficiente para validar cada afirmação específica deQ45.

SRC-202: [AHA PCR adulto2025](https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Accessible/Algorithm-ACLS-CA-LngDscrp-250725-Ed.pdf) — PRIMARY_PDF_BODY_READ; AESP/assistolia: RCP, adrenalina e causas reversíveis; amiodarona no ramo chocável. Comentário autoral, sem reprodução do algoritmo.

SRC-203: [ACG sangramento alto2021](https://pubmed.ncbi.nlm.nih.gov/33929377/) — PRIMARY_GUIDELINE_ABSTRACT_ONLY; Diretriz localizada; resumo não demonstra a principal causa em toda população. Necessária fonte epidemiológica paraQ47.

SRC-204: [Microangiopathy in acute acalculous cholecystitis1997](https://pubmed.ncbi.nlm.nih.gov/9313705/) — PRIMARY_STUDY_ABSTRACT_READ; Estudo primário: preenchimento capilar reduzido/irregular; não estabelece manejo ou mortalidade atual.

SRC-205: [KDIGO DRC2024](https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf) — PRIMARY_PDF_SELECTED_SECTIONS; Definição e marcadores de cronicidade; contexto de rim único e transplante exige revisão específica. Documento não centrado em receptores de transplante.

SRC-206: [ATA hipotireoidismo e gestação](https://www.thyroid.org/hypothyroidism-in-pregnancy/) — PRIMARY_INSTITUTIONAL_INDEXED_EXCERPTS; Necessidade de reposição frequentemente aumenta; não reduzir automaticamente a um quarto. Monitorização individual.

SRC-207: [ATA thyroiditis](https://www.thyroid.org/thyroiditis/) — PRIMARY_WEB_SELECTED_SECTIONS; Forma subaguda dolorosa, curso usual autolimitado e risco de hipotireoidismo persistente; limiar numérico de captação não validado.

SRC-208: [ASH profilaxia2018](https://ashpublications.org/bloodadvances/article/2/22/3198/16115/American-Society-of-Hematology-2018-guidelines-for) — PRIMARY_GUIDELINE_INDEXED_EXCERPTS; Pádua e risco hemorrágico; não excluir outros modelos validados.

SRC-209: [ASH modelos de risco TEV2020](https://ashpublications.org/bloodadvances/article/4/19/4929/464328/Risk-assessment-models-for-VTE-and-bleeding-in) — PRIMARY_RESEARCH_INDEXED_EXCERPTS_DIRECT_403; Artigo descreve estudos de impacto de Pádua,Genebra,Kucher; abertura direta403. Versão deGenebra precisa ser identificada paraQ54.

SRC-210: [Mullens etal congestão venosa2009](https://pubmed.ncbi.nlm.nih.gov/19215833/) — PRIMARY_STUDY_ABSTRACT_READ; DOI10.1016/j.jacc.2008.05.068; associação entre congestão e piora renal emIC avançada descompensada. Não prova mecanismo único em todo perfilB.

SRC-211: [IDSA/SHEA CDI2021](https://www.idsociety.org/practice-guideline/clostridioides-difficile-2021-focused-update/) — PRIMARY_WEB_SELECTED_SECTIONS; Fidaxomicina preferida conforme disponibilidade; vancomicina oral alternativa aceitável. Não abrange todas as situações de doença fulminante.

SRC-212: [OMS meningite2025 resumo executivo](https://www.ncbi.nlm.nih.gov/books/NBK614846/) — HOSTED_PRIMARY_EXECUTIVE_SUMMARY_INDEXED_EXCERPTS; Ampicilina/amoxicilina adicionais diante de riscoListeria, incluindo idade>60. Índice primário jáSRC151; leitura integral do documento pendente.


## Checkpoint058 — aprofundamento de cinco retenções IBFC

SRC-213: [GOLD2023 Executive Summary](https://academic.oup.com/ajrccm/article/207/7/819/8428320) — PRIMARY_BODY_SELECTED_SECTIONS; Seções YoungCOPD,Pre-COPD ePRISm lidas; relação entre A/D é inferência editorial, não decisão oficial.

SRC-214: [Quetamina: bula de fabricante viaDailyMed](https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=76d6aad3-0515-49da-a6e1-3fe2a1938a24) — PRIMARY_LABEL_SECTIONS_4_5_1_READ; Contraindicação quando elevação pressórica é risco grave; não equivale a protocolo de intubação ou auditoria de bula brasileira.

SRC-215: [Succinilcolina Hikma: bula viaDailyMed](https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=488e1689-84d4-4f96-ac85-fa0cbc661cb6&type=display) — PRIMARY_LABEL_SELECTED_SECTIONS_READ; Lista de contraindicações e alertas. Ausência do termo miastenia não estabelece segurança ou preferência de uso. Revisão especializada pendente.

SRC-216: [Nendaz etal ESTIMATE2014](https://pubmed.ncbi.nlm.nih.gov/24226257/) — PRIMARY_STUDY_INDEXED_ABSTRACT; DOI10.1160/TH13-05-0427; Genebra original para risco deTEV em clínicos hospitalizados.1478 participantes no resumo. Abertura PubMed não expôs o corpo; artigo completo não lido.

SRC-217: [Blondon etal validaçãoGenebra2020](https://pubmed.ncbi.nlm.nih.gov/31782886/) — PRIMARY_STUDY_INDEXED_ABSTRACT; DOI10.1111/jth.14688; validação externa doGenebra simplificado na coortePádua; artigo integral não obtido.

SRC-218: [Risk Assessment Models for VTE in Medical Inpatients2024](https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2818562) — PRIMARY_STUDY_BODY_SELECTED_SECTIONS_READ; Coorte prospectiva comparaGenebra original/simplificado,Pádua eIMPROVE; desempenho limitado. Não usar estudo2024 como evidência disponível para a banca em2023.

SRC-219: [SBC laudos eletrocardiográficos2022](https://www.scielo.br/j/abc/a/4QcQvX3T6kZBjNQLzrt5cXj/?ilang=pt_BR&lang=pt) — PRIMARY_BODY_AND_PDF_SECTION_6_1_4_1_READ; DOI10.36660/abc.20220623; página impressa655; componentes A–D. Texto de amplitude por plano não resolve isoladamente a especificação da onda/derivação em E. Errata na páginaHTML identificada, sem alteração desse núcleo.

SRC-132 reconferido: guiaGINA2026, páginasPDF9,24,27 e31 sobre gestação, associação para alívio e redução. Relatório completo2026 retornou403; não alegar sua leitura integral.


## Checkpoint 059 — bytes primários IAUPE

SRC-020/021 novamente obtidos em 21/10/2026. Hashes dos PDFs, páginas e extração registrados em [auditoria](iaupe-staging-audit.json) e fontes do manifesto. Nove questões completas com gabaritos históricos conferidos. Q36 anulada excluída; Q38 aguarda imagem. Não são fontes novas nem permissão de reutilização comercial.


## Checkpoint061 — PDFs conciliados e fontes de comentário

SRC-019 agora obtida comoPDF pós-recursos espelhado: Sanitarista Diarista Prova1 p22,40 símbolos iguais à transcriçãoSRC-023. Não é primária e não muda direitos. SRC-012/016/046/048/056/057 baixadas e identificadas porSHA-256 no lote061. Cadernos lidos por colunas; página12 do administrativoUFPA é largura integral e foi tratada separadamente. Doze páginas relevantes renderizadas para conferência de layout e seções de gabarito. Não alegar revisão visual independente integral das100.

| Fonte | Documento | URL | Leitura e alcance |
|---|---|---|---|
| SRC-220 | Lei8.080/1990 | https://www.planalto.gov.br/ccivil_03/leis/l8080.htm | PRIMARY_SELECTED_PROVISIONS_READ; Artigos8/10/14-A/14-B/36; confronto temporal completo pendente. |
| SRC-221 | Decreto7.508/2011 | https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/decreto/d7508.htm | PRIMARY_SELECTED_PROVISIONS_READ; Definições, portas eRENAME/COAP; não é revisão integral do decreto. |
| SRC-222 | Lei8.142/1990 | https://www.planalto.gov.br/ccivil_03/leis/l8142.htm | PRIMARY_SELECTED_PROVISIONS_READ; Artigo1: conselho, conferência e periodicidade. |
| SRC-223 | SBD2026 doença renal do diabetes | https://diretriz.diabetes.org.br/avaliacao-e-tratamento-da-doenca-renal-do-diabetes-2/ | PRIMARY_SELECTED_SECTIONS_READ; Seçãoinsulina: decisão depende deTFGe eHbA1c; não valida toda farmacoterapia. |
| SRC-224 | AHA2025 suporte básico | https://www.ahajournals.org/doi/pdf/10.1161/CIR.0000000000001369 | PRIMARY_INDEXED_EXCERPT_ONLY; Indexação corrobora evitar compressão excessiva; abertura integral falhou. |
| SRC-225 | AHA2024 cardiomiopatia hipertrófica | https://www.ahajournals.org/doi/pdf/10.1161/cir.0000000000001250 | PRIMARY_INDEXED_EXCERPT_ONLY; Trecho sobre betabloqueadores; texto integral não lido. |
| SRC-226 | Fiocruz Planejamento em Saúde | https://www.epsjv.fiocruz.br/dicionario/verbetes/plasau.html | PRIMARY_INDEXED_EXCERPT_ONLY; Quatro momentosPES; abertura direta falhou. |
| SRC-227 | HU-UFMA missão/visão | https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-nordeste/hu-ufma/comunicacao/noticias/hu-ufma-reformula-missao-visao-e-valores | PRIMARY_INDEXED_EXCERPT_ONLY; Missão como razão de ser; abertura direta falhou. |


## Checkpoint062 — IBFC administrativo e fundamentos selecionados

Gabaritos primários188/187/194 explicitamente pós-recurso, cargo/código e página1 conferidos visualmente. Cadernos espelhados;48 posições novas após exclusões,12 comentários em primeira autoria. Sem licença ou revisão independente concedida.

| Fonte | Documento | URL | Alcance |
|---|---|---|---|
| SRC-228 | Caderno IBFC admin23 (espelho Qconcursos) | https://arquivos.qconcursos.com/prova/arquivo_prova/101759/ibfc-2023-ebserh-analista-administrativo-administracao-prova.pdf | MIRROR_PDF_COLUMNS_READ_SELECTED_VISUAL_CHECK; Somente posições selecionadas no research-batch-062; PDF físico identificado por hash. Código/cargo no gabarito, versão pós-recurso; não concede licença. |
| SRC-229 | Gabarito oficial pós-recurso IBFC admin23 (primário) | https://fs.ibfc.org.br/arquivos/2317/ADGabarito_defis_kafhleafadministrativo/pdf/GABARITO_DEFINITIVO_ADM_IBFC_188.pdf | PDF_TEXT_READ_KEY_VISUALLY_CHECKED; Somente posições selecionadas no research-batch-062; PDF físico identificado por hash. Código/cargo no gabarito, versão pós-recurso; não concede licença. |
| SRC-230 | Caderno IBFC coletiva23 (espelho Qconcursos) | https://arquivos.qconcursos.com/prova/arquivo_prova/101769/ibfc-2023-ebserh-analista-administrativo-saude-coletiva-prova.pdf | MIRROR_PDF_COLUMNS_READ_SELECTED_VISUAL_CHECK; Somente posições selecionadas no research-batch-062; PDF físico identificado por hash. Código/cargo no gabarito, versão pós-recurso; não concede licença. |
| SRC-231 | Gabarito oficial pós-recurso IBFC coletiva23 (primário) | https://fs.ibfc.org.br/arquivos/2317/ADGabarito_defis_kafhleafadministrativo/pdf/GABARITO_DEFINITIVO_ADM_IBFC_187.pdf | PDF_TEXT_READ_KEY_VISUALLY_CHECKED; Somente posições selecionadas no research-batch-062; PDF físico identificado por hash. Código/cargo no gabarito, versão pós-recurso; não concede licença. |
| SRC-232 | Caderno IBFC gestao23 (espelho Qconcursos) | https://arquivos.qconcursos.com/prova/arquivo_prova/101767/ibfc-2023-ebserh-analista-administrativo-gestao-hospitalar-prova.pdf | MIRROR_PDF_COLUMNS_READ_SELECTED_VISUAL_CHECK; Somente posições selecionadas no research-batch-062; PDF físico identificado por hash. Código/cargo no gabarito, versão pós-recurso; não concede licença. |
| SRC-233 | Gabarito oficial pós-recurso IBFC gestao23 (primário) | https://fs.ibfc.org.br/arquivos/2317/ADGabarito_defis_kafhleafadministrativo/pdf/GABARITO_DEFINITIVO_ADM_IBFC_194.pdf | PDF_TEXT_READ_KEY_VISUALLY_CHECKED; Somente posições selecionadas no research-batch-062; PDF físico identificado por hash. Código/cargo no gabarito, versão pós-recurso; não concede licença. |
| SRC-234 | Resolução CNS588/2018 — PNVS | https://bvsms.saude.gov.br/bvs/saudelegis/cns/2018/res0588_13_08_2018.html | PRIMARY_SELECTED_PROVISIONS_READ; Arts.2–5; distinção de gestão pública e incidência sobre serviços privados. |
| SRC-235 | Lei8.080/1990 — Câmara, texto atualizado | https://www2.camara.leg.br/legin/fed/lei/1990/lei-8080-19-setembro-1990-365093-normaatualizada-pl.html | PRIMARY_SELECTED_PROVISIONS_READ; Arts.2–9,15–19,19-B–19-H,24–27; telessaúde26-A–G. Seções selecionadas; não inventário completo de alterações. |
| SRC-236 | Lei14.133/2021 — Planalto | https://planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14133.htm | PRIMARY_SELECTED_PROVISIONS_READ; Art.6,XXXVIII–XLII; arts.28–29,32. Exceções ao pregão. GabaritoQ47 não adjudicado. |
| SRC-237 | Lei8.142/1990 — Planalto | https://www.planalto.gov.br/ccivil_03/leis/l8142.htm | PRIMARY_SELECTED_PROVISIONS_READ; Arts.1–4; requisito literal de comissão para elaboração do PCCS. |


## Checkpoint063 — primárias IBFC e comentários

48 referências062 com identidade de bytes confirmada em cadernos primários;34 novas posições de pesquisa,23 novos comentários/115 análises. Sem revisão independente ou liberação de direitos. Fontes didáticas e seções abertas têm alcance explícito.

| Fonte | Documento | URL | Leitura e alcance |
|---|---|---|---|
| SRC-238 | Caderno primário IBFC_188 | https://fs.ibfc.org.br/arquivos/2317/caderno_area_adm_ndkclb/pdf/CADERNO_IBFC_188.pdf | PRIMARY_PDF_OBTAINED_HASH_EQUAL_PREVIOUSLY_READ_MIRROR; Identidade de bytes não concede direitos nem revisão independente; extração062 preservada. |
| SRC-239 | Caderno primário IBFC_187 | https://fs.ibfc.org.br/arquivos/2317/caderno_area_adm_ndkclb/pdf/CADERNO_IBFC_187.pdf | PRIMARY_PDF_OBTAINED_HASH_EQUAL_PREVIOUSLY_READ_MIRROR; Identidade de bytes não concede direitos nem revisão independente; extração062 preservada. |
| SRC-240 | Caderno primário IBFC_194 | https://fs.ibfc.org.br/arquivos/2317/caderno_area_adm_ndkclb/pdf/CADERNO_IBFC_194.pdf | PRIMARY_PDF_OBTAINED_HASH_EQUAL_PREVIOUSLY_READ_MIRROR; Identidade de bytes não concede direitos nem revisão independente; extração062 preservada. |
| SRC-241 | Caderno primário IBFC_189 | https://fs.ibfc.org.br/arquivos/2317/caderno_area_adm_ndkclb/pdf/CADERNO_IBFC_189.pdf | PRIMARY_PDF_TEXT_READ_SELECTED_POSITIONS_KEY_VISUAL_CHECK; Posições selecionadas no lote063, não50 questões elaboradas. |
| SRC-242 | Gabarito primário pós-recurso IBFC_189 | https://fs.ibfc.org.br/arquivos/2317/ADGabarito_defis_kafhleafadministrativo/pdf/GABARITO_DEFINITIVO_ADM_IBFC_189.pdf | PRIMARY_PDF_TEXT_READ_SELECTED_POSITIONS_KEY_VISUAL_CHECK; Posições selecionadas no lote063, não50 questões elaboradas. |
| SRC-243 | Caderno primário IBFC_207 | https://fs.ibfc.org.br/arquivos/2317/caderno_area_adm_ndkclb/pdf/CADERNO_IBFC_207.pdf | PRIMARY_PDF_TEXT_READ_SELECTED_POSITIONS_KEY_VISUAL_CHECK; Posições selecionadas no lote063, não50 questões elaboradas. |
| SRC-244 | Gabarito primário pós-recurso IBFC_207 | https://fs.ibfc.org.br/arquivos/2317/ADGabarito_defis_kafhleafadministrativo/pdf/GABARITO_DEFINITIVO_ADM_IBFC_207.pdf | PRIMARY_PDF_TEXT_READ_SELECTED_POSITIONS_KEY_VISUAL_CHECK; Posições selecionadas no lote063, não50 questões elaboradas. |
| SRC-245 | Teorias da Administração II — PNAP/UFSC | https://educapes.capes.gov.br/bitstream/capes/401364/1/Teorias_da_ADM_II-3ed-WEB-atualizado.pdf | PRIMARY_DIDACTIC_SELECTED_SECTIONS_READ; PDFpp33–43,51–54,88–89; Taylor,Fayol,Weber e contingência. Texto didático institucional, não leitura das obras originais desses autores. |
| SRC-246 | Teorias da Administração I — PNAP/UFSC | https://educapes.capes.gov.br/bitstream/capes/401253/1/Livro_Teorias_da_Administracao_I%20WEB%20atualizado.pdf | PRIMARY_DIDACTIC_SELECTED_SECTIONS_READ; PDFpp94–100,119–120; direção/controle e bases de poder. Download local503; seções obtidas pelo leitor de pesquisa. |
| SRC-247 | Enap — Gestão de Pessoas: fundamentos e tendências | https://repositorio.enap.gov.br/bitstream/1/2521/1/GPFT%20-%20ApostilaCE.pdf | PRIMARY_DIDACTIC_PDF_SELECTED_SECTIONS_READ; PDFpp60–64: cultura/clima. Licença consultada não transfere permissão comercial. |
| SRC-248 | PMI — What is a Project | https://www.pmi.org/about/what-is-a-project | PRIMARY_INSTITUTIONAL_WEB_SELECTED_SECTIONS_READ; Definição e ciclo; não demonstra independência absoluta ou departamento próprio universal. |
| SRC-249 | PMI — Strategic alignment of project management organizational structure | https://www.pmi.org/learning/library/strategic-alignment-project-management-organizational-structure-10956 | PRIMARY_CONFERENCE_PAPER_SELECTED_SECTIONS_READ; Seções2–3; estruturas funcional,projetizada,matricial e combinação híbrida. |
| SRC-250 | ANA — Indicadores de qualidade das águas | https://www.ana.gov.br/portalpnqa/indicadores-indice-aguas.aspx | PRIMARY_INSTITUTIONAL_SELECTED_SECTIONS_READ; DBO,pH,turbidez; condutividade e cloro não detalhados nessa página. |
| SRC-251 | CNS466/2012 | https://bvsms.saude.gov.br/bvs/saudelegis/cns/2013/res0466_12_12_2012.html | PRIMARY_SELECTED_PROVISIONS_READ; Fundamento histórico de ética para2023, I/III; não declarar vigência integral encerrada. |
| SRC-252 | Lei14.874/2024 | https://planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l14874.htm | PRIMARY_SELECTED_PROVISIONS_READ; Arts.3,18–19. Fonte posterior à prova, usada para confronto de atualidade; decreto e contencioso pendentes. |
| SRC-253 | OMS — International Health Regulations | https://www.who.int/health-topics/international-health-regulations/ | PRIMARY_INSTITUTIONAL_SELECTED_SECTIONS_READ; Overview, coordenação/cooperação e texto emendado; aplicabilidade específica por Estado ainda pendente. |
| SRC-254 | UFJF — Descrição e análise de cargos,recrutamento e seleção | https://www2.ufjf.br/admenf/files/2019/03/Aula-8-%E2%80%93-Descri%C3%A7%C3%A3o-e-An%C3%A1lise-de-Cargos-Recrutamento-e-Sele%C3%A7%C3%A3o.pdf | PRIMARY_DIDACTIC_WEB_PDF_TEXT_SELECTED_SECTIONS_READ; PDFpp1–8; texto docente com citaçãoGreco2009, não obtenção do texto original2009. Download local404; leitor de pesquisa expôs o PDF. |
| SRC-255 | ConstituiçãoFederal — Planalto | https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm | PRIMARY_SELECTED_PROVISIONS_READ; Art37,caput e art5,XXXIII. Confronto temporal integral não encerrado. |
| SRC-256 | HUSM — Unidade de Execução Orçamentária e Financeira | https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-sul/husm-ufsm/governanca/gerencia-administrativa/divisao-de-administracao-e-financas/setor-de-gestao-orcamentaria-e-financeira/unidade-de-execucao-orcamentaria-e-financeira/unidade-de-execucao-orcamentaria-e-financeira | PRIMARY_INSTITUTIONAL_SELECTED_SECTIONS_READ; Atribuições2–5, programação e controle de fluxo; exemplo institucional, não regra universal de todos hospitais. |
| SRC-257 | ISO13940:2015 — seção pública | https://www.iso.org/obp/ui?_escaped_fragment_=iso%3Astd%3Aiso%3A13940%3Aed-1%3Av1%3Aen | PRIMARY_OPEN_SECTION_ONLY; 3.5.1 e nota sobre ISO9000:2015,3.6.2; não acesso integral à norma paga. Edição aplicável ao corte a conciliar. |
| SRC-258 | IN205/1988 — gestão de materiais | https://www.gov.br/compras/pt-br/acesso-a-informacao/legislacao/instrucoes-normativas/instrucao-normativa-no-205-de-08-de-abril-de-1988 | PRIMARY_SELECTED_PROVISIONS_READ; Itens2.4–2.5,7 e8; controle/estoques. Escopo SISG não transferido à PMPE. |
| SRC-259 | MS — Diretrizes de revisão sistemática e metanálise de ECR | https://bvsms.saude.gov.br/bvs/publicacoes/diretrizes_metodologicas_ensaio_clinico_randomizado_1edicao.pdf | PRIMARY_GUIDELINE_PDF_SELECTED_SECTIONS_READ; Métodos/ECR; confronto mostra RS pode sintetizar eficácia. SC187Q50 retida, sem argumento de inferioridade universal de revisão. |
| SRC-260 | PMI — Choosing the right project approach | https://www.pmi.org/learning/library/choosing-right-project-approach-9346 | PRIMARY_CONFERENCE_PAPER_SELECTED_SECTIONS_READ; Project life cycle e phase-to-phase relationships: modelos iterativos e fases sobrepostas. Conflito ADM188Q40 preservado. |


## Checkpoint064 — crítica, novas anteriores e continuidade

48 referências médicas novas em cadernos e gabaritos primários55/66.25 questões adicionadas à preparação,125 análises; cinco comentários críticos ficam fora do manifesto.207Q42 teve continuação deE recuperada, com hashes anterior/novo registrados, sem contagem adicional. Fontes não comerciais não concedem reuso comercial.

| Fonte | Documento | URL | Leitura e alcance |
|---|---|---|---|
| SRC-261 | CNS/MS — Coletânea de Comunicação e Informação em Saúde2006 | https://bvsms.saude.gov.br/bvs/publicacoes/coletanea_comunicacao_informacao_saude_exercicio.pdf | PRIMARY_INSTITUTIONAL_SELECTED_SECTIONS_READ; PDFpp8–13,24–25,51–52,73–78. Contexto histórico e licença não comercial; não validar implantação ou política contemporânea. |
| SRC-262 | Silva,Cruz,Melo2007 — A importância estratégica da informação em saúde para o exercício do controle social | https://www.scielo.br/j/csc/a/Tjn3kDrLnwTbSbFY9ZHwztP/ | ORIGINAL_ANALYTICAL_ARTICLE_SELECTED_SECTIONS_READ; Relato autoral de integrantes doCNS; seçãoPacto e considerações finais. Não substitui relatórios de cada conferência ou obras citadas indiretamente; CC-BY-NC. |
| SRC-263 | MTE — NR32, edição atualizada2023 | https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-32-atualizada-2023-1.pdf/@@download/file | PRIMARY_SELECTED_PROVISIONS_READ; PDFpp3–4,32.2.4.1/7/9; EPI/capacitação. Não auditoria integral de alterações até cortePMPE. |
| SRC-264 | ARQS Ceará — Guia instrutivo de avaliação de boas práticas hospitalares2021 | https://www.ce.gov.br/cge/wp-content/uploads/sites/64/2021/08/GUIA-INSTRUTIVO-PARA-AVALIACAO-DAS-BOAS-PRATICAS-SERVICOS-HOSPITALARES.pdf | PRIMARY_INSTITUTIONAL_SELECTED_SECTIONS_READ; Anexo1.1/1.2,PDFp173 e trechos de informação/tecnologias. Outros trechos têm problemas de extração. Instrumento estadual não é regra federal universal. |
| SRC-265 | ConstituiçãoFederal — saúde | https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm | PRIMARY_SELECTED_PROVISIONS_READ; Arts196,198,I–III e§12. Texto constitucional do piso, sem valores ou adjudicação judicial de implementação. |
| SRC-266 | CFM — Código de Ética Médica2018, edição2019 | https://portal.cfm.org.br/images/PDF/cem2019.pdf | PRIMARY_PDF_SELECTED_PROVISIONS_READ; PDFp37,página impressa35,arts73/76; sigilo e exceções. Não declarar inventário normativo completo. |
| SRC-271 | OMS — Maternal mortality ratio,metadados | https://www.who.int/data/gho/indicator-metadata-registry/imr-details/26 | PRIMARY_INDICATOR_METADATA_SELECTED_SECTIONS_READ; Definição e método: óbitos maternos/nascidos vivos,mesmo período,×100.000. Distinção entre razão e taxa. |
| SRC-272 | CDC — Principles of Epidemiology,Lesson1,Section7 | https://archive.cdc.gov/www_cdc_gov/csels/dsepd/ss1978/lesson1/section7.html | PRIMARY_INSTITUTIONAL_METHODS_BODY_READ; Seleção por exposição/desfecho,coorte prospectiva/retrospectiva,caso-controle e transversal. |
| SRC-267 | Caderno primárioIBFC_55 | https://fs.ibfc.org.br/arquivos/2317/caderno_area_medica_tqweig/pdf/CADERNO_IBFC_55.pdf | PRIMARY_PDF_TEXT_READ_SELECTED_POSITIONS; Caderno/cargo/código e gabarito final identificados; somente seleção de pesquisa. Não equivalem a resposta clínica atual. |
| SRC-268 | Gabarito primário definitivo pós-recursoIBFC_55 | https://fs.ibfc.org.br/arquivos/2317/MGabarito_definitivomedicoWsalej/pdf/GABARITO_DEFINITIVO_MED_IBFC_55.pdf | PRIMARY_PDF_TEXT_READ_SELECTED_POSITIONS; Caderno/cargo/código e gabarito final identificados; somente seleção de pesquisa. Não equivalem a resposta clínica atual. |
| SRC-269 | Caderno primárioIBFC_66 | https://fs.ibfc.org.br/arquivos/2317/caderno_area_medica_tqweig/pdf/CADERNO_IBFC_66.pdf | PRIMARY_PDF_TEXT_READ_SELECTED_POSITIONS; Caderno/cargo/código e gabarito final identificados; somente seleção de pesquisa. Não equivalem a resposta clínica atual. |
| SRC-270 | Gabarito primário definitivo pós-recursoIBFC_66 | https://fs.ibfc.org.br/arquivos/2317/MGabarito_definitivomedicoWsalej/pdf/GABARITO_DEFINITIVO_MED_IBFC_66.pdf | PRIMARY_PDF_TEXT_READ_SELECTED_POSITIONS; Caderno/cargo/código e gabarito final identificados; somente seleção de pesquisa. Não equivalem a resposta clínica atual. |

SRC-221 reconferida nos arts9–11; SRC-235 no art19-I e participação complementar; SRC-237 no art1. Inventário completo de vigência continua pendente.

## Checkpoint065 — fontes por alternativa e fechamento do ciclo

Fontes selecionadas, limites explícitos e sem liberação de direitos, atualidade ou publicação. Download não equivale a leitura integral. Índices/excertos são identificados separadamente. Página da APS para demência retornou conteúdo estranho; descartada e substituída pela recomendação OMS.

SRC-273: [AHA2025 — algoritmo PCR](https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-CA-250527.pdf) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Algoritmo, fármacos, capnografia e causas reversíveis; não aprovação clínica independente.

SRC-274: [AHA2025 — bradicardia](https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Accessible/Algorithm-ACLS-Bradycardia-LngDscrp-250725-Ed.pdf) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Boxes5–6 e doses; infusão, não bolus.

SRC-275: [AHA2025 — suporte avançado](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Seções vasopressores, capnografia e tratamento da bradicardia; ETCO2 não isolado.

SRC-276: [CDC — medidas de frequência](https://archive.cdc.gov/www_cdc_gov/csels/dsepd/ss1978/lesson3/section2.html) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Lição3 seção2, incidência, taxa de ataque e população no meio do período; material metodológico histórico.

SRC-277: [MS — PNAB operacionalização](https://bvsms.saude.gov.br/bvs/saudelegis/gm/2017/MatrizesConsolidacao/comum/250693.html) — PRIMARY_WEB_SELECTED_SECTION_READ; Seções1.1/1.2, integralidade e coordenação; não inventário completo das alterações.

SRC-278: [MS — Portaria635/2023](https://bvsms.saude.gov.br/bvs/saudelegis/gm/2023/prt0635_22_05_2023.html) — PRIMARY_WEB_SELECTED_PROVISIONS_AND_INDEXED_ANNEX; AnexoI categorias profissionais da versão2023; não composição atual integral.

SRC-279: [MS — Portaria2446/2014](https://bvsms.saude.gov.br/bvs/saudelegis/gm/2014/prt2446_11_11_2014.html) — PRIMARY_WEB_SELECTED_ART10_READ; Art10 temas prioritários históricos, confrontar consolidação/alterações antes de liberar.

SRC-280: [MS — nascimento vivo](https://bvsms.saude.gov.br/bvs/saudelegis/gm/2017/MatrizesConsolidacao/comum/6044.html) — PRIMARY_INDEXED_DEFINITION_EXCERPT_READ; Art2II definição, sinais de vida e condições independentes.

SRC-281: [Fiocruz/EPSJV — Políticas de Saúde, volume3](https://www.rets.epsjv.fiocruz.br/sites/default/files/arquivos/biblioteca/vol_3.pdf) — PRIMARY_INDEXED_HISTORICAL_EXCERPTS_ONLY_BODY_FAILED; Capítulo histórico, INPS, AIS, SUDS e reforma; números específicos não automaticamente confirmados.

SRC-282: [Planalto — Lei3807/1960](https://www.planalto.gov.br/ccivil_03/leis/1950-1969/L3807.htm) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Data e objeto da LOPS; norma histórica revogada.

SRC-283: [MS — Pacto pela Saúde2006](https://bvsms.saude.gov.br/bvs/saudelegis/gm/2006/prt0399_22_02_2006.html) — PRIMARY_WEB_SELECTED_OLDER_PEOPLE_SECTION_READ; AnexoI Saúde do Idoso, diretrizes; versão histórica.

SRC-284: [Cochrane — handbook](https://training.cochrane.org/handbook/current) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Métodos de seleção, avaliação de viés e interpretação de evidências, não garantia de benefício universal.

SRC-285: [Cochrane — metanálise](https://training.cochrane.org/handbook/current/chapter-10) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; 10.1–10.3 definição e ponderação; combinar estudos não elimina viés.

SRC-286: [OMS — Basic Emergency Care](https://www.who.int/publications/i/item/9789241513081) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Abordagem ABCDE e avaliação de ameaças imediatas; índice de curso, não leitura integral do manual.

SRC-287: [MS/Conitec — suporte hemodinâmicoCOVID](https://www.gov.br/conitec/pt-br/midias/protocolos/diretrizes/diretrizesbrasileiras_tratamentohopitalar_pacientecovid_capitulo4.pdf/@@download/file) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Avaliação clínica da perfusão e preferência por cristaloides no contexto especificado; extrapolações de etiologia exigem fontes próprias.

SRC-288: [Pesquisa clínica2022 — regra3-3-2](https://www.mdpi.com/2077-0383/11/9/2316) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Methods, avaliação prévia da via aérea, interincisivos/hioide/mento/tireoide. Não garante previsão individual.

SRC-289: [Cancer Institute NSW/eviQ — lise tumoral](https://www.eviq.org.au/clinical-resources/side-effect-and-toxicity-management/prophylaxis-and-treatment/108-prevention-of-tumour-lysis-syndrome) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Background/definition e fatores de risco; não revisão integral nem autorização terapêutica.

SRC-290: [MS — Manual do Pé Diabético2016](https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/guias-e-manuais/2016/manual-do-pe-diabetico.pdf) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Periodicidade, inspeção, exame vascular/neurológico; edição histórica.

SRC-291: [MS — Guia Prático de Hanseníase2017](https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/hanseniase/guia-pratico-de-hanseniase.pdf) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Reações tipo1/2 e continuidade da PQT; confrontar PCDT2022 antes de aprovação.

SRC-292: [OMS/mhGAP — diagnóstico de demência](https://www.who.int/teams/mental-health-and-substance-use/treatment-care/mental-health-gap-action-programme/evidence-centre/dementia/diagnosis-of-dementia) — PRIMARY_WHO_WEB_RECOMMENDATION_READ_LOCAL_FAILED; Recomendação sobre história clínica, informante e testes cognitivos; página anterior APS retornou conteúdo estranho e foi excluída como evidência.

SRC-293: [MS — PCDT Parkinson2025](https://www.gov.br/conitec/pt-br/midias/protocolos/pcdt-doenca-de-parkinson/@@display-file/file) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Diagnóstico e sinais de alerta piramidais; não considerar Babinski exclusão automática absoluta.

SRC-294: [MS — curso epidemiologia, prevenção quaternária](https://bvsms.saude.gov.br/bvs/publicacoes/vigiepi_curso_epidemiologia_caderno_teorico.pdf) — PRIMARY_INDEXED_QUATERNARY_PREVENTION_EXCERPT_ONLY; Níveis de prevenção e prevenção de intervenções desnecessárias; uso metodológico.

SRC-295: [MTE — NR7 texto2020](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/seguranca-e-saude-no-trabalho/sst-portarias/2020/portaria_seprt_6-734_-altera_a_nr_07.pdf) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; 7.5.18 e7.6.1.1: outros exames e prontuário mínimo20anos; exceções/anexos e corte normativo pendentes.

SRC-296: [OMS — asbesto](https://www.who.int/teams/environment-climate-change-and-health/chemical-safety-and-health/health-impacts/chemicals/asbestos) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Doenças causadas por asbesto, texto institucional e ficha referenciada.

SRC-297: [Fundacentro — marmorarias2025](https://www.gov.br/fundacentro/pt-br/comunicacao/noticias/noticias/2025/junho/artigo-aponta-riscos-do-beneficiamento-de-marmores-e-granitos) — PRIMARY_INDEXED_INSTITUTIONAL_EXCERPT_ONLY_401_BODY; Trecho institucional sobre sílica, silicose e lesões nodulares superiores; resumo técnico, não diagnóstico confirmado.

SRC-298: [MS — Dermatoses Ocupacionais2006](https://bvsms.saude.gov.br/bvs/publicacoes/06_0553_M.pdf) — PRIMARY_WEB_PDF_SELECTED_SECTIONS_READ; Irritantes/alérgenos, capítulo3; lesões/cobalto complementados por307/308. Reprodução comercial não liberada.

SRC-300: [OIT — diálogo social e tripartismo](https://www.ilo.org/topics-and-sectors/social-dialogue-and-tripartism) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Governos, empregadores e trabalhadores; verificar instrumentos antes de aplicação jurídica.

SRC-301: [IBFC2023 — Medicina de Família e Comunidade](https://fs.ibfc.org.br/arquivos/2317/caderno_area_medica_tqweig/pdf/CADERNO_IBFC_56.pdf) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Caderno primário; oito posições selecionadas,43/44anuladas excluídas.

SRC-302: [IBFC2023 — definitivo Medicina de Família](https://fs.ibfc.org.br/arquivos/2317/MGabarito_definitivomedicoWsalej/pdf/GABARITO_DEFINITIVO_MED_IBFC_56.pdf) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Gabarito primário pós-recurso; identidade de cargo56.

SRC-303: [IBFC2023 — Medicina do Trabalho](https://fs.ibfc.org.br/arquivos/2317/caderno_area_medica_tqweig/pdf/CADERNO_IBFC_59.pdf) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Caderno primário; dez posições selecionadas, não transferência do programa do cargo.

SRC-304: [IBFC2023 — definitivo Medicina do Trabalho](https://fs.ibfc.org.br/arquivos/2317/MGabarito_definitivomedicoWsalej/pdf/GABARITO_DEFINITIVO_MED_IBFC_59.pdf) — PRIMARY_LOCAL_SELECTED_BODY_SECTIONS_READ_NOT_INDEPENDENT_REVIEW; Gabarito primário pós-recurso; identidade de cargo59.

SRC-305: [MTE — NR15 Anexo14](https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/arquivos/normas-regulamentadoras/nr-15-anexo-14.pdf) — PRIMARY_WEB_PDF_BODY_READ; Anexo14, grau máximo/médio; avaliação qualitativa e limites da atividade concreta.

SRC-306: [Royal Devon NHS — hipercalemia no adulto](https://www.royaldevon.nhs.uk/media/qnmhbjop/clinical-guideline-emergency-management-of-hyperkalaemia-in-adults_redacted.pdf) — PRIMARY_SELECTED_SECTIONS_READ; Causas de hipercalemia, função renal e medicamentos; não esquema de tratamento individual.

SRC-307: [UNESP — Dicionário de Dermatologia](https://repositorio.unesp.br/server/api/core/bitstreams/a549aa13-3bc5-4a86-92ca-9fdcd8440deb/content) — PRIMARY_AUTHORIAL_DICTIONARY_SELECTED_ENTRIES_READ; Verbetes de vesícula, bolha, pústula, furúnculo e abscesso; obra terminológica, não diretriz clínica.

SRC-308: [SMS São Paulo — Dermatose Ocupacional](https://prefeitura.sp.gov.br/web/saude/w/vigilancia_em_saude/saude_do_trabalhador/254257) — PRIMARY_INSTITUTIONAL_SELECTED_BODY_READ; Irritantes/alérgenos e cromo/cobalto como contaminantes do cimento; texto institucional.

SRC-309: [MS/INSS — protocoloLER/DORT](https://bvsms.saude.gov.br/bvs/trabalhador/pdf/protocolo_ler_dort.pdf) — PRIMARY_INDEXED_FACTOR_TABLE_EXCERPT_ONLY; Quadro de fatores de risco: duração do ciclo, pausas, horários; conteúdo histórico.

SRC-263 (NR32) reutilizada para campo de aplicação; SRC-266 (CEM) usada na crítica daM66Q53, fora do staging. Anexos das eMulti mudaram após2023; texto635/2023 não certificado como atual.

SRC-306: ressalva documental adicional — campo de ratificação no PDF indica XXDecember2023; uso limitado às causas/excertos consultados, sem certificar aprovação/vigência de protocolo local.

## SRC-EXU-REUSE-066 — módulo próprio no GitHub

Fonte interna, sem relação com caderno oficialIGEDUC. Manifesto content/medico-plantonista-exu-pe-2026-v3.json, commit1138717a7c1b8cc7866a727c369eccff464de7a3, blob a1ead5f8309c22a7a7d51a733eb9ebaff4bdf5bd confirmado na árvore fixada. Snapshot de200LP em reuse-exu/portuguese-source-snapshot.json; hash do arquivo e de cada objeto em audit-066.json. Todas PENDENTE na origem; fonte_type VALIDADA não comprova aprovação. Fontes de suporte/localizadores e limites de acesso em reuse-exu/sources-066.json. Sem consulta ao banco de produção.


## Checkpoint067 — reuso autorizado Exu

Checkpoint067 — 22/10/2026: 200 questões de Português de Exu com primeira triagem de enunciado, gabarito marcado e comentário geral; 40 adaptações em quarentena (20 novas), com 200 justificativas de alternativas; 46 retenções semânticas e 114 aguardando revisão integral. Nenhuma revisão integral dos distratores originais ou revisão independente concluída. Quatro grupos sinalizados por proximidade pedagógica, sem declarar deduplicação semântica concluída. Staging permanece344 (LP0/HP9/GS156/SP19/CE160), todas bloqueadas;0/2200 aprovadas. Faltam96 até a revisão acumulada obrigatória em440. CI066:39762713295 success; CI067 pendente até sincronização.

Fontes e limites de consulta: `reuse-exu/sources-067.json`. Snapshot original preservado; nenhuma leitura do banco de produção.


## Fontes médicas —068

Checkpoint068 —22/10/2026. Ordem vigente: trabalhar somente em aulas/questões de especialidade médica. Entregues10 aulas focais escritas e caderno de21 questões médicas já existentes com comentários dirigidos e acompanhamento documental. Não são21 questões novas. CE permanece160/1000 em preparação (faltam840);0/1000 aprovadas. Total344/2200 em preparação;0/2200 aprovadas. Revisão acumulada obrigatória em440, a96 novas questões. CI06739764611866 success; CI068 pendente até sincronização.

Ver medical-068/README.md e medical-068/sources.json. A ordem altera o foco de execução; preserva critérios de qualidade, rastreabilidade e revisão. As dez aulas escritas ainda não equivalem a aulas validadas.
