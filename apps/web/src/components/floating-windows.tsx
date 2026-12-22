"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

export type FloatingWindowItem = {
  id: string;
  title: string;
  eyebrow?: string;
  content: ReactNode;
};

type Geometry = { x: number; y: number; maximized: boolean; minimized: boolean };

const CASCADE_STEP = 34;
const CASCADE_SLOTS = 7;
const MIN_VISIBLE = 140;

function cascadeGeometry(slot: number): Geometry {
  const index = slot % CASCADE_SLOTS;
  return { x: 72 + index * CASCADE_STEP, y: 84 + index * CASCADE_STEP, maximized: false, minimized: false };
}

/**
 * Janelas flutuantes para abrir várias disciplinas ao mesmo tempo.
 *
 * - `order` é a ordem de empilhamento: o último id fica na frente.
 * - Cada janela abre em cascata, pode ser arrastada pela barra de título,
 *   minimizada (vira atalho na barra de tarefas), maximizada e fechada.
 * - Em telas pequenas cada janela ocupa a tela toda; a barra de tarefas
 *   alterna entre as abertas.
 */
export function FloatingWindows({
  items,
  order,
  onFocus,
  onClose,
  focusRequest,
  homeLabel = "Disciplinas",
}: {
  items: FloatingWindowItem[];
  order: string[];
  onFocus: (id: string) => void;
  onClose: (id: string) => void;
  /** Pedido externo (ex.: clique no card) para trazer uma janela, mesmo minimizada, para a frente. */
  focusRequest?: { id: string; nonce: number } | null;
  /** Texto do atalho que minimiza tudo e mostra a página por trás. */
  homeLabel?: string;
}) {
  const [geometry, setGeometry] = useState<Record<string, Geometry>>({});
  const [opened, setOpened] = useState(0);
  const drag = useRef<{ id: string; startX: number; startY: number; originX: number; originY: number } | null>(null);

  // Janela nova entra em cascata e janela fechada esquece a posição;
  // derivado durante a renderização.
  const openIds = new Set(items.map((item) => item.id));
  const missing = items.filter((item) => !geometry[item.id]);
  const stale = Object.keys(geometry).filter((id) => !openIds.has(id));
  if (missing.length > 0 || stale.length > 0) {
    setGeometry((previous) => {
      const next = { ...previous };
      for (const id of stale) delete next[id];
      missing.forEach((item, offset) => {
        next[item.id] = cascadeGeometry(opened + offset);
      });
      return next;
    });
    if (missing.length > 0) setOpened((count) => count + missing.length);
  }

  const [seenNonce, setSeenNonce] = useState(0);
  if (focusRequest && focusRequest.nonce !== seenNonce) {
    setSeenNonce(focusRequest.nonce);
    if (geometry[focusRequest.id]?.minimized) {
      setGeometry((previous) => ({ ...previous, [focusRequest.id]: { ...previous[focusRequest.id], minimized: false } }));
    }
  }

  const byId = new Map(items.map((item) => [item.id, item]));
  const stack = order.filter((id) => byId.has(id));
  const visibleStack = stack.filter((id) => !geometry[id]?.minimized);
  const topId = visibleStack[visibleStack.length - 1];

  useEffect(() => {
    if (!topId) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose(topId);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [topId, onClose]);

  if (stack.length === 0 || typeof document === "undefined") return null;

  function patch(id: string, change: Partial<Geometry>) {
    setGeometry((previous) => ({ ...previous, [id]: { ...(previous[id] ?? cascadeGeometry(0)), ...change } }));
  }

  function minimizeAll() {
    setGeometry((previous) => {
      const next = { ...previous };
      for (const id of Object.keys(next)) next[id] = { ...next[id], minimized: true };
      return next;
    });
  }

  function bringToFront(id: string) {
    if (geometry[id]?.minimized) patch(id, { minimized: false });
    if (stack[stack.length - 1] !== id) onFocus(id);
  }

  function startDrag(event: ReactPointerEvent<HTMLDivElement>, id: string) {
    if ((event.target as HTMLElement).closest("button")) return;
    const current = geometry[id];
    if (!current || current.maximized) return;
    drag.current = { id, startX: event.clientX, startY: event.clientY, originX: current.x, originY: current.y };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    bringToFront(id);
  }

  function moveDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state) return;
    const maxX = Math.max(0, window.innerWidth - MIN_VISIBLE);
    const maxY = Math.max(0, window.innerHeight - 96);
    const x = Math.min(maxX, Math.max(MIN_VISIBLE - window.innerWidth, state.originX + event.clientX - state.startX));
    const y = Math.min(maxY, Math.max(0, state.originY + event.clientY - state.startY));
    patch(state.id, { x, y });
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    drag.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  }

  return createPortal(
    <div className="fw-root">
      {stack.map((id, index) => {
        const item = byId.get(id)!;
        const geo = geometry[id] ?? cascadeGeometry(0);
        const isTop = id === topId;
        const classes = ["fw-window"];
        if (isTop) classes.push("is-top");
        if (geo.maximized) classes.push("is-max");
        if (geo.minimized) classes.push("is-min");
        return (
          <section
            key={id}
            className={classes.join(" ")}
            role="dialog"
            aria-label={item.title}
            style={{ "--fw-x": `${geo.x}px`, "--fw-y": `${geo.y}px`, zIndex: 900 + index } as CSSProperties}
            onPointerDownCapture={() => {
              if (!isTop) bringToFront(id);
            }}
          >
            <div
              className="fw-window__bar"
              onPointerDown={(event) => startDrag(event, id)}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onDoubleClick={() => patch(id, { maximized: !geo.maximized })}
            >
              <div className="fw-window__title">
                {item.eyebrow && <span className="fw-window__eyebrow">{item.eyebrow}</span>}
                <h2>{item.title}</h2>
              </div>
              <div className="fw-window__controls">
                <button type="button" onClick={() => patch(id, { minimized: true })} aria-label={`Minimizar ${item.title}`} title="Minimizar">
                  –
                </button>
                <button
                  type="button"
                  className="fw-window__max"
                  onClick={() => patch(id, { maximized: !geo.maximized })}
                  aria-label={geo.maximized ? `Restaurar ${item.title}` : `Maximizar ${item.title}`}
                  title={geo.maximized ? "Restaurar" : "Maximizar"}
                >
                  {geo.maximized ? "❐" : "□"}
                </button>
                <button type="button" className="fw-window__close" onClick={() => onClose(id)} aria-label={`Fechar ${item.title}`} title="Fechar">
                  ×
                </button>
              </div>
            </div>
            <div className="fw-window__body">{item.content}</div>
          </section>
        );
      })}

      <nav className="fw-taskbar" aria-label="Janelas abertas">
        <button type="button" className="fw-chip fw-chip--home" onClick={minimizeAll} title="Minimizar tudo e mostrar a lista de disciplinas">
          <span aria-hidden="true">▦</span>
          <span className="fw-chip__label">{homeLabel}</span>
        </button>
        {Object.keys(geometry).filter((id) => byId.has(id)).map((id) => {
          const item = byId.get(id)!;
          const minimized = geometry[id]?.minimized;
          const active = id === topId;
          return (
            <button
              key={id}
              type="button"
              className={active ? "fw-chip is-active" : "fw-chip"}
              aria-pressed={active}
              onClick={() => {
                if (active) patch(id, { minimized: true });
                else bringToFront(id);
              }}
              title={minimized ? `Abrir ${item.title}` : item.title}
            >
              <span className="fw-chip__label">{item.title}</span>
              <span
                className="fw-chip__close"
                role="button"
                tabIndex={0}
                aria-label={`Fechar ${item.title}`}
                onClick={(event) => {
                  event.stopPropagation();
                  onClose(id);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    event.stopPropagation();
                    onClose(id);
                  }
                }}
              >
                ×
              </span>
            </button>
          );
        })}
      </nav>
    </div>,
    document.body,
  );
}
