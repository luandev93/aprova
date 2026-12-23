/**
 * Divide a teoria de uma aula em páginas e guarda onde o aluno parou.
 *
 * As páginas são cortadas só entre blocos (separados por linha em branco) e,
 * de preferência, antes de um título, para nunca partir um parágrafo, lista
 * ou tabela no meio. A divisão é determinística: o mesmo texto sempre rende as
 * mesmas páginas, então "página 3" continua sendo a mesma página ao voltar.
 */

/** Tamanho-alvo de uma página, em caracteres (≈ 1 a 2 telas). */
export const PAGE_TARGET = 6000;
/** Nunca passa disso sem cortar (corta no próximo limite de bloco). */
export const PAGE_MAX = 10000;

export type PageEntry = { title: string; level: number; page: number };
export type PagedLesson = { pages: string[]; toc: PageEntry[] };

const HEADING = /^\s{0,3}(#{1,6})\s+(.*\S)\s*$/;

function headingOf(block: string): { level: number; title: string } | null {
  const first = block.split("\n", 1)[0];
  const m = HEADING.exec(first);
  return m ? { level: m[1].length, title: m[2].replace(/[*_`]/g, "").trim() } : null;
}

export function paginateLesson(
  content: string,
  { title, target = PAGE_TARGET, max = PAGE_MAX }: { title?: string; target?: number; max?: number } = {},
): PagedLesson {
  const blocks = content.split(/\n\s*\n/).filter((b) => b.trim().length > 0);
  if (blocks.length === 0) return { pages: [content], toc: [] };

  const pages: string[][] = [[]];
  const sizes: number[] = [0];
  const toc: PageEntry[] = [];

  const startNewPage = () => {
    pages.push([]);
    sizes.push(0);
  };

  blocks.forEach((block) => {
    const heading = headingOf(block);
    const current = pages.length - 1;
    const size = sizes[current];
    // Título: corta antes dele quando a página já tem corpo suficiente. Títulos
    // mais altos (nível 3) cortam mais cedo que os mais baixos (4 e 5).
    if (heading && size > 0) {
      const threshold = heading.level <= 3 ? target * 0.55 : heading.level === 4 ? target * 0.8 : target;
      if (size >= threshold) startNewPage();
    }
    // Sem título à vista: só corta no limite máximo.
    else if (size > 0 && size + block.length > max) {
      startNewPage();
    }
    const at = pages.length - 1;
    pages[at].push(block);
    sizes[at] += block.length + 2;
    // O título da aula, repetido como 1º cabeçalho, já aparece acima do texto: fora do sumário.
    if (heading && heading.level <= 4 && heading.title !== title) toc.push({ title: heading.title, level: heading.level, page: at });
  });

  // Título órfão no fim de uma página passa para a seguinte.
  for (let p = 0; p < pages.length - 1; p += 1) {
    const last = pages[p][pages[p].length - 1];
    if (pages[p].length > 1 && headingOf(last)) {
      const moved = pages[p].pop() as string;
      pages[p + 1].unshift(moved);
      const entry = toc.find((e) => e.page === p && e.title === headingOf(moved)?.title);
      if (entry) entry.page = p + 1;
    }
  }

  return { pages: pages.map((blocksOfPage) => blocksOfPage.join("\n\n")), toc };
}

// ---- onde o aluno parou ----------------------------------------------------

export type ReadingPoint = { page: number; total: number };
export type ReadingMap = Record<string, ReadingPoint>;

export function loadReading(key: string | undefined): ReadingMap {
  if (!key || typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: ReadingMap = {};
    for (const [lessonId, value] of Object.entries(parsed as Record<string, unknown>)) {
      const point = value as ReadingPoint;
      if (point && Number.isInteger(point.page) && Number.isInteger(point.total) && point.page >= 0 && point.total >= 1) {
        out[lessonId] = { page: point.page, total: point.total };
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function saveReading(key: string | undefined, map: ReadingMap): void {
  if (!key || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(map));
  } catch {
    // Sem armazenamento: a página só é lembrada até fechar.
  }
}

/** Página a abrir: a guardada, limitada ao total atual (o texto pode ter mudado). */
export function resumePage(point: ReadingPoint | undefined, total: number): number {
  if (!point) return 0;
  return Math.min(Math.max(0, point.page), Math.max(0, total - 1));
}
