import type { StudyCourse } from "@/lib/student-api";

/**
 * Ordem do último edital da SEFAZ PE (Auditor Fiscal do Tesouro Estadual, 2022).
 * A prova de Conhecimentos Específicos valia peso 2 (80 questões); a de Gerais,
 * peso 1. O ranking abaixo usa as questões ponderadas de cada bloco do edital:
 * Legislação Tributária 25×2=50; Direito Tributário 20×2=40; Auditoria Fiscal
 * 15×2=30; Contabilidade Pública e Direito Financeiro 10×2=20; os blocos de
 * Conhecimentos Gerais 10×1=10, na ordem do edital. Nos blocos com mais de uma
 * disciplina no curso, a ordem interna segue o próprio edital.
 */
const SEFAZ_PE_2022_ORDER = [
  "Legislação Tributária I",
  "Legislação Tributária II",
  "Direito Tributário",
  "Auditoria Fiscal",
  "Contabilidade Pública",
  "Direito Financeiro",
  "Português",
  "Raciocínio Lógico Matemático",
  "Estatística",
  "Direito Constitucional",
  "Direito Administrativo",
  "Direito Empresarial",
  "Direito Penal",
  "Direito Civil",
  "Contabilidade Geral — Parte 1",
  "Contabilidade Geral — Parte 2",
  "Contabilidade de Custos",
  "Tecnologia da Informação",
  "Economia e Finanças Públicas",
] as const;

const RANK = new Map<string, number>(SEFAZ_PE_2022_ORDER.map((title, index) => [title, index]));

/** Só mexe no curso SEFAZ PE; os outros cursos preservam a ordem que veio da API. */
export function orderSefazPeSubjects<T extends Pick<StudyCourse["subjects"][number], "title">>(
  slug: string | undefined,
  subjects: T[],
): T[] {
  if (slug !== "sefaz-pe-auditor-fiscal-2026") return subjects;
  return [...subjects].sort((a, b) => {
    const ra = RANK.get(a.title);
    const rb = RANK.get(b.title);
    if (ra === undefined && rb === undefined) return 0;
    if (ra === undefined) return 1;
    if (rb === undefined) return -1;
    return ra - rb;
  });
}
