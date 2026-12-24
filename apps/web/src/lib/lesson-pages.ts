/**
 * Divide a teoria de uma aula em SEÇÕES (uma por vez na tela) e guarda onde o
 * aluno parou e o que já leu.
 *
 * Uma seção começa num título da aula e vai até o próximo. Seção muito curta
 * se junta à seguinte (não vira tela de uma linha); seção muito longa é
 * partida entre parágrafos. Nunca se corta no meio de um parágrafo, lista ou
 * tabela. A divisão é determinística: o mesmo texto rende sempre as mesmas
 * seções, então "seção 3" continua sendo a mesma ao voltar.
 */

/** Tamanho-alvo de uma seção, em caracteres (≈ 1 a 2 telas de leitura). */
export const SECTION_TARGET = 1500;
/** Passando disso, parte a seção no próximo limite de parágrafo. */
export const SECTION_MAX = 2600;
/** Velocidade de leitura usada na estimativa de minutos (caracteres por minuto). */
const CHARS_PER_MINUTE = 1100;

export type Section = {
  /** Título mostrado (o do primeiro título da seção). */
  title: string;
  /** Título do grupo (título de nível 1–3 a que a seção pertence). */
  group: string;
  /** Número do grupo, na ordem; seções vizinhas do mesmo grupo repetem o número. */
  groupIndex: number;
  /** Markdown da seção, sem o título principal (a tela o mostra como cabeçalho). */
  body: string;
  chars: number;
  minutes: number;
  /** Continuação de uma seção partida por tamanho ("… (cont.)"). */
  cont: boolean;
  /** Nível do título que abriu a seção (2–5); 0 quando veio de texto sem título. */
  level: number;
};

import { markerKey } from "@/lib/question-markers";

/** Um cartão de questão ocupa ~2 telas curtas: pesa como este tanto de texto. */
export const CARD_WEIGHT = 1000;
const HEADING = /^\s{0,3}(#{1,6})\s+(.*\S)\s*$/;

function weightOf(block: string): number {
  return markerKey(block) ? CARD_WEIGHT : block.length;
}

function headingOf(block: string): { level: number; title: string } | null {
  const m = HEADING.exec(block);
  return m ? { level: m[1].length, title: clean(m[2]) } : null;
}

/**
 * Blocos de texto, com cada título como bloco próprio. O material às vezes
 * escreve "#### Título" e o texto na linha seguinte, sem linha em branco.
 */
function toBlocks(content: string): string[] {
  const out: string[] = [];
  for (const chunk of content.split(/\n\s*\n/)) {
    let pending: string[] = [];
    const flush = () => {
      if (pending.length) out.push(pending.join("\n"));
      pending = [];
    };
    for (const line of chunk.split("\n")) {
      if (!line.trim()) continue;
      if (HEADING.test(line) || markerKey(line)) {
        flush();
        out.push(line.trim());
      } else pending.push(line);
    }
    flush();
  }
  return out;
}

function clean(text: string): string {
  return text.replace(/[*_`]/g, "").trim();
}

type Draft = { title: string; group: string; groupIndex: number; blocks: string[]; size: number; cont: boolean; level: number };

// O material de Legislação Tributária veio de tabelas/diagramas e usa títulos de
// células ("Sim", "Não", "Local", "Destinatário"...) como se fossem seções. Nada
// disso deve virar menu. O texto continua no corpo (como rótulo em negrito); o
// menu recebe só as seções de verdade, sem repetições.
const LEGISLACAO_SPURIOUS = new Set([
  "local", "ai", "aa", "mercadorias", "irregular", "máquinas, documentos e livros",
  "ipva", "rmit", "material", "espacial", "sim", "não", "concomitante", "diferimento",
  "destinatário", "remetente", "destinatário não contribuinte do", "quóruns", "prazo ato",
  "1/3 de cada região", "ministro da fazenda 90 dias arquivamento declaração de infração",
  "que não tenham similiar nacional", "icms será não- cumulativo poderá ser seletivo",
  "gás natural", "comunicação não onerosa", "pós ec 87", "agendas", "documentos",
  "aa, ai e al sem penalidades", "que se tornar definitiva decisão que reforme ou anule decisão condenatória",
  "destaque a maior credita-se pelo valor correto", "documentos fiscais", "nfc-e",
  "cooperativa de produtor", "valor igual ou superior a r$ 5.000", "pode-se parcelar em até 8 vezes",
  "incorporado", "requerido no prazo", "fg dos 2 impostos",
]);
const LEGISLACAO_RENAMES = new Map([
  ["início do pat voluntário consulta", "Início do PAT voluntário e consulta"],
  ["4. dos órgão de julgamento", "4. DOS ÓRGÃOS DE JULGAMENTO"],
  ["fato gerador icms", "Fato gerador do ICMS"],
  ["início da ação fiscal", "Início da ação fiscal"],
  ["consulta ineficaz", "Consulta ineficaz"],
  ["sujeito passivo contribuinte", "Sujeito passivo contribuinte"],
  ["responsável", "Responsável tributário"],
  ["bc ipva", "Base de cálculo do IPVA"],
  ["reduções de bc", "Reduções da base de cálculo"],
  ["isenções de mobilidade", "Isenções de mobilidade"],
]);

function baseSectionTitle(title: string): string {
  return title.replace(/ \(cont\.\)$/, "").trim();
}

function cleanLegislacaoSections(sections: Section[]): Section[] {
  const out: Section[] = [];
  const seen = new Set<string>();
  for (const section of sections) {
    const base = baseSectionTitle(section.title);
    const key = base.toLocaleLowerCase("pt-BR");
    const title = LEGISLACAO_RENAMES.get(key) ?? base;
    // Em h5, só numeração de seção (2.1, 4.3...) é título de verdade; o resto é célula de tabela.
    const h5Cell = section.level === 5 && !/^\d+(?:\.\d+)+/.test(base);
    const spurious = LEGISLACAO_SPURIOUS.has(key) || h5Cell;
    const duplicate = !section.cont && seen.has(key);
    if (spurious || duplicate) {
      // O título da célula vira rótulo comum; o corpo não se perde.
      const label = section.cont ? "" : `**${title}**`;
      const body = [label, section.body].filter(Boolean).join("\n\n");
      const chars = section.chars + (label ? label.length : 0);
      if (out.length > 0) {
        const previous = out[out.length - 1];
        previous.body = [previous.body, body].filter(Boolean).join("\n\n");
        previous.chars += chars;
        previous.minutes = Math.max(1, Math.round(previous.chars / CHARS_PER_MINUTE));
      } else {
        out.push({ ...section, title: "Introdução", body, chars, minutes: Math.max(1, Math.round(chars / CHARS_PER_MINUTE)), cont: false });
      }
      continue;
    }
    if (!section.cont) seen.add(key);
    out.push({ ...section, title: section.cont ? `${title} (cont.)` : title });
  }
  return out;
}

export function sectionize(
  content: string,
  { title, target = SECTION_TARGET, max = SECTION_MAX, legislacao = false, splitAtHeadings = false }: { title?: string; target?: number; max?: number; legislacao?: boolean; splitAtHeadings?: boolean } = {},
): Section[] {
  const blocks = toBlocks(content);
  const drafts: Draft[] = [];
  let group = "Introdução";
  let groupIndex = 0;
  let current = null as Draft | null;
  let skippedLessonTitle = false;

  const open = (sectionTitle: string, cont: boolean, level: number): Draft => {
    const draft: Draft = { title: sectionTitle, group, groupIndex, blocks: [], size: 0, cont, level };
    drafts.push(draft);
    return draft;
  };

  for (const block of blocks) {
    const heading = headingOf(block);

    // O título da aula, repetido como 1º cabeçalho, já está no seletor: fora.
    if (heading && !skippedLessonTitle && !current && title && heading.title === clean(title)) {
      skippedLessonTitle = true;
      continue;
    }

    if (heading && heading.level <= 5) {
      const threshold = splitAtHeadings ? 0 : heading.level <= 3 ? 500 : heading.level === 4 ? target * 0.7 : target;
      if (!current || current.size >= threshold) {
        if (heading.level <= 3) {
          if (current) groupIndex += 1;
          group = heading.title;
        }
        current = open(heading.title, false, heading.level);
      }
      current.blocks.push(block);
      continue;
    }

    let draft: Draft = current ?? (current = open(title ? clean(title) : "Introdução", false, 0));
    const weight = weightOf(block);
    if (draft.size > 0 && draft.size + weight > max) {
      // Partir por tamanho. Um título que ficou no fim da seção vai para a nova.
      const last = draft.blocks[draft.blocks.length - 1];
      const orphan = draft.blocks.length > 1 && headingOf(last) ? draft.blocks.pop() : undefined;
      const orphanHeading = orphan ? headingOf(orphan) : null;
      draft = open(orphanHeading ? orphanHeading.title : draft.title, !orphanHeading, orphanHeading ? orphanHeading.level : draft.level);
      current = draft;
      if (orphan) draft.blocks.push(orphan);
    }
    draft.blocks.push(block);
    draft.size += weight;
  }

  // Última seção sem corpo (só um título): anexa à anterior.
  if (drafts.length > 1 && drafts[drafts.length - 1].size === 0) {
    const tail = drafts.pop() as Draft;
    drafts[drafts.length - 1].blocks.push(...tail.blocks);
  }
  if (drafts.length === 0) drafts.push({ title: title ? clean(title) : "Aula", group, groupIndex: 0, blocks: [], size: 0, cont: false, level: 0 });

  const sections = drafts.map((draft) => {
    // O título principal vira cabeçalho da tela: sai do corpo.
    const first = draft.blocks[0];
    const firstHeading = first ? headingOf(first) : null;
    const rest = firstHeading && firstHeading.title === draft.title && !draft.cont ? draft.blocks.slice(1) : draft.blocks;
    const body = rest.join("\n\n");
    const chars = rest.reduce((sum, block) => sum + (headingOf(block) ? 0 : weightOf(block)), 0);
    return {
      title: draft.cont ? `${draft.title} (cont.)` : draft.title,
      group: draft.group,
      groupIndex: draft.groupIndex,
      body,
      chars,
      minutes: Math.max(1, Math.round(chars / CHARS_PER_MINUTE)),
      cont: draft.cont,
      level: draft.level,
    };
  });
  return legislacao ? cleanLegislacaoSections(sections) : sections;
}

/** Grupos do trilho: seções consecutivas do mesmo grupo. */
export type RailGroup = { index: number; title: string; sections: number[] };

export function groupSections(sections: Section[]): RailGroup[] {
  const groups: RailGroup[] = [];
  sections.forEach((section, position) => {
    const last = groups[groups.length - 1];
    if (last && last.index === section.groupIndex) last.sections.push(position);
    else groups.push({ index: section.groupIndex, title: section.group, sections: [position] });
  });
  return groups;
}

// ---- onde o aluno parou e o que já leu --------------------------------------

export type ReadingPoint = { section: number; total: number; read: number[] };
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
      const point = value as Partial<ReadingPoint> | null;
      if (
        point && Number.isInteger(point.section) && Number.isInteger(point.total) &&
        (point.section as number) >= 0 && (point.total as number) >= 1 && Array.isArray(point.read)
      ) {
        out[lessonId] = {
          section: point.section as number,
          total: point.total as number,
          read: point.read.filter((n): n is number => Number.isInteger(n) && n >= 0),
        };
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
    // Sem armazenamento: o ponto só é lembrado até fechar a página.
  }
}

/** Seção a abrir: a guardada, limitada ao total atual (o texto pode ter mudado). */
export function resumeSection(point: ReadingPoint | undefined, total: number): number {
  if (!point) return 0;
  return Math.min(Math.max(0, point.section), Math.max(0, total - 1));
}

/** Seções lidas que ainda existem no texto atual. */
export function readSet(point: ReadingPoint | undefined, total: number): Set<number> {
  return new Set((point?.read ?? []).filter((n) => n < total));
}
