/** Published course list supplied by the owner in the admin screenshot (2026-10-06).
 * Public merchandising metadata; it never grants access or supplies billing prices.
 */
export const PMPE_PREPARATION_SLUG = "pmpe-qom-clinica-geral-2026";
export type PublicPreparation = {
  slug: string; title: string; location: string; area: string; description: string;
  /** Banca organizadora. O curso é nomeado por cargo + banca, nunca pela cidade. */
  board?: string;
  edition: string; listed: boolean; salesStatus: "open" | "closed";
};
// Historical routes are retained independently of promotion and new sales.
const preparationRecords: (Omit<PublicPreparation, "edition" | "listed" | "salesStatus"> & Partial<Pick<PublicPreparation, "edition" | "listed" | "salesStatus">>)[] = [
  { slug: PMPE_PREPARATION_SLUG, title: "Oficial Médico — Clínica Geral (PMPE)", location: "Pernambuco", area: "Saúde · PMPE", board: "Instituto AOCP", edition: "2026/2027", description: "Preparação para Médico QOM, cargo 402, com aulas e questões Harrison's 20th conforme a publicação do curso e a liberação administrativa do acesso. Consulte a oferta e os conteúdos liberados para sua matrícula." },
  { slug: "auxiliar-administrativo-trindade-pe-2026", title: "Auxiliar Administrativo", location: "Trindade/PE", board: "Instituto IGEDUC", area: "Administrativo", description: "Organize sua preparação para o cargo de Auxiliar Administrativo, com estudo por matéria e prática de questões." },
  { slug: "medico-plantonista-exu-pe-2026", title: "Médico Plantonista", location: "Exu/PE", area: "Saúde", listed: false, salesStatus: "closed", description: "Comercialização encerrada após a prova. Alunos já matriculados podem acessar seus estudos conforme os direitos e prazos de acesso existentes." },
  { slug: "farmaceutico-trindade-pe-2026", title: "Farmacêutico", location: "Trindade/PE", board: "Instituto IGEDUC", area: "Saúde", description: "Estude para o cargo de Farmacêutico com aulas por matéria, questões e acompanhamento de progresso." },
  { slug: "guarda-civil-municipal-trindade-pe-2026", title: "Guarda Civil Municipal", location: "Trindade/PE", board: "Instituto IGEDUC", area: "Segurança", description: "Preparação para Guarda Civil Municipal com uma rotina de conteúdo, prática e revisão." },
  { slug: "professor-ensino-infantil-trindade-pe-2026", title: "Professor do Ensino Infantil", location: "Trindade/PE", board: "Instituto IGEDUC", area: "Educação", description: "Preparação para Creche e Educação Infantil, organizada em matérias para orientar o estudo." },
  { slug: "tecnico-enfermagem-trindade-pe-2026", title: "Técnico de Enfermagem", location: "Trindade/PE", board: "Instituto IGEDUC", area: "Saúde", description: "Prepare-se para Técnico de Enfermagem com estudo orientado e prática acompanhada de explicações." },
  { slug: "professor-i-anos-iniciais-trindade-pe-2026", title: "Professor I dos Anos Iniciais", location: "Trindade/PE", board: "Instituto IGEDUC", area: "Educação", description: "Preparação para o cargo de Professor I, do 1º ao 5º ano, com conteúdo organizado por matéria." },
  { slug: "enfermeiro-trindade-pe-2026", title: "Enfermeiro", location: "Trindade/PE", board: "Instituto IGEDUC", area: "Saúde", description: "Direcione sua preparação para Enfermeiro com aulas, questões e acompanhamento da evolução." },
  { slug: "agente-endemias-trindade-pe-2026", title: "Agente de Combate às Endemias", location: "Trindade/PE", board: "Instituto IGEDUC", area: "Saúde", description: "Preparação para Agente de Combate às Endemias com uma sequência de estudo e prática por matéria." },
  { slug: "acs-trindade-pe-2026", title: "Agente Comunitário de Saúde (ACS)", location: "Várias bancas", area: "Saúde", description: "Estude para ACS com questões de provas anteriores de várias bancas, comentadas como uma aula, e acompanhamento de progresso." },
];
export const publicPreparations: PublicPreparation[] = preparationRecords.map(course => ({ ...course, edition: course.edition ?? "2026", listed: course.listed ?? true, salesStatus: course.salesStatus ?? "open" }));
/** Rótulo público do curso: a banca; a cidade só aparece se a banca não estiver cadastrada. */
export const preparationBoardLabel = (course: PublicPreparation) => course.board ? `Banca ${course.board}` : course.location;
export const listedPreparations = publicPreparations.filter(course => course.listed && course.salesStatus === "open");
export const preparationContact = (course: PublicPreparation) => "https://wa.me/5587992017029?text=" + encodeURIComponent(`Olá! Quero saber as condições de acesso ao preparatório ${course.title} (${preparationBoardLabel(course)}) ${course.edition} no APROVADO.`);
