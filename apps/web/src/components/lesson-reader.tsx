"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LessonMarkdown } from "@/components/lesson-markdown";
import { ReadingHighlights } from "@/components/reading-highlights";
import { highlightsStorageKey } from "@/lib/highlights";
import { paginateLesson, resumePage, type ReadingPoint } from "@/lib/lesson-pages";

/**
 * Teoria da aula em páginas, com barra de navegação, sumário e "onde parei".
 * A aula é dividida em páginas de tamanho confortável (ver `paginateLesson`);
 * a página atual é lembrada por aula (quem guarda é o pai, via `onPage`).
 *
 * Use `key={lessonId}` no pai: a página inicial é lida só ao abrir a aula.
 */
export function LessonReader({
  lessonId,
  title,
  content,
  readingPoint,
  onPage,
  highlightsKeyPrefix,
}: {
  lessonId: string;
  title: string;
  content: string;
  /** Onde o aluno parou da última vez (se parou). */
  readingPoint?: ReadingPoint;
  onPage: (page: number, total: number) => void;
  highlightsKeyPrefix?: string;
}) {
  const paged = useMemo(() => paginateLesson(content, { title }), [content, title]);
  const total = paged.pages.length;
  const [page, setPage] = useState(() => resumePage(readingPoint, total));
  const [resumedFrom, setResumedFrom] = useState<number | null>(() => {
    const start = resumePage(readingPoint, total);
    return start > 0 ? start : null;
  });
  const root = useRef<HTMLDivElement>(null);
  const anchor = useRef<string | null>(null);
  const moved = useRef(false);

  // Depois de trocar de página (ou ir a uma seção), mostra o começo dela. Na abertura
  // da aula não rola: a página lembrada simplesmente aparece.
  useEffect(() => {
    if (!moved.current) return;
    const el = root.current;
    if (!el) return;
    const wanted = anchor.current;
    anchor.current = null;
    if (wanted) {
      const heading = [...el.querySelectorAll("h3, h4, h5")].find((node) => node.textContent?.trim() === wanted);
      if (heading) {
        heading.scrollIntoView({ block: "start" });
        return;
      }
    }
    el.scrollIntoView({ block: "start" });
  }, [page]);

  function go(next: number, toTitle?: string) {
    const clamped = Math.min(Math.max(0, next), total - 1);
    moved.current = true;
    anchor.current = toTitle ?? null;
    setResumedFrom(null);
    setPage(clamped);
    onPage(clamped, total);
  }

  const text = paged.pages[Math.min(page, total - 1)] ?? "";
  const multi = total > 1;
  const percent = total > 0 ? Math.round(((page + 1) / total) * 100) : 100;
  const tocHere = paged.toc.findIndex((entry) => entry.page === page);

  const nav = (position: "top" | "bottom") => (
    <nav className={`lr-nav lr-nav--${position}`} aria-label={position === "top" ? "Páginas da aula" : "Páginas da aula (fim)"}>
      <button type="button" className="lr-btn" onClick={() => go(page - 1)} disabled={page <= 0} aria-label="Página anterior">
        ‹ Anterior
      </button>
      <span className="lr-count" aria-live="polite">
        Página {page + 1} de {total}
      </span>
      <button type="button" className="lr-btn lr-btn--next" onClick={() => go(page + 1)} disabled={page >= total - 1} aria-label="Próxima página">
        Próxima ›
      </button>
      {position === "top" && paged.toc.length > 1 && (
        <select
          className="select-field lr-toc"
          aria-label="Ir para a seção"
          value={tocHere >= 0 ? String(tocHere) : ""}
          onChange={(event) => {
            const entry = paged.toc[Number(event.target.value)];
            if (entry) go(entry.page, entry.title);
          }}
        >
          <option value="" disabled>
            Sumário da aula…
          </option>
          {paged.toc.map((entry, index) => (
            <option key={`${index}-${entry.title}`} value={String(index)}>
              {entry.level >= 4 ? "– " : ""}
              {entry.title.length > 70 ? `${entry.title.slice(0, 69)}…` : entry.title} · pág. {entry.page + 1}
            </option>
          ))}
        </select>
      )}
      {position === "top" && (
        <div className="lr-progress" role="progressbar" aria-label="Progresso de leitura da aula" aria-valuemin={1} aria-valuemax={total} aria-valuenow={page + 1}>
          <span style={{ width: `${percent}%` }} />
        </div>
      )}
    </nav>
  );

  return (
    <div className="lr" ref={root}>
      {multi && nav("top")}
      {multi && resumedFrom !== null && (
        <p className="lr-resume" role="status">
          Continuando de onde você parou: página {resumedFrom + 1} de {total}.{" "}
          <button type="button" className="sw-link" onClick={() => go(0)}>
            Voltar ao início
          </button>
        </p>
      )}
      <ReadingHighlights
        key={page}
        storageKey={highlightsKeyPrefix ? `${highlightsStorageKey(highlightsKeyPrefix, lessonId)}:p${page}` : undefined}
        contentKey={`${lessonId}:${page}:${text.length}`}
      >
        <LessonMarkdown content={text} skipLeadingTitle={page === 0 ? title : undefined} />
      </ReadingHighlights>
      {multi && nav("bottom")}
    </div>
  );
}
