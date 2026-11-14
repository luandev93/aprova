"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { LoadingScreen } from "@/components/loading-screen";
import { Harrison22EReading } from "@/components/harrison22e-reading";
import { ReadingLoading } from "@/components/reading-loading";
import { apiFetch } from "@/lib/api";
import { getFirebaseAuth } from "@/lib/firebase";
import { getHarrison22EReadingPosition, saveHarrison22EReadingPosition } from "@/lib/student-api";

type LessonIndex = { id: string; title: string; completed: boolean };
type ChapterReference = { number: number; title: string; source_page: number; body_verified: boolean };
type Part = { id: string; title: string; position: number; lessons: LessonIndex[]; chapter_index: ChapterReference[] };
type Catalog = { course_id: string; title: string; parts: Part[] };
type ReadingPage = {
  id: string; title: string; content_markdown: string;
  page: number; total_pages: number; total_lines: number; start_line?: number;
  figure_captions?: Record<string, string>;
};
type Position = { id: string; page: number };
type PendingAnchor = { lessonId: string; line: number };
type ActiveChapter = { partId: string; chapter: number; title: string };
const BASE = "/api/student/harrison-22e";

async function query<T>(url: string): Promise<T> {
  const response = await apiFetch(url);
  if (!response.ok) throw new Error(response.status === 404
    ? "Módulo indisponível ou não liberado para esta conta."
    : "Falha ao carregar o conteúdo (" + response.status + ").");
  return response.json() as Promise<T>;
}

async function queryReading<T>(url: string, onProgress: (percent: number) => void): Promise<T> {
  onProgress(15);
  const response = await apiFetch(url);
  if (!response.ok) throw new Error(response.status === 404
    ? "Módulo indisponível ou não liberado para esta conta."
    : "Falha ao carregar o conteúdo (" + response.status + ").");
  onProgress(55);
  const data = await response.json() as T;
  onProgress(85);
  return data;
}

function isMobileViewport() {
  return typeof window !== "undefined" && window.matchMedia("(max-width: 650px)").matches;
}

export default function Harrison22EStudy() {
  const { user, loading: authLoading } = useAuth();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [position, setPosition] = useState<Position | null>(null);
  const [reading, setReading] = useState<ReadingPage | null>(null);
  const [filter, setFilter] = useState("");
  const [term, setTerm] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState("");
  const [loadProgress, setLoadProgress] = useState(0);
  const [saveStatus, setSaveStatus] = useState("");
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => new Set());
  const [completionBusy, setCompletionBusy] = useState(false);
  const [pendingAnchor, setPendingAnchor] = useState<PendingAnchor | null>(null);
  const [activeChapter, setActiveChapter] = useState<ActiveChapter | null>(null);
  const navigationVersion = useRef(0);
  const bookmarkWrites = useRef<Promise<unknown>>(Promise.resolve());
  const readingRef = useRef<HTMLDivElement>(null);

  async function saveBookmark(id: string, page: number) {
    const owner = user?.uid;
    const operation = bookmarkWrites.current.catch(() => undefined).then(() => {
      if (getFirebaseAuth().currentUser?.uid !== owner) throw Error("Sua conta mudou. Abra a leitura novamente.");
      return saveHarrison22EReadingPosition(id, page);
    });
    bookmarkWrites.current = operation;
    await operation;
  }
  const allLessons = useMemo(() => catalog?.parts.flatMap((p) => p.lessons) ?? [], [catalog]);
  const chapterCount = useMemo(() =>
    catalog?.parts.reduce((total, part) => total + part.chapter_index.length, 0) ?? 0, [catalog]);
  const currentIndex = allLessons.findIndex((x) => x.id === position?.id);

  async function chooseLesson(id: string) {
    const version = ++navigationVersion.current;
    setReading(null);
    setLoadProgress(0);
    setError("");
    setSaveStatus("");
    setPendingAnchor(null);
    setActiveChapter(null);
    if (isMobileViewport()) {
      setExpanded(false);
      setPendingAnchor({ lessonId: id, line: 0 });
    }
    try {
      const last = await getHarrison22EReadingPosition(id);
      if (version === navigationVersion.current) setPosition({ id, page: last.page });
    } catch (err) {
      if (version === navigationVersion.current) setError(String(err));
    }
  }

  useEffect(() => {
    if (!user) return;
    let live = true;
    const version = ++navigationVersion.current;
    query<Catalog>(BASE + "/catalog")
      .then(async (data) => {
        if (!live) return;
        setCatalog(data);
        setCompletedIds(new Set(data.parts.flatMap((p) => p.lessons).filter((lesson) => lesson.completed).map((lesson) => lesson.id)));
        const first = data.parts.flatMap((p) => p.lessons)[0];
        if (first) {
          const saved = await getHarrison22EReadingPosition(first.id);
          if (live && version === navigationVersion.current) setPosition({ id: first.id, page: saved.page });
        }
      }).catch((err) => { if (live && version === navigationVersion.current) setError(String(err)); });
    return () => { live = false; };
  }, [user]);

  useEffect(() => {
    if (!user || !position) return;
    let live = true;
    (async () => {
      try {
        const page = await queryReading<ReadingPage>(
          BASE + "/lessons/" + position.id + "?page=" + position.page,
          (percent) => { if (live) setLoadProgress(percent); },
        );
        if (!live) return;
        setLoadProgress(100);
        await new Promise((resolve) => setTimeout(resolve, 180));
        if (live) setReading(page);
      } catch (err) {
        if (live) setError(String(err));
      }
    })();
    return () => { live = false; };
  }, [user, position]);

  const currentValid = Boolean(reading && position && reading.id === position.id && reading.page === position.page);

  useEffect(() => {
    if (!pendingAnchor || !currentValid || !reading || !position) return;
    if (reading.id !== pendingAnchor.lessonId || reading.id !== position.id) return;
    const root = readingRef.current;
    if (!root) return;
    const blocks = Array.from(root.querySelectorAll<HTMLElement>("[data-line]"));
    if (!blocks.length) return;
    let target: HTMLElement = blocks[0];
    if (typeof reading.start_line === "number") {
      for (const block of blocks) {
        const line = Number(block.dataset.line);
        if (!Number.isFinite(line)) continue;
        if (line > pendingAnchor.line) break;
        target = block;
      }
    }
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = window.requestAnimationFrame(() => {
      target.dataset.harrisonAnchor = String(pendingAnchor.line);
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      setPendingAnchor(null);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pendingAnchor, currentValid, reading, position]);

  async function goPage(page: number, anchorLine?: number) {
    if (!position) return;
    const version = ++navigationVersion.current;
    setReading(null);
    setLoadProgress(0);
    setPendingAnchor(anchorLine == null ? null : { lessonId: position.id, line: anchorLine });
    setPosition({ id: position.id, page });
    setSaveStatus("Salvando posição…");
    try {
      await saveBookmark(position.id, page);
      if (version === navigationVersion.current) setSaveStatus("Posição salva");
    } catch (err) {
      if (version !== navigationVersion.current) return;
      setSaveStatus("Falha ao salvar a posição");
      setError(String(err));
    }
  }

  async function findInCurrentLesson() {
    if (!position || !term.trim()) return;
    const version = ++navigationVersion.current;
    try {
      const found = await query<{ line_index: number; page: number }>(
        BASE + "/lessons/" + position.id + "?find=" + encodeURIComponent(term.trim()),
      );
      if (version !== navigationVersion.current) return;
      if (found.line_index < 0) { setError("Termo não encontrado nesta leitura."); return; }
      setError("");
      await goPage(found.page, found.line_index);
    } catch (err) { if (version === navigationVersion.current) setError(String(err)); }
  }

  async function jumpToChapter(part: Part, chapter: ChapterReference) {
    const lesson = part.lessons[0];
    if (!lesson) { setError("Leitura desta parte ainda não disponível."); return; }
    const version = ++navigationVersion.current;
    setError("");
    try {
      const location = await query<{ page: number; line_index: number; approximate: boolean; basis: string }>(
        BASE + "/lessons/" + lesson.id + "?chapter=" + chapter.number,
      );
      if (version !== navigationVersion.current) return;
      const samePage = currentValid && position?.id === lesson.id && position.page === location.page;
      setActiveChapter({ partId: part.id, chapter: chapter.number, title: chapter.title });
      setPendingAnchor({ lessonId: lesson.id, line: location.line_index });
      if (!samePage) {
        setReading(null);
        setLoadProgress(0);
        setPosition({ id: lesson.id, page: location.page });
      }
      if (isMobileViewport()) setExpanded(false);
      setSaveStatus(location.approximate ? "Localização aproximada pela página impressa" : "Capítulo localizado");
      await saveBookmark(lesson.id, location.page);
    } catch (err) { if (version === navigationVersion.current) setError(String(err)); }
  }

  async function setReadingComplete(completed: boolean) {
    if (!position || completionBusy) return;
    const id = position.id;
    setCompletionBusy(true);
    setError("");
    try {
      const response = await apiFetch(BASE + "/lessons/" + id + "/complete", { method: completed ? "PUT" : "DELETE" });
      if (!response.ok) throw new Error("Não foi possível atualizar a conclusão da leitura.");
      setCompletedIds((prev) => {
        const next = new Set(prev);
        if (completed) next.add(id);
        else next.delete(id);
        return next;
      });
    } catch (err) { setError(String(err)); }
    finally { setCompletionBusy(false); }
  }

  if (authLoading) return <LoadingScreen />;
  if (!user) return <div className="p-8 text-sm">Entre na sua conta para estudar.</div>;

  const pages = currentValid && reading ? reading.total_pages : 1;

  return <AppShell user={user}>
    <div className="harrison-page">
      <header className="harrison-page-header">
        <Link className="harrison-back-link" href="/courses">Meus cursos</Link>
        <p className="harrison-eyebrow">Medicina · Material de estudo</p>
        <h1 className="harrison-page-title">{catalog?.title ?? "Harrison's 22E"}</h1>
      </header>
      {error && <p role="alert" className="harrison-error">{error}</p>}
      {!catalog && !error && <p className="harrison-muted">Carregando curso...</p>}
      {catalog && allLessons.length > 0 && <div className="harrison-overall-progress">
        <div className="harrison-progress-label">
          <span>Partes concluídas</span>
          <span>{completedIds.size} de {allLessons.length}</span>
        </div>
        <div className="harrison-progress-track" role="progressbar"
          aria-label="Leituras concluídas" aria-valuemin={0} aria-valuemax={allLessons.length} aria-valuenow={completedIds.size}>
          <div className="harrison-progress-fill" style={{ width: (100 * completedIds.size / allLessons.length) + "%" }} />
        </div>
      </div>}
      {catalog && <div className="harrison-layout">
        <aside className="harrison-index" aria-label="Índice do Harrison's 22E">
          <button type="button" onClick={() => setExpanded((x) => !x)}
            aria-expanded={expanded} aria-controls={expanded ? "harrison-index-body" : undefined} className="harrison-index-toggle">
            <span className="harrison-index-toggle-copy">
              <span className="harrison-index-toggle-title">Conteúdo</span>
              <span className="harrison-index-toggle-meta">{allLessons.length} partes · {chapterCount} capítulos</span>
            </span>
            <svg className={expanded ? "harrison-chevron is-open" : "harrison-chevron"} width="18" height="18"
              viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
              strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
          </button>
          {expanded && <div id="harrison-index-body" className="harrison-index-body">
            <input value={filter} onChange={(e) => setFilter(e.target.value)}
              aria-label="Filtrar partes e capítulos" placeholder="Pesquisar no índice"
              className="harrison-index-search" />
            {catalog.parts.map((part) => {
              const needle = filter.toLocaleLowerCase("pt-BR");
              const matchesPart = part.title.toLocaleLowerCase("pt-BR").includes(needle);
              const matchedChapters = part.chapter_index.filter((ch) =>
                String(ch.number).includes(needle) || ch.title.toLocaleLowerCase("pt-BR").includes(needle));
              if (needle && !matchesPart && matchedChapters.length === 0 &&
                  !part.lessons.some((l) => l.title.toLocaleLowerCase("pt-BR").includes(needle))) return null;
              return <section key={part.id} className="harrison-index-part">
                <h2 className="harrison-index-part-title">{part.title}</h2>
                {part.lessons.map((lesson) =>
                  <button key={lesson.id} type="button" onClick={() => void chooseLesson(lesson.id)}
                    aria-current={position?.id === lesson.id ? "page" : undefined}
                    className={"harrison-lesson" + (position?.id === lesson.id ? " is-active" : "")}>
                    <span className="harrison-lesson-title">{lesson.title}</span>
                    {completedIds.has(lesson.id) && <span aria-label="Leitura concluída" className="harrison-lesson-check">✓</span>}
                  </button>)}
                {part.chapter_index.length > 0 && <details
                  key={`${part.id}-${needle ? "search" : "idle"}`}
                  open={needle ? true : undefined}
                  className="harrison-chapter-details">
                  <summary className="harrison-chapter-summary">
                    Índice dos capítulos ({part.chapter_index.length})
                  </summary>
                  <p className="harrison-chapter-hint">
                    Toque em um capítulo para abrir o ponto correspondente no texto.
                  </p>
                  <ol className="harrison-chapter-list">
                    {(needle && !matchesPart ? matchedChapters : part.chapter_index).map((chapter) => {
                      const isActive = activeChapter?.partId === part.id && activeChapter.chapter === chapter.number;
                      return <li key={chapter.number}>
                        <button type="button" onClick={() => void jumpToChapter(part, chapter)}
                          disabled={part.lessons.length === 0}
                          aria-current={isActive ? "location" : undefined}
                          aria-label={`Ir para o capítulo ${chapter.number}: ${chapter.title} (página ${chapter.source_page})`}
                          className={"harrison-chapter" + (isActive ? " is-active" : "")}>
                          <span className="harrison-chapter-title">{chapter.number}. {chapter.title}</span>
                          <span className="harrison-chapter-page">p. {chapter.source_page}</span>
                        </button>
                      </li>;
                    })}
                  </ol>
                </details>}
              </section>;
            })}
          </div>}
        </aside>
        <section className="harrison-reader" aria-label="Leitura">
          {currentValid && reading && position ? <>
            <div className="harrison-reader-head">
              <div className="harrison-reader-heading">
                <p className="harrison-reader-eyebrow">Parte em leitura</p>
                <h2 className="harrison-reader-title">{reading.title}</h2>
                {activeChapter && <p className="harrison-active-chapter">
                  <span>Capítulo {activeChapter.chapter}</span>
                  <span>{activeChapter.title}</span>
                </p>}
              </div>
              <span className="harrison-reader-position">Trecho {position.page+1} de {pages}</span>
            </div>
            <div className="harrison-progress-track" role="progressbar"
              aria-label="Posição de leitura" aria-valuenow={position.page+1}
              aria-valuemin={1} aria-valuemax={pages}>
              <div className="harrison-progress-fill" style={{ width: ((position.page+1)/pages*100) + "%" }}/>
            </div>
            <div className="harrison-reader-meta">
              <span className="harrison-save-status" aria-live="polite">{saveStatus}</span>
            </div>
            <div className="harrison-search">
              <input value={term} onChange={(e) => setTerm(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") void findInCurrentLesson(); }}
                aria-label="Pesquisar na leitura" placeholder="Buscar neste trecho"
                className="harrison-search-input" />
              <button type="button" onClick={() => void findInCurrentLesson()}
                className="harrison-search-button">Buscar</button>
            </div>
            <div className="harrison-reading-shell" ref={readingRef}>
              <Harrison22EReading content={reading.content_markdown}
                mediaBasePath="/api/student/harrison-22e/assets"
                figureCaptions={reading.figure_captions ?? {}}
                startLine={reading.start_line ?? 0} />
            </div>
            <div className="harrison-completion">
              <span className="harrison-completion-state">
                {completedIds.has(position.id) ? "Leitura desta parte concluída" : "Leitura desta parte em andamento"}
              </span>
              <button type="button" disabled={completionBusy}
                onClick={() => void setReadingComplete(!completedIds.has(position.id))}
                className="harrison-complete-button">
                {completedIds.has(position.id) ? "Desfazer conclusão" : "Marcar como concluída"}
              </button>
            </div>
            <nav className="harrison-reader-nav" aria-label="Navegação de estudo">
              <button type="button" disabled={position.page===0 && currentIndex<=0}
                className="harrison-nav-button"
                onClick={() => position.page > 0 ? void goPage(position.page-1) :
                  void chooseLesson(allLessons[currentIndex-1].id)}>Anterior</button>
              <button type="button" disabled={position.page+1>=pages && currentIndex+1>=allLessons.length}
                className="harrison-nav-button harrison-nav-button--primary"
                onClick={() => position.page+1 < pages ? void goPage(position.page+1) :
                  void chooseLesson(allLessons[currentIndex+1].id)}>Próximo</button>
            </nav>
          </> : <ReadingLoading progress={loadProgress} />}
        </section>
      </div>}
    </div>
  </AppShell>;
}
