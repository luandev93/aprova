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
  page: number; total_pages: number; total_lines: number;
  figure_captions?: Record<string, string>;
};
type Position = { id: string; page: number };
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

export default function Harrison22EStudy() {
  const { user, loading: authLoading } = useAuth();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [position, setPosition] = useState<Position | null>(null);
  const [reading, setReading] = useState<ReadingPage | null>(null);
  const [filter, setFilter] = useState("");
  const [term, setTerm] = useState("");
  const [expanded, setExpanded] = useState(true);
  const [error, setError] = useState("");
  const [loadProgress, setLoadProgress] = useState(0);
  const [saveStatus, setSaveStatus] = useState("");
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => new Set());
  const [completionBusy, setCompletionBusy] = useState(false);
  const navigationVersion = useRef(0);
  const bookmarkWrites = useRef<Promise<unknown>>(Promise.resolve());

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
  const currentIndex = allLessons.findIndex((x) => x.id === position?.id);

  async function chooseLesson(id: string) {
    const version = ++navigationVersion.current;
    setReading(null);
    setError("");
    setSaveStatus("");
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
    setLoadProgress(0);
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

  async function goPage(page: number) {
    if (!position) return;
    const version = ++navigationVersion.current;
    setReading(null);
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
      await goPage(found.page);
    } catch (err) { if (version === navigationVersion.current) setError(String(err)); }
  }

  async function jumpToChapter(part: Part, chapter: ChapterReference) {
    const lesson = part.lessons[0];
    if (!lesson) { setError("Leitura desta parte ainda não disponível."); return; }
    const version = ++navigationVersion.current;
    setError("");
    try {
      const location = await query<{ page: number; approximate: boolean; basis: string }>(
        BASE + "/lessons/" + lesson.id + "?chapter=" + chapter.number,
      );
      if (version !== navigationVersion.current) return;
      setReading(null);
      setPosition({ id: lesson.id, page: location.page });
      setSaveStatus("Localização aproximada pela página impressa");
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

  const currentValid = reading && position && reading.id === position.id && reading.page === position.page;
  const pages = currentValid ? reading.total_pages : 1;

  return <AppShell user={user}>
    <div className="space-y-5">
      <header>
        <Link className="text-xs text-blue-700 underline" href="/courses">Meus cursos</Link>
        <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-blue-700">Medicina · Material de estudo</p>
        <h1 className="mt-1 text-2xl font-bold">{catalog?.title ?? "Harrison's 22E"}</h1>
      </header>
      {error && <p role="alert" className="rounded-md border border-red-300 p-3 text-sm text-red-700">{error}</p>}
      {!catalog && !error && <p className="text-sm text-slate-500">Carregando curso...</p>}
      {catalog && allLessons.length > 0 && <div>
        <div className="mb-1 flex justify-between text-xs text-slate-500">
          <span>Leituras de partes concluídas</span>
          <span>{completedIds.size} de {allLessons.length}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-200" role="progressbar"
          aria-label="Leituras concluídas" aria-valuemin={0} aria-valuemax={allLessons.length} aria-valuenow={completedIds.size}>
          <div className="h-full bg-blue-600" style={{ width: (100 * completedIds.size / allLessons.length) + "%" }} />
        </div>
      </div>}
      {catalog && <div className="grid min-w-0 gap-4 md:grid-cols-[265px_minmax(0,1fr)]">
        <aside className="min-w-0 rounded-xl border p-3 dark:border-slate-700">
          <button type="button" onClick={() => setExpanded((x) => !x)}
            aria-expanded={expanded} className="mb-3 text-sm font-semibold text-blue-700">
            Conteúdo {expanded ? "−" : "+"}
          </button>
          {expanded && <>
            <input value={filter} onChange={(e) => setFilter(e.target.value)}
              aria-label="Filtrar partes" placeholder="Pesquisar no índice"
              className="mb-3 w-full rounded-md border bg-transparent px-3 py-2 text-sm" />
            {catalog.parts.map((part) => {
              const needle = filter.toLocaleLowerCase("pt-BR");
              const matchesPart = part.title.toLocaleLowerCase("pt-BR").includes(needle);
              const matchedChapters = part.chapter_index.filter((ch) =>
                String(ch.number).includes(needle) || ch.title.toLocaleLowerCase("pt-BR").includes(needle));
              if (needle && !matchesPart && matchedChapters.length === 0 &&
                  !part.lessons.some((l) => l.title.toLocaleLowerCase("pt-BR").includes(needle))) return null;
              return <section key={part.id} className="mb-3">
                <h2 className="text-xs font-semibold text-slate-500">{part.title}</h2>
                {part.lessons.map((lesson) =>
                  <button key={lesson.id} type="button" onClick={() => void chooseLesson(lesson.id)}
                    aria-current={position?.id === lesson.id ? "page" : undefined}
                    className={"my-1 block w-full rounded px-2 py-2 text-left text-sm " +
                    (position?.id === lesson.id ? "bg-blue-100 font-semibold text-blue-900" :
                      "hover:bg-slate-100 dark:hover:bg-slate-800")}>
                    <span className="flex items-center justify-between gap-2">
                      <span>{lesson.title}</span>
                      {completedIds.has(lesson.id) && <span aria-label="Leitura concluída" className="text-blue-700">✓</span>}
                    </span>
                  </button>)}
                {part.chapter_index.length > 0 && <details open={Boolean(needle)} className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                  <summary className="cursor-pointer py-1 font-medium">
                    Índice dos capítulos ({part.chapter_index.length})
                  </summary>
                  <p className="py-1 text-[11px] opacity-70">
                    Toque no capítulo para navegar pela página original.
                  </p>
                  <ol className="ml-1 max-h-64 space-y-1 overflow-y-auto border-l pl-2">
                    {(needle && !matchesPart ? matchedChapters : part.chapter_index).map((chapter) =>
                      <li key={chapter.number} className="py-1">
                        <button type="button" onClick={() => void jumpToChapter(part, chapter)}
                          disabled={part.lessons.length === 0}
                          aria-label={"Ir para a região aproximada do capítulo " + chapter.number}
                          className="w-full rounded px-1 py-1 text-left hover:bg-blue-50 focus-visible:outline-blue-600 disabled:opacity-40 dark:hover:bg-slate-800">
                          <span className="font-medium">{chapter.number}. {chapter.title}</span>
                          <span className="ml-1 opacity-60">(p. {chapter.source_page})</span>
                        </button>
                      </li>)}
                  </ol>
                </details>}
              </section>;
            })}
          </>}
        </aside>
        <section className="min-w-0 rounded-xl border p-4 dark:border-slate-700">
          {currentValid ? <>
            <h2 className="text-lg font-semibold">{reading.title}</h2>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200" role="progressbar"
              aria-label="Posição de leitura" aria-valuenow={position.page+1}
              aria-valuemin={1} aria-valuemax={pages}>
              <div className="h-full bg-blue-600" style={{ width: ((position.page+1)/pages*100) + "%" }}/>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-xs text-slate-500">
              <span>Bloco {position.page+1} de {pages}</span>
              <span aria-live="polite">{saveStatus}</span>
            </div>
            <div className="my-4 flex gap-2">
              <input value={term} onChange={(e) => setTerm(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") void findInCurrentLesson(); }}
                aria-label="Pesquisar na leitura" placeholder="Buscar nesta parte"
                className="min-w-0 flex-1 rounded-md border bg-transparent px-3 py-2 text-sm" />
              <button type="button" onClick={() => void findInCurrentLesson()}
                className="rounded-md border px-3 py-2 text-sm">Buscar</button>
            </div>
            <Harrison22EReading content={reading.content_markdown}
              mediaBasePath="/api/student/harrison-22e/assets" figureCaptions={reading.figure_captions ?? {}}/>
            <div className="mt-5 flex items-center justify-between gap-3 border-t pt-4">
              <span className="text-xs text-slate-500">
                {completedIds.has(position.id) ? "Leitura desta parte concluída" : "Leitura desta parte em andamento"}
              </span>
              <button type="button" disabled={completionBusy}
                onClick={() => void setReadingComplete(!completedIds.has(position.id))}
                className="rounded-md border border-blue-600 px-3 py-2 text-sm font-medium text-blue-700 disabled:opacity-40">
                {completedIds.has(position.id) ? "Desfazer conclusão" : "Marcar como concluída"}
              </button>
            </div>
            <nav className="mt-5 flex justify-between gap-2 border-t pt-4" aria-label="Navegação de estudo">
              <button type="button" disabled={position.page===0 && currentIndex<=0}
                className="rounded-md border px-3 py-2 text-sm disabled:opacity-40"
                onClick={() => position.page > 0 ? void goPage(position.page-1) :
                  void chooseLesson(allLessons[currentIndex-1].id)}>Anterior</button>
              <button type="button" disabled={position.page+1>=pages && currentIndex+1>=allLessons.length}
                className="rounded-md bg-blue-700 px-3 py-2 text-sm text-white disabled:opacity-40"
                onClick={() => position.page+1 < pages ? void goPage(position.page+1) :
                  void chooseLesson(allLessons[currentIndex+1].id)}>Próximo</button>
            </nav>
          </> : <ReadingLoading progress={loadProgress} />}
        </section>
      </div>}
    </div>
  </AppShell>;
}
