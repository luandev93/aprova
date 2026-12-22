/**
 * Concursos previstos para 2027 exibidos na página inicial.
 *
 * Como atualizar: edite só este arquivo e a data em `concursosConferidoEm`.
 * - Só entra o que tem notícia confirmando a previsão ou o andamento.
 * - Link na página: apenas documento ou canal oficial (edital, Diário Oficial,
 *   site do órgão, prefeitura, câmara, governo, banca organizadora).
 *   Nunca link, nome ou texto de cursinho ou site de concursos concorrente.
 * - Sem documento oficial publicado, o item fica sem link (`oficial` vazio).
 * - Não invente vagas nem datas: deixe `undefined` quando não houver informação.
 */

export type ConcursoAbrangencia = "federal" | "pernambuco" | "sertao";

/** Ordem do mais avançado para o menos avançado. */
export type ConcursoSituacao = "edital" | "banca" | "autorizado" | "comissao" | "solicitado" | "previsto";

export type FonteOficial = { nome: string; url: string; publicadaEm?: string };

export type Concurso2027 = {
  id: string;
  orgao: string;
  local?: string;
  abrangencia: ConcursoAbrangencia;
  situacao: ConcursoSituacao;
  vagas?: string;
  cargos?: string;
  banca?: string;
  /** Datas e prazos conhecidos. */
  datas?: string;
  oficial: FonteOficial[];
};

export const concursosConferidoEm = "22/12/2026";

export const situacaoLabels: Record<ConcursoSituacao, string> = {
  edital: "Edital publicado",
  banca: "Banca definida",
  autorizado: "Autorizado",
  comissao: "Comissão formada",
  solicitado: "Pedido feito",
  previsto: "Previsto",
};

export const abrangenciaLabels: Record<ConcursoAbrangencia, string> = {
  federal: "Federais",
  pernambuco: "Pernambuco",
  sertao: "Sertão de PE",
};

const AOCP_PMPE_CBMPE: FonteOficial = { nome: "Instituto AOCP (banca)", url: "https://noticias.institutoaocp.org.br/blog/concursos-pmpe-e-cbmpe-oferecem-1890-vagas-com-salarios-de-ate-r-129-mil/" };

export const concursos2027: Concurso2027[] = [
  // Federais
  { id: "receita-federal", orgao: "Receita Federal", abrangencia: "federal", situacao: "edital", vagas: "146 (30 auditor-fiscal e 116 analista-tributário)", banca: "FGV", datas: "Inscrições de 21/12/2026 a 04/02/2027 · provas em 21/03/2027", oficial: [{ nome: "Receita Federal", url: "https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/dezembro/comunicado-receita-federal-publica-edital-de-concurso-para-a-carreira-tributaria-e-aduaneira", publicadaEm: "18/12/2026" }, { nome: "Página do concurso", url: "https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/concursos-publicos/concurso-publico-2026" }] },
  { id: "anpd", orgao: "ANPD", abrangencia: "federal", situacao: "edital", vagas: "50", cargos: "Especialista em regulação de proteção de dados", banca: "Cebraspe", datas: "Inscrições de 28/12/2026 a 25/01/2027 · prova em 18/04/2027", oficial: [{ nome: "ANPD", url: "https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-publica-edital-do-1o-concurso-publico-de-sua-historia-com-50-vagas-para-especialistas", publicadaEm: "21/12/2026" }] },
  { id: "banco-central", orgao: "Banco Central", abrangencia: "federal", situacao: "autorizado", vagas: "170", cargos: "Técnico, auditor e procurador", datas: "Edital ainda não publicado", oficial: [{ nome: "Ministério da Gestão (autorização)", url: "https://www.gov.br/gestao/pt-br/assuntos/noticias/2026/Julho/governo-do-brasil-autoriza-concursos-publicos-para-receita-federal-e-banco-central", publicadaEm: "03/07/2026" }] },
  { id: "agu", orgao: "AGU", abrangencia: "federal", situacao: "autorizado", vagas: "170", cargos: "Advogado da União e procuradores da Fazenda, federal e do Banco Central", datas: "Edital ainda não publicado", oficial: [{ nome: "AGU (autorização)", url: "https://www.gov.br/agu/pt-br/comunicacao/noticias/mgi-libera-concurso-da-agu-para-170-cargos-em-carreiras-juridicas", publicadaEm: "02/07/2026" }] },
  { id: "ebserh", orgao: "EBSERH (HU Brasil)", abrangencia: "federal", situacao: "comissao", cargos: "Áreas médica, assistencial e administrativa", datas: "Novo concurso nacional em preparação, sem data de edital", oficial: [{ nome: "Concursos do HU Brasil", url: "https://www.gov.br/hubrasil/pt-br/acesso-a-informacao/agentes-publicos/concursos-e-selecoes/concursos" }] },
  { id: "inss", orgao: "INSS", abrangencia: "federal", situacao: "solicitado", vagas: "10 mil pedidas", cargos: "Técnico e analista do seguro social", datas: "Aguarda autorização do governo federal", oficial: [] },
  { id: "prf", orgao: "PRF", abrangencia: "federal", situacao: "solicitado", cargos: "Policial rodoviário federal e agente administrativo", datas: "Governo federal sinalizou novo concurso em 2027", oficial: [] },
  { id: "cpnu-3", orgao: "Concurso Nacional Unificado (3ª edição)", abrangencia: "federal", situacao: "previsto", cargos: "Cargos diversos", datas: "Formato em estudo pelo governo federal", oficial: [] },

  // Estado de Pernambuco
  { id: "pmpe", orgao: "Polícia Militar (PMPE)", abrangencia: "pernambuco", situacao: "edital", vagas: "1.320 (1.250 soldado e 70 oficial)", banca: "Instituto AOCP", datas: "Inscrições encerradas · provas em 21/02/2027", oficial: [AOCP_PMPE_CBMPE, { nome: "Página do concurso", url: "https://www.institutoaocp.org.br/concursos/714" }] },
  { id: "cbmpe", orgao: "Corpo de Bombeiros (CBMPE)", abrangencia: "pernambuco", situacao: "edital", vagas: "570 (510 soldado e 60 oficial)", banca: "Instituto AOCP", datas: "Inscrições encerradas · provas em 28/02/2027", oficial: [AOCP_PMPE_CBMPE] },
  { id: "pcpe", orgao: "Polícia Civil (PCPE)", abrangencia: "pernambuco", situacao: "edital", vagas: "1.315 (1.200 agente, 70 escrivão e 45 delegado)", banca: "Cebraspe", datas: "Inscrições encerradas · provas em 07/03/2027 (agente e escrivão) e 14/03/2027 (delegado)", oficial: [{ nome: "Edital nº 1 (Cebraspe)", url: "https://cdn.cebraspe.org.br/concursos/pc_pe_26/arquivos/C60302EBB5480DC47A14F3B3A59668D7CFEDCCC2DA4449BE51834CED668B9013.html", publicadaEm: "02/10/2026" }] },
  { id: "policia-penal-pe", orgao: "Polícia Penal de Pernambuco", abrangencia: "pernambuco", situacao: "edital", vagas: "700", cargos: "Policial penal", banca: "Cebraspe", datas: "Inscrições até 04/01/2027 · provas em 21/03/2027", oficial: [{ nome: "Cebraspe (banca)", url: "https://www.cebraspe.org.br/secretaria-de-administracao-penitenciaria-e-ressocializacao-de-pernambuco-divulga-concurso-publico-para-policial-penal/", publicadaEm: "10/11/2026" }] },
  { id: "ses-pe", orgao: "Secretaria de Saúde (SES-PE)", abrangencia: "pernambuco", situacao: "autorizado", vagas: "1.263", cargos: "Médico, analista e assistente em saúde, fiscal sanitário", datas: "Governo de PE prevê edital até março de 2027", oficial: [] },
  { id: "upe", orgao: "Universidade de Pernambuco (UPE)", abrangencia: "pernambuco", situacao: "comissao", vagas: "169", cargos: "Analista e assistente em gestão universitária, médico", oficial: [] },
  { id: "mppe", orgao: "Ministério Público (MPPE)", abrangencia: "pernambuco", situacao: "banca", vagas: "19 + cadastro de reserva", cargos: "Analista e técnico ministerial", banca: "FGV", oficial: [] },
  { id: "see-pe", orgao: "Secretaria de Educação (SEE-PE)", abrangencia: "pernambuco", situacao: "previsto", vagas: "2 mil a 2,5 mil esperadas", cargos: "Professor", datas: "Secretário fala em edital no 1º semestre; estudo ainda preliminar", oficial: [] },
  { id: "alepe", orgao: "Assembleia Legislativa (ALEPE)", abrangencia: "pernambuco", situacao: "previsto", cargos: "Analista, técnico e agente legislativo", datas: "Concurso determinado para os próximos meses, sem edital", oficial: [] },

  // Municípios do Sertão pernambucano
  { id: "custodia", orgao: "Prefeitura de Custódia", local: "Sertão do Moxotó", abrangencia: "sertao", situacao: "edital", vagas: "384 imediatas + 819 de reserva", cargos: "55 cargos, níveis fundamental, médio e superior", banca: "Instituto Igeduc", datas: "Inscrições até 08/01/2027 · prova prevista para 24/01/2027", oficial: [{ nome: "Edital nº 002/2026 (Prefeitura)", url: "https://custodia.pe.gov.br/edital-no-002-2026-do-concurso-publico-unificado-do-municipio-de-custodia-pe/" }, { nome: "Igeduc (banca)", url: "https://igeduc.org.br/informacoes/192/" }] },
  { id: "camara-petrolina", orgao: "Câmara Municipal de Petrolina", local: "Sertão do São Francisco", abrangencia: "sertao", situacao: "edital", vagas: "17", cargos: "Níveis médio e superior", banca: "Idecan", datas: "Inscrições até 11/01/2027 · prova em Petrolina", oficial: [{ nome: "Edital nº 01/2026 (Idecan)", url: "https://antigo-concurso.idecan.org.br/Concurso.aspx?ID=310", publicadaEm: "06/11/2026" }] },
  { id: "moreilandia", orgao: "Prefeitura de Moreilândia", local: "Sertão do Araripe", abrangencia: "sertao", situacao: "edital", vagas: "381 imediatas + cadastro de reserva", banca: "Consulpam", datas: "Inscrições reabertas até 28/12/2026 · provas pelo cronograma retificado da banca", oficial: [{ nome: "Edital nº 001/2026 (Consulpam)", url: "https://www.consulpam.com.br/index.php?menu=concursos&acao=ver&id=862" }] },
  { id: "camara-petrolandia", orgao: "Câmara Municipal de Petrolândia", local: "Sertão de Itaparica", abrangencia: "sertao", situacao: "previsto", vagas: "23", datas: "Novo edital esperado após o plano de cargos", oficial: [] },
  { id: "jatoba", orgao: "Prefeitura de Jatobá", local: "Sertão de Itaparica", abrangencia: "sertao", situacao: "previsto", datas: "Concurso previsto na LDO para 2027; sem banca nem vagas definidas", oficial: [] },
];

/** Orçamento federal de 2027: contexto geral, não é edital. */
export const orcamentoFederal2027 = "O Congresso aprovou em 17/12/2026 o Orçamento federal de 2027, com previsão de mais de 50 mil provimentos. Previsão no orçamento não garante edital.";
