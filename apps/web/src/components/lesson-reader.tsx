"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LessonMarkdown } from "@/components/lesson-markdown";
import { ReadingHighlights } from "@/components/reading-highlights";
import { highlightsStorageKey, loadHighlights, localHighlightSections, type StoredHighlight } from "@/lib/highlights";
import { groupSections, readSet, resumeSection, sectionize, type ReadingPoint } from "@/lib/lesson-pages";

/**
 * Teoria da aula, uma SEÇÃO por vez, com trilho (mapa da aula) à esquerda.
 *
 * - O trilho lista as seções agrupadas pelos títulos da aula; o grupo atual fica
 *   aberto, ✓ marca o que já foi lido e o item atual fica em destaque.
 * - "Próxima seção" marca a atual como lida; o ponto de leitura é lembrado por
 *   aula (quem guarda é o pai, via `onProgress`).
 * - Em janela estreita o trilho dá lugar a um seletor de seção.
 *
 * Use `key={lessonId}` no pai: o ponto inicial é lido só ao abrir a aula.
 */
export function LessonReader({
  lessonId,
  title,
  eyebrow,
  content,
  readingPoint,
  onProgress,
  highlightsKeyPrefix,
  actions,
  renderQuestion,
  loadRemoteHighlights,
  saveRemoteHighlights,
}: {
  lessonId: string;
  title: string;
  /** Linha acima do título da seção (ex.: "Aula 00"). */
  eyebrow?: string;
  content: string;
  /** Onde o aluno parou e o que já leu (se leu). */
  readingPoint?: ReadingPoint;
  onProgress: (point: ReadingPoint) => void;
  highlightsKeyPrefix?: string;
  /** Botões e avisos da aula (concluída, marcar como lida, ir às questões). */
  actions?: ReactNode;
  /** Cartão de uma questão citada no texto por `[[questao:<chave>]]`. */
  renderQuestion?: (key: string) => ReactNode;
  /** Marcações guardadas na conta (todas as seções da aula); falha silenciosa: o navegador guarda a cópia. */
  loadRemoteHighlights?: () => Promise<Record<number, StoredHighlight[]>>;
  saveRemoteHighlights?: (section: number, items: StoredHighlight[]) => void;
}) {
  const sections = useMemo(() => sectionize(content, { title }), [content, title]);
  const groups = useMemo(() => groupSections(sections), [sections]);
  const total = sections.length;
  const [current, setCurrent] = useState(() => resumeSection(readingPoint, total));
  const [read, setRead] = useState<Set<number>>(() => readSet(readingPoint, total));
  const [resumedFrom, setResumedFrom] = useState<number | null>(() => {
    const start = resumeSection(readingPoint, total);
    return start > 0 ? start : null;
  });
  const [opened, setOpened] = useState<Set<number>>(new Set());
  // A posição da conta chega depois de a aula abrir: vale enquanto o aluno ainda não navegou.
  const [touched, setTouched] = useState(false);
  const [seenPoint, setSeenPoint] = useState(readingPoint);
  if (readingPoint !== seenPoint) {
    setSeenPoint(readingPoint);
    if (!touched && readingPoint) {
      const start = resumeSection(readingPoint, total);
      setCurrent(start);
      setRead(readSet(readingPoint, total));
      setResumedFrom(start > 0 ? start : null);
    }
  }
  const [remote, setRemote] = useState<Record<number, StoredHighlight[]> | null>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const moved = useRef(false);

  const section = sections[Math.min(current, total - 1)];
  const multi = total > 1;
  const readCount = read.size;
  const percent = total > 0 ? Math.round((readCount / total) * 100) : 0;
  const currentGroup = groups.findIndex((group) => group.sections.includes(current));

  // Ao trocar de seção: volta ao topo do texto e mantém o item atual à vista no trilho.
  useEffect(() => {
    const rail = railRef.current;
    const item = rail?.querySelector<HTMLElement>('[aria-current="true"]');
    if (rail && item) {
      const top = item.offsetTop;
      const bottom = top + item.offsetHeight;
      if (top < rail.scrollTop) rail.scrollTop = Math.max(0, top - 40);
      else if (bottom > rail.scrollTop + rail.clientHeight) rail.scrollTop = bottom - rail.clientHeight + 40;
    }
    if (!moved.current) return;
    const main = mainRef.current;
    if (main) main.scrollTop = 0;
    const el = main?.parentElement;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  }, [current]);

  // Marcações da conta: busca uma vez ao abrir a aula e envia o que só existe neste navegador.
  useEffect(() => {
    if (!loadRemoteHighlights) return;
    let alive = true;
    loadRemoteHighlights()
      .then((sections) => {
        if (!alive) return;
        setRemote(sections);
        if (!saveRemoteHighlights || !highlightsKeyPrefix) return;
        for (const n of localHighlightSections(highlightsKeyPrefix, lessonId)) {
          if (sections[n] === undefined) {
            const local = loadHighlights(`${highlightsStorageKey(highlightsKeyPrefix, lessonId)}:s${n}`);
            if (local.length > 0) saveRemoteHighlights(n, local);
          }
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
    // só ao abrir a aula
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);

  function persist(nextSection: number, nextRead: Set<number>) {
    onProgress({ section: nextSection, total, read: [...nextRead].sort((a, b) => a - b) });
  }

  function go(next: number, markCurrentRead = false) {
    const clamped = Math.min(Math.max(0, next), total - 1);
    const nextRead = new Set(read);
    if (markCurrentRead) nextRead.add(current);
    moved.current = true;
    setTouched(true);
    setResumedFrom(null);
    setRead(nextRead);
    setCurrent(clamped);
    persist(clamped, nextRead);
  }

  function finish() {
    const nextRead = new Set(read).add(current);
    setTouched(true);
    setRead(nextRead);
    persist(current, nextRead);
  }

  function toggleGroup(index: number) {
    setOpened((previous) => {
      const next = new Set(previous);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  const item = (position: number) => {
    const s = sections[position];
    const active = position === current;
    const done = read.has(position);
    return (
      <li key={position}>
        <button type="button" className={`lr-item${active ? " is-active" : ""}${done ? " is-read" : ""}`} aria-current={active ? "true" : undefined} onClick={() => go(position)}>
          <span className="lr-item__mark" aria-hidden="true">
            {done ? "✓" : position + 1}
          </span>
          <span className="lr-item__text">
            <span className="lr-item__title">{s.title}</span>
            <small>{s.minutes} min</small>
          </span>
        </button>
      </li>
    );
  };

  const flat = groups.length <= 1;
  const lastSection = current >= total - 1;
  const finished = read.size >= total && total > 0;

  return (
    <div className={multi ? "lr lr--rail" : "lr"}>
      {multi && (
        <aside className="lr-rail" ref={railRef} aria-label="Seções da aula">
          <p className="lr-rail__title">Nesta aula</p>
          <ol className="lr-rail__list">
            {flat
              ? sections.map((_, position) => item(position))
              : groups.map((group) => {
                  if (group.sections.length === 1) return item(group.sections[0]);
                  const expanded = opened.has(group.index) || group.index === groups[currentGroup]?.index;
                  const doneInGroup = group.sections.filter((position) => read.has(position)).length;
                  return (
                    <li key={group.index} className="lr-group">
                      <button type="button" className="lr-group__head" aria-expanded={expanded} onClick={() => toggleGroup(group.index)}>
                        <span className="lr-group__caret" aria-hidden="true">
                          {expanded ? "▾" : "▸"}
                        </span>
                        <span className="lr-group__title">{group.title}</span>
                        <span className="lr-group__count">
                          {doneInGroup}/{group.sections.length}
                        </span>
                      </button>
                      {expanded && <ol className="lr-group__list">{group.sections.map((position) => item(position))}</ol>}
                    </li>
                  );
                })}
          </ol>
          <div className="lr-rail__foot">
            <span>
              {readCount} de {total} seções · {percent}%
            </span>
            <div className="lr-progress" role="progressbar" aria-label="Seções lidas" aria-valuemin={0} aria-valuemax={total} aria-valuenow={readCount}>
              <span style={{ width: `${percent}%` }} />
            </div>
          </div>
        </aside>
      )}

      <div className="lr-main" ref={mainRef}>
        {multi && (
          <label className="lr-picker">
            <span>Seção</span>
            <select className="select-field" aria-label="Ir para a seção" value={String(current)} onChange={(event) => go(Number(event.target.value))}>
              {groups.map((group) =>
                flat || group.sections.length === 1 ? (
                  group.sections.map((position) => (
                    <option key={position} value={position}>
                      {read.has(position) ? "✓ " : ""}
                      {position + 1}. {sections[position].title}
                    </option>
                  ))
                ) : (
                  <optgroup key={group.index} label={group.title}>
                    {group.sections.map((position) => (
                      <option key={position} value={position}>
                        {read.has(position) ? "✓ " : ""}
                        {position + 1}. {sections[position].title}
                      </option>
                    ))}
                  </optgroup>
                ),
              )}
            </select>
          </label>
        )}

        <header className="lr-head">
          <p className="sw-eyebrow">
            {eyebrow ? `${eyebrow} · ` : ""}
            {multi ? `Seção ${current + 1} de ${total}` : "Leitura"}
            {multi && section.group !== section.title && groups.length > 1 ? ` · ${section.group}` : ""}
          </p>
          <h1 className="lr-title">{section.title}</h1>
          {actions && <div className="lr-actions">{actions}</div>}
        </header>

        {multi && resumedFrom !== null && (
          <p className="lr-resume" role="status">
            Continuando de onde você parou: seção {resumedFrom + 1} de {total}.{" "}
            <button type="button" className="sw-link" onClick={() => go(0)}>
              Voltar ao início
            </button>
          </p>
        )}

        <ReadingHighlights
          key={current}
          storageKey={highlightsKeyPrefix ? `${highlightsStorageKey(highlightsKeyPrefix, lessonId)}:s${current}` : undefined}
          contentKey={`${lessonId}:${current}:${section.body.length}`}
          initial={remote?.[current]}
          onSave={saveRemoteHighlights ? (items) => saveRemoteHighlights(current, items) : undefined}
        >
          {section.body ? <LessonMarkdown content={section.body} renderQuestion={renderQuestion} /> : <p className="sw-empty">Esta seção não tem texto.</p>}
        </ReadingHighlights>

        {multi && (
          <nav className="lr-foot" aria-label="Navegação entre seções">
            <button type="button" className="lr-btn" onClick={() => go(current - 1)} disabled={current <= 0} aria-label="Seção anterior">
              ‹ Seção anterior
            </button>
            <span className="lr-count" aria-live="polite">
              {finished ? "✓ Leitura completa" : `${current + 1} / ${total}`}
            </span>
            {lastSection ? (
              <button type="button" className="lr-btn lr-btn--next" onClick={finish} disabled={read.has(current)} aria-label="Concluir a leitura">
                {read.has(current) ? "✓ Lida" : "Concluir leitura ✓"}
              </button>
            ) : (
              <button type="button" className="lr-btn lr-btn--next" onClick={() => go(current + 1, true)} aria-label="Próxima seção">
                Próxima seção ›
              </button>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
