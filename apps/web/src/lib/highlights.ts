/**
 * Marca-texto da aula: lógica pura (sem React) para guardar e reencontrar
 * trechos marcados pelo aluno.
 *
 * Cada marca guarda o trecho exato, o contexto ao redor e a posição. Para
 * mostrar, o trecho é reencontrado no texto atual da aula: se a posição
 * guardada ainda bate, usa-se ela; senão procura-se o trecho e escolhe-se a
 * ocorrência cujo contexto mais se parece. Assim a marca sobrevive a pequenas
 * mudanças no texto da aula, e some (em vez de marcar o lugar errado) se o
 * trecho deixar de existir.
 */

export type HighlightColor = "yellow" | "green" | "pink";
export const HIGHLIGHT_COLORS: { id: HighlightColor; label: string }[] = [
  { id: "yellow", label: "amarelo" },
  { id: "green", label: "verde" },
  { id: "pink", label: "rosa" },
];

export type StoredHighlight = {
  id: string;
  color: HighlightColor;
  /** Trecho marcado, como aparece no texto. */
  quote: string;
  /** Até CONTEXT caracteres antes e depois, para desambiguar repetições. */
  prefix: string;
  suffix: string;
  /** Posição do início no texto da aula quando foi marcado. */
  start: number;
};

const CONTEXT = 32;
export const MAX_QUOTE = 1500;
const MAX_PER_LESSON = 400;

export function highlightsStorageKey(prefix: string, lessonId: string): string {
  return `${prefix}:${lessonId}`;
}

function isColor(value: unknown): value is HighlightColor {
  return value === "yellow" || value === "green" || value === "pink";
}

export function loadHighlights(key: string | undefined): StoredHighlight[] {
  if (!key || typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out: StoredHighlight[] = [];
    for (const item of parsed) {
      if (
        item && typeof item === "object" &&
        typeof (item as StoredHighlight).id === "string" &&
        isColor((item as StoredHighlight).color) &&
        typeof (item as StoredHighlight).quote === "string" &&
        (item as StoredHighlight).quote.length > 0 &&
        typeof (item as StoredHighlight).prefix === "string" &&
        typeof (item as StoredHighlight).suffix === "string" &&
        Number.isFinite((item as StoredHighlight).start)
      ) {
        out.push(item as StoredHighlight);
      }
    }
    return out.slice(0, MAX_PER_LESSON);
  } catch {
    return [];
  }
}

export function saveHighlights(key: string | undefined, list: StoredHighlight[]): void {
  if (!key || typeof window === "undefined") return;
  try {
    if (list.length === 0) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(list.slice(0, MAX_PER_LESSON)));
  } catch {
    // Sem armazenamento (modo privado/cota): a marcação só vale até fechar a página.
  }
}

/** Todos os nós de texto sob a raiz, na ordem do documento. */
export function textNodesOf(root: Node): Text[] {
  const doc = root.ownerDocument ?? (root as Document);
  const walker = doc.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
  const nodes: Text[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) nodes.push(node as Text);
  return nodes;
}

export function fullTextOf(nodes: Text[]): string {
  let text = "";
  for (const node of nodes) text += node.data;
  return text;
}

/** Posição (em caracteres) de um ponto do DOM dentro do texto da raiz. */
function offsetOfPoint(root: Node, container: Node, offset: number): number {
  const doc = root.ownerDocument as Document;
  const range = doc.createRange();
  range.selectNodeContents(root);
  range.setEnd(container, offset);
  return range.toString().length;
}

/** Início e fim, em caracteres, de um Range que está dentro da raiz. */
export function offsetsOfRange(root: Node, range: Range): { start: number; end: number } | null {
  if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) return null;
  const start = offsetOfPoint(root, range.startContainer, range.startOffset);
  const end = offsetOfPoint(root, range.endContainer, range.endOffset);
  return end > start ? { start, end } : null;
}

let counter = 0;
function newId(): string {
  counter += 1;
  return `h${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** Cria a marca para [start, end) do texto, sem espaços nas pontas. */
export function makeHighlight(text: string, start: number, end: number, color: HighlightColor): StoredHighlight | null {
  let s = Math.max(0, start);
  let e = Math.min(text.length, end);
  while (s < e && /\s/.test(text[s])) s += 1;
  while (e > s && /\s/.test(text[e - 1])) e -= 1;
  if (e <= s || e - s > MAX_QUOTE) return null;
  return {
    id: newId(),
    color,
    quote: text.slice(s, e),
    prefix: text.slice(Math.max(0, s - CONTEXT), s),
    suffix: text.slice(e, e + CONTEXT),
    start: s,
  };
}

function commonSuffixLength(a: string, b: string): number {
  let n = 0;
  while (n < a.length && n < b.length && a[a.length - 1 - n] === b[b.length - 1 - n]) n += 1;
  return n;
}

function commonPrefixLength(a: string, b: string): number {
  let n = 0;
  while (n < a.length && n < b.length && a[n] === b[n]) n += 1;
  return n;
}

/** Onde a marca está no texto de agora; null se o trecho não existe mais. */
export function locate(text: string, h: StoredHighlight): { start: number; end: number } | null {
  if (text.startsWith(h.quote, h.start)) {
    // Posição guardada ainda bate; só conferimos o contexto para não aceitar
    // um trecho igual que passou a ocupar o lugar.
    const before = text.slice(Math.max(0, h.start - h.prefix.length), h.start);
    if (before === h.prefix) return { start: h.start, end: h.start + h.quote.length };
  }
  let best: { start: number; score: number } | null = null;
  for (let at = text.indexOf(h.quote); at !== -1; at = text.indexOf(h.quote, at + 1)) {
    const score =
      commonSuffixLength(text.slice(Math.max(0, at - h.prefix.length), at), h.prefix) +
      commonPrefixLength(text.slice(at + h.quote.length, at + h.quote.length + h.suffix.length), h.suffix);
    if (!best || score > best.score || (score === best.score && Math.abs(at - h.start) < Math.abs(best.start - h.start))) {
      best = { start: at, score };
    }
  }
  return best ? { start: best.start, end: best.start + h.quote.length } : null;
}

/** Range do DOM para [start, end) do texto concatenado dos nós. */
export function rangeFor(nodes: Text[], start: number, end: number, doc: Document): Range | null {
  let position = 0;
  let startNode: Text | null = null;
  let startOffset = 0;
  let endNode: Text | null = null;
  let endOffset = 0;
  for (const node of nodes) {
    const length = node.data.length;
    if (!startNode && start < position + length) {
      startNode = node;
      startOffset = start - position;
    }
    if (end <= position + length) {
      endNode = node;
      endOffset = end - position;
      break;
    }
    position += length;
  }
  if (!startNode || !endNode) return null;
  const range = doc.createRange();
  range.setStart(startNode, startOffset);
  range.setEnd(endNode, endOffset);
  return range;
}

/** Adiciona a marca; marcas que ela cobre em parte são substituídas por ela. */
export function addHighlight(text: string, list: StoredHighlight[], created: StoredHighlight): StoredHighlight[] {
  const at = locate(text, created) ?? { start: created.start, end: created.start + created.quote.length };
  const kept = list.filter((h) => {
    const where = locate(text, h);
    return !where || where.end <= at.start || where.start >= at.end;
  });
  return [...kept, created].slice(-MAX_PER_LESSON);
}

/** Marcas que se sobrepõem ao trecho [start, end). */
export function overlapping(text: string, list: StoredHighlight[], start: number, end: number): StoredHighlight[] {
  return list.filter((h) => {
    const where = locate(text, h);
    return where !== null && where.start < end && where.end > start;
  });
}

/** Seções de uma aula que têm marcações guardadas neste navegador (chave `<prefixo>:<aula>:s<seção>`). */
export function localHighlightSections(keyPrefix: string, lessonId: string): number[] {
  if (typeof window === "undefined") return [];
  const base = `${highlightsStorageKey(keyPrefix, lessonId)}:s`;
  const sections: number[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(base)) {
        const n = Number(key.slice(base.length));
        if (Number.isInteger(n) && n >= 0) sections.push(n);
      }
    }
  } catch {
    return [];
  }
  return sections.sort((a, b) => a - b);
}

/** Une as marcações do servidor com as locais: o servidor manda, e o que só existe aqui é mantido. */
export function mergeHighlights(remote: StoredHighlight[], local: StoredHighlight[]): { merged: StoredHighlight[]; localOnly: number } {
  const ids = new Set(remote.map((item) => item.id));
  const extra = local.filter((item) => !ids.has(item.id));
  return { merged: [...remote, ...extra].slice(0, MAX_PER_LESSON), localOnly: extra.length };
}
