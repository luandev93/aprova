"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Harrison22EReading } from "@/components/harrison22e-reading";
import { ReadingLoading } from "@/components/reading-loading";

type LessonIndex = { id: string; title: string };
type ChapterRef = { number: number; title: string; source_page: number; body_verified: boolean };
type Part = { id: string; title: string; position: number; lessons: LessonIndex[]; chapter_index: ChapterRef[] };
type Catalog = { module_active: boolean; course_published: boolean; parts: Part[] };
type Article = { id: string; title: string; content_markdown: string; page: number; total_pages: number; total_lines: number; figure_captions?: Record<string, string> };

async function load<T>(url: string, onProgress?: (percent: number) => void): Promise<T> {
  onProgress?.(15);
  const response = await apiFetch(url);
  if (!response.ok) throw Error("Falha ao carregar conteúdo (" + response.status + ").");
  onProgress?.(55);
  const data = await response.json() as T;
  onProgress?.(85);
  return data;
}

export default function Harrison22EPreview() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [detail, setDetail] = useState<Article | null>(null);
  const [selected, setSelected] = useState("");
  const [page, setPage] = useState(0);
  // Bumping this forces a refetch even when selected/page keep the same values
  // (e.g. clicking chapter 1 while already on page 0). Without it the detail
  // is cleared and the loading state never resolves.
  const [reloadKey, setReloadKey] = useState(0);
  const [loadProgress, setLoadProgress] = useState(0);
  const [expanded, setExpanded] = useState(true);
  const [indexQuery, setIndexQuery] = useState("");
  const [term, setTerm] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    load<Catalog>("/api/admin/harrison-22e/")
      .then((value) => {
        setCatalog(value);
        const first = value.parts.flatMap((part) => part.lessons)[0];
        if (first) setSelected(first.id);
      }).catch((err) => setError(String(err)));
  }, []);
  useEffect(() => {
    if (!selected) return;
    let mounted = true;
    load<Article>("/api/admin/harrison-22e/lessons/" + selected + "?page=" + page,
      (percent) => { if (mounted) setLoadProgress(percent); })
      .then(async (value) => {
        if (!mounted) return;
        setLoadProgress(100);
        await new Promise((resolve) => setTimeout(resolve, 180));
        if (mounted) { setDetail(value); setError(""); }
      }).catch((err) => { if (mounted) setError(String(err)); });
    return () => { mounted = false; };
  }, [selected, page, reloadKey]);
  const all = useMemo(() => catalog?.parts.flatMap((part) => part.lessons) ?? [], [catalog]);
  const selectedIndex = all.findIndex((lesson) => lesson.id === selected);
  const pages = detail?.total_pages ?? 1;

  async function findText() {
    if (!selected || !term.trim()) return;
    try {
      const result = await load<{ line_index: number; page: number }>(
        "/api/admin/harrison-22e/lessons/" + selected + "?find=" + encodeURIComponent(term.trim()),
      );
      if (result.line_index < 0) { setError("Termo não encontrado nesta parte."); return; }
      setLoadProgress(0);
      setPage(result.page);
      setError("");
    } catch (err) { setError(String(err)); }
  }

  async function jumpToChapter(part: Part, chapter: ChapterRef) {
    const lesson = part.lessons[0];
    if (!lesson) { setError("Nenhuma leitura cadastrada nesta parte."); return; }
    try {
      const target = await load<{ page: number; approximate: boolean; basis: string }>(
        "/api/admin/harrison-22e/lessons/" + lesson.id + "?chapter=" + chapter.number,
      );
      setDetail(null);
      setLoadProgress(0);
      setSelected(lesson.id);
      setPage(target.page);
      setReloadKey((value) => value + 1);
      setError("");
    } catch (err) { setError(String(err)); }
  }

  return <div className="space-y-4 px-2">
    <header>
      <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Medicina</p>
      <h2 className="mt-1 text-2xl font-bold">Harrison&apos;s 22E</h2>
      <p className="mt-2 text-sm text-slate-500">Explore as partes e os capítulos para iniciar a leitura.</p>
    </header>
    {catalog && <p className="text-sm text-slate-500">
      Módulo {catalog.module_active ? "ativo" : "inativo"} · Curso {catalog.course_published ? "publicado" : "não publicado"}
    </p>}
    {error && <p role="alert" className="rounded-md border border-red-300 p-3 text-sm text-red-700">{error}</p>}
    {!catalog && !error && <p>Carregando índice...</p>}
    {catalog && <div className="grid gap-5 md:grid-cols-[265px_minmax(0,1fr)]">
      <aside className="min-w-0 rounded-lg border p-3 dark:border-slate-700">
        <button type="button" className="mb-3 text-sm font-semibold text-blue-700"
          onClick={() => setExpanded((value) => !value)} aria-expanded={expanded}>
          Índice {expanded ? "−" : "+"}
        </button>
        {expanded && <>
          <input aria-label="Filtrar o índice" value={indexQuery} onChange={(e) => setIndexQuery(e.target.value)}
            placeholder="Filtrar partes" className="mb-3 w-full rounded-md border bg-transparent px-3 py-2 text-sm" />
          {catalog.parts.map((part) => {
            const query = indexQuery.toLocaleLowerCase("pt-BR");
            const matchesPart = part.title.toLocaleLowerCase("pt-BR").includes(query);
            const matchesChapters = part.chapter_index.filter((ch) =>
              String(ch.number).includes(query) || ch.title.toLocaleLowerCase("pt-BR").includes(query));
            if (query && !matchesPart && matchesChapters.length === 0 &&
                !part.lessons.some((l) => l.title.toLocaleLowerCase("pt-BR").includes(query))) return null;
            return <section key={part.id} className="mb-3">
              <h3 className="text-xs font-semibold text-slate-500">{part.title}</h3>
              {part.lessons.map((item) =>
                <button type="button" key={item.id} aria-current={selected === item.id ? "page" : undefined}
                  onClick={() => { setLoadProgress(0); setSelected(item.id); setPage(0); setDetail(null); setReloadKey((value) => value + 1); setError(""); }}
                  className={"my-1 block w-full rounded-md px-2 py-2 text-left text-sm " +
                    (selected === item.id ? "bg-blue-100 font-semibold text-blue-900" : "hover:bg-slate-100 dark:hover:bg-slate-800")}>
                  {item.title}
                </button>)}
              {part.chapter_index.length > 0 && <details open={Boolean(query)} className="mt-2 border-l pl-2 text-xs text-slate-600 dark:text-slate-300">
                <summary className="cursor-pointer py-1 font-medium">
                  Capítulos no índice ({part.chapter_index.length})
                </summary>
                <p className="py-1 text-[11px] opacity-70">Navegação pela página original.</p>
                <ol className="max-h-64 space-y-1 overflow-y-auto">
                  {(query && !matchesPart ? matchesChapters : part.chapter_index).map((ch) =>
                    <li key={ch.number} className="py-1">
                      <button type="button" disabled={part.lessons.length === 0}
                        onClick={() => void jumpToChapter(part, ch)}
                        aria-label={"Abrir capítulo " + ch.number}
                        className="w-full rounded px-1 py-1 text-left hover:bg-blue-50 focus-visible:outline-blue-600 disabled:opacity-40 dark:hover:bg-slate-800">
                        {ch.number}. {ch.title} <span className="opacity-60">(p. {ch.source_page})</span>
                      </button>
                    </li>)}
                </ol>
              </details>}
            </section>;
          })}
        </>}
      </aside>
      <main className="min-w-0 rounded-lg border p-4 dark:border-slate-700">
        {detail && detail.id === selected && detail.page === page ? <>
          <h3 className="text-xl font-semibold">{detail.title}</h3>
          <div role="progressbar" aria-label="Posição na leitura" aria-valuemin={1} aria-valuemax={pages}
            aria-valuenow={page + 1} className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full bg-blue-600" style={{ width: (100 * (page + 1) / pages) + "%" }} />
          </div>
          <p className="my-2 text-xs text-slate-500">
            Bloco {page + 1} de {pages}
          </p>
          <div className="mb-4 flex gap-2">
            <input aria-label="Buscar no conteúdo" placeholder="Pesquisar no texto" value={term}
              onChange={(e) => setTerm(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") findText(); }}
              className="min-w-0 flex-1 rounded-md border bg-transparent px-3 py-2 text-sm" />
            <button type="button" onClick={findText} className="rounded-md border px-3 py-2 text-sm">Localizar</button>
          </div>
          <Harrison22EReading content={detail.content_markdown} mediaBasePath="/api/admin/harrison-22e/assets" figureCaptions={detail.figure_captions ?? {}} />
          <nav aria-label="Paginação da leitura" className="mt-5 flex justify-between border-t pt-4">
            <button type="button" disabled={page === 0 && selectedIndex <= 0}
              className="rounded-md border px-3 py-2 text-sm disabled:opacity-40"
              onClick={() => { setLoadProgress(0); if (page > 0) setPage(page - 1); else { setSelected(all[selectedIndex - 1].id); setPage(0); setDetail(null); } }}>Anterior</button>
            <button type="button" disabled={page + 1 >= pages && selectedIndex + 1 >= all.length}
              className="rounded-md bg-blue-700 px-3 py-2 text-sm text-white disabled:opacity-40"
              onClick={() => { setLoadProgress(0); if (page + 1 < pages) setPage(page + 1); else { setSelected(all[selectedIndex + 1].id); setPage(0); setDetail(null); } }}>Próximo</button>
          </nav>
        </> : error ? <p className="text-sm text-slate-500">Não foi possível carregar a leitura.</p> : all.length === 0 ? <p className="text-sm text-slate-500">Nenhuma leitura disponível.</p> : <ReadingLoading progress={loadProgress} />}
      </main>
    </div>}
  </div>;
}
