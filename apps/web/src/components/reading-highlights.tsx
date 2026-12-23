"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  addHighlight,
  fullTextOf,
  HIGHLIGHT_COLORS,
  loadHighlights,
  locate,
  makeHighlight,
  mergeHighlights,
  offsetsOfRange,
  overlapping,
  rangeFor,
  saveHighlights,
  textNodesOf,
  type HighlightColor,
  type StoredHighlight,
} from "@/lib/highlights";

type HighlightRegistry = { set(name: string, value: unknown): void; delete(name: string): void };
type HighlightCtor = new (...ranges: Range[]) => unknown;

/** Pintura sem mexer no DOM (CSS Custom Highlight API); null se o navegador não tem. */
function paintApi(): { registry: HighlightRegistry; Highlight: HighlightCtor } | null {
  const g = globalThis as unknown as { CSS?: { highlights?: HighlightRegistry }; Highlight?: HighlightCtor };
  if (!g.CSS?.highlights || !g.Highlight) return null;
  return { registry: g.CSS.highlights, Highlight: g.Highlight };
}

type Pending = { start: number; end: number; top: number; left: number; hitIds: string[]; host: HTMLElement };

/**
 * Marca-texto: o aluno seleciona um trecho da aula e escolhe uma cor. As marcas
 * ficam guardadas neste navegador, por aula. Marcar por cima de uma marca a
 * substitui; selecionar um trecho já marcado oferece "Remover".
 *
 * `storageKey` identifica a aula (e o aluno); `contentKey` muda quando o texto
 * da aula muda, para as marcas serem pintadas de novo.
 */
export function ReadingHighlights({
  storageKey,
  contentKey,
  initial,
  onSave,
  children,
}: {
  storageKey?: string;
  contentKey: string;
  /** Marcações vindas da conta: chegam depois da abertura e são mescladas com as locais. */
  initial?: StoredHighlight[];
  /** Chamado a cada mudança (marcar, remover, limpar) com a lista inteira da seção. */
  onSave?: (items: StoredHighlight[]) => void;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [stored, setStored] = useState<StoredHighlight[]>(() => loadHighlights(storageKey));
  // Depois de o aluno mexer nas marcações, a lista dele passa a valer (a da conta já foi absorvida).
  const [edited, setEdited] = useState(false);
  const list = useMemo(() => (initial && !edited ? mergeHighlights(initial, stored).merged : stored), [initial, edited, stored]);
  const [pending, setPending] = useState<Pending | null>(null);

  // As marcações da conta chegam depois de a seção abrir: o navegador guarda a cópia mesclada
  // e, se havia marcas só locais, a conta também recebe.
  useEffect(() => {
    if (!initial || edited) return;
    const { merged, localOnly } = mergeHighlights(initial, stored);
    saveHighlights(storageKey, merged);
    if (localOnly > 0) onSave?.(merged);
    // só quando as marcações da conta chegam
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  // Pinta as marcas: uma "Highlight" por cor, registrada com nome próprio desta instância.
  useEffect(() => {
    const api = paintApi();
    const el = root.current;
    if (!api || !el) return;
    const names = HIGHLIGHT_COLORS.map((color) => `sw-hl-${color.id}`);
    const nodes = textNodesOf(el);
    const text = fullTextOf(nodes);
    const byColor = new Map<HighlightColor, Range[]>();
    for (const item of list) {
      const where = locate(text, item);
      if (!where) continue;
      const range = rangeFor(nodes, where.start, where.end, el.ownerDocument);
      if (!range) continue;
      byColor.set(item.color, [...(byColor.get(item.color) ?? []), range]);
    }
    for (const color of HIGHLIGHT_COLORS) {
      const name = `sw-hl-${color.id}`;
      const ranges = byColor.get(color.id);
      if (ranges && ranges.length > 0) api.registry.set(name, new api.Highlight(...ranges));
      else api.registry.delete(name);
    }
    return () => {
      for (const name of names) api.registry.delete(name);
    };
  }, [list, contentKey]);

  // Mostra a barra de cores quando há texto selecionado dentro da aula.
  const readSelection = useCallback(() => {
    const el = root.current;
    const selection = el?.ownerDocument.getSelection();
    if (!el || !selection || selection.rangeCount === 0 || selection.isCollapsed) {
      setPending(null);
      return;
    }
    const range = selection.getRangeAt(0);
    // Não se marca texto dentro de um cartão de questão (o comentário muda ao responder).
    const inCard = (node: Node) => Boolean((node.nodeType === 1 ? (node as Element) : node.parentElement)?.closest("[data-hl-skip]"));
    if (inCard(range.startContainer) || inCard(range.endContainer)) {
      setPending(null);
      return;
    }
    const offsets = offsetsOfRange(el, range);
    if (!offsets) {
      setPending(null);
      return;
    }
    const text = fullTextOf(textNodesOf(el));
    const rect = range.getBoundingClientRect();
    const view = el.ownerDocument.defaultView;
    const width = view?.innerWidth ?? 1024;
    // No toque, o próprio navegador abre o menu dele (Copiar, Compartilhar…) logo ACIMA da seleção e
    // põe as alças de seleção logo abaixo: a nossa barra fica mais abaixo das alças, para as duas
    // não se sobreporem. No computador não há menu nativo: fica acima do trecho, como antes.
    const height = view?.innerHeight ?? 800;
    const touch = Boolean(view?.matchMedia?.("(pointer: coarse)").matches);
    let top: number;
    if (touch) {
      top = rect.bottom + 44;
      if (top > height - 64) top = Math.max(8, rect.top - 120); // sem espaço embaixo: bem acima do menu nativo
    } else {
      top = rect.top - 52 > 8 ? rect.top - 52 : rect.bottom + 10;
    }
    setPending({
      ...offsets,
      top,
      hitIds: overlapping(text, list, offsets.start, offsets.end).map((item) => item.id),
      host: el.ownerDocument.body,
      left: Math.min(Math.max(8, rect.left + rect.width / 2 - 110), Math.max(8, width - 232)),
    });
  }, [list]);

  useEffect(() => {
    const doc = root.current?.ownerDocument;
    if (!doc) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Espera a seleção assentar (arrastar o dedo/mouse dispara muitos eventos).
    const onChange = () => {
      clearTimeout(timer);
      timer = setTimeout(readSelection, 60);
    };
    doc.addEventListener("selectionchange", onChange);
    // Rolar a aula move o trecho: reposiciona a barra junto dele.
    doc.addEventListener("scroll", onChange, true);
    return () => {
      doc.removeEventListener("selectionchange", onChange);
      doc.removeEventListener("scroll", onChange, true);
      clearTimeout(timer);
    };
  }, [readSelection]);

  function commit(next: StoredHighlight[]) {
    setStored(next);
    setEdited(true);
    saveHighlights(storageKey, next);
    onSave?.(next);
  }

  function clearSelection() {
    root.current?.ownerDocument.getSelection()?.removeAllRanges();
    setPending(null);
  }

  function mark(color: HighlightColor) {
    const el = root.current;
    if (!el || !pending) return;
    const text = fullTextOf(textNodesOf(el));
    const created = makeHighlight(text, pending.start, pending.end, color);
    if (created) commit(addHighlight(text, list, created));
    clearSelection();
  }

  function remove() {
    if (!pending) return;
    commit(list.filter((item) => !pending.hitIds.includes(item.id)));
    clearSelection();
  }

  return (
    <div className="hl-root">
      {list.length > 0 && (
        <div className="hl-bar">
          <span>
            {list.length} {list.length === 1 ? "marcação" : "marcações"} nesta página
          </span>
          <button type="button" className="sw-link" onClick={() => commit([])}>
            Limpar marcações
          </button>
        </div>
      )}
      <div ref={root}>{children}</div>
      {pending &&
        // Fora da janela da aula: as janelas usam "container queries", que fazem
        // `position: fixed` valer em relação a elas e não à tela (a barra aparecia longe).
        createPortal(
          <div className="hl-toolbar" role="toolbar" aria-label="Marcar texto" style={{ top: pending.top, left: pending.left }} onMouseDown={(event) => event.preventDefault()}>
            {HIGHLIGHT_COLORS.map((color) => (
              <button key={color.id} type="button" className={`hl-swatch hl-swatch--${color.id}`} aria-label={`Marcar de ${color.label}`} title={`Marcar de ${color.label}`} onClick={() => mark(color.id)} />
            ))}
            {pending.hitIds.length > 0 && (
              <button type="button" className="hl-remove" onClick={remove}>
                Remover
              </button>
            )}
          </div>,
          pending.host,
        )}
    </div>
  );
}
