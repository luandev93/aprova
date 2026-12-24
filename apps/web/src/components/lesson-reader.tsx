"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactNode } from "react";
import { LessonMarkdown } from "@/components/lesson-markdown";
import { ReadingHighlights } from "@/components/reading-highlights";
import { highlightsStorageKey, loadHighlights, localHighlightSections, type StoredHighlight } from "@/lib/highlights";
import { readSet, resumeSection, sectionize, type ReadingPoint } from "@/lib/lesson-pages";

export type LessonReaderHandle = { selectSection: (index: number) => void };

/**
 * Teoria da aula, uma SEÇÃO por vez. O seletor de seção fica no menu do topo
 * (no componente pai); aqui ficam o texto, as setas e o botão de concluir.
 *
 * - O trilho lista as seções agrupadas pelos títulos da aula; o grupo atual fica
 *   aberto, ✓ marca o que já foi lido e o item atual fica em destaque.
 * - "Próxima seção" marca a atual como lida; o ponto de leitura é lembrado por
 *   aula (quem guarda é o pai, via `onProgress`).
 * - Em janela estreita o trilho dá lugar a um seletor de seção.
 *
 * Use `key={lessonId}` no pai: o ponto inicial é lido só ao abrir a aula.
 */
type LessonReaderProps = {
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
  /** Legislação Tributária: o material veio de tabelas/diagramas; limpa o menu de seções. */
  legislacao?: boolean;
};

export const LessonReader = forwardRef<LessonReaderHandle, LessonReaderProps>(function LessonReader({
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
  legislacao,
}: LessonReaderProps, ref) {
  const sections = useMemo(() => sectionize(content, { title, legislacao, splitAtHeadings: legislacao }), [content, title, legislacao]);
  const total = sections.length;
  const [current, setCurrent] = useState(() => resumeSection(readingPoint, total));
  const [read, setRead] = useState<Set<number>>(() => readSet(readingPoint, total));
  const [resumedFrom, setResumedFrom] = useState<number | null>(() => {
    const start = resumeSection(readingPoint, total);
    return start > 0 ? start : null;
  });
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
  const moved = useRef(false);

  const section = sections[Math.min(current, total - 1)];
  const multi = total > 1;

  // Ao trocar de seção: volta ao topo do texto.
  useEffect(() => {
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

  useImperativeHandle(ref, () => ({ selectSection: (index: number) => go(index) }));

  function finish() {
    const nextRead = new Set(read).add(current);
    setTouched(true);
    setRead(nextRead);
    persist(current, nextRead);
  }

  const lastSection = current >= total - 1;
  const finished = read.size >= total && total > 0;

  return (
    <div className="lr">
      <div className="lr-main" ref={mainRef}>
        <header className="lr-head">
          <p className="sw-eyebrow">
            {eyebrow ? `${eyebrow} · ` : ""}
            {multi ? `Seção ${current + 1} de ${total}` : "Leitura"}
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
});
