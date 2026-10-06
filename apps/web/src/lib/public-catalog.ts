/** Published course list supplied by the owner in the admin screenshot (2026-10-06).
 * Public merchandising metadata; it never grants access or supplies billing prices.
 */
export const publicPreparations = [
  { slug: "auxiliar-administrativo-trindade-pe-2026", title: "Auxiliar Administrativo", location: "Trindade/PE", area: "Administrativo", description: "Organize sua preparação para o cargo de Auxiliar Administrativo, com estudo por matéria e prática de questões." },
  { slug: "medico-plantonista-exu-pe-2026", title: "Médico Plantonista", location: "Exu/PE", area: "Saúde", description: "Preparação direcionada ao cargo de Médico Plantonista, com conteúdo organizado para estudo e revisão." },
  { slug: "farmaceutico-trindade-pe-2026", title: "Farmacêutico", location: "Trindade/PE", area: "Saúde", description: "Estude para o cargo de Farmacêutico com aulas por matéria, questões e acompanhamento de progresso." },
  { slug: "guarda-civil-municipal-trindade-pe-2026", title: "Guarda Civil Municipal", location: "Trindade/PE", area: "Segurança", description: "Preparação para Guarda Civil Municipal com uma rotina de conteúdo, prática e revisão." },
  { slug: "professor-ensino-infantil-trindade-pe-2026", title: "Professor do Ensino Infantil", location: "Trindade/PE", area: "Educação", description: "Preparação para Creche e Educação Infantil, organizada em matérias para orientar o estudo." },
  { slug: "tecnico-enfermagem-trindade-pe-2026", title: "Técnico de Enfermagem", location: "Trindade/PE", area: "Saúde", description: "Prepare-se para Técnico de Enfermagem com estudo orientado e prática acompanhada de explicações." },
  { slug: "professor-i-anos-iniciais-trindade-pe-2026", title: "Professor I dos Anos Iniciais", location: "Trindade/PE", area: "Educação", description: "Preparação para o cargo de Professor I, do 1º ao 5º ano, com conteúdo organizado por matéria." },
  { slug: "enfermeiro-trindade-pe-2026", title: "Enfermeiro", location: "Trindade/PE", area: "Saúde", description: "Direcione sua preparação para Enfermeiro com aulas, questões e acompanhamento da evolução." },
  { slug: "agente-endemias-trindade-pe-2026", title: "Agente de Combate às Endemias", location: "Trindade/PE", area: "Saúde", description: "Preparação para Agente de Combate às Endemias com uma sequência de estudo e prática por matéria." },
  { slug: "acs-trindade-pe-2026", title: "Agente Comunitário de Saúde (ACS)", location: "Trindade/PE", area: "Saúde", description: "Estude para ACS com conteúdo organizado, questões comentadas e acompanhamento de progresso." },
] as const;
export type PublicPreparation = (typeof publicPreparations)[number];
export const preparationContact = (course: PublicPreparation) => "https://wa.me/5587992017029?text=" + encodeURIComponent(`Olá! Quero saber o valor e as condições de acesso ao preparatório ${course.title} — ${course.location} 2026 no APROVA.`);
