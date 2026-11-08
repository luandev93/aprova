"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";

type LessonIndex = { id: string; title: string };
type Part = { id: string; title: string; position: number; lessons: LessonIndex[] };
type Catalog = { module_active: boolean; course_published: boolean; parts: Part[] };
type Article = { id: string; title: string; content_markdown: string; page: number; total_pages: number; total_lines: number };

const IMAGE = /^!\[([^\]]*)\]\(imagens_parte_(\d{2})\/(fig_[\w-]+_p\d+(?:_\d+)?\.png)\)$/;

function Inline({ value }: { value: string }) {
  return <>{value.split(/(\*\*[^*]+\*\*)/g).map((s, i) =>
    s.startsWith("**") && s.endsWith("**") ? <strong key={i}>{s.slice(2, -2)}</strong> : <span key={i}>{s}</span>,
  )}</>;
}

function SecureFigure({ caption, part, filename }: { caption: string; part: string; filename: string }) {
  const [src, setSrc] = useState("");
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    let active = true;
    let objectURL = "";
    apiFetch("/api/admin/harrison-22e/assets/" + part + "/" + filename)
      .then(async (res) => {
        if (!res.ok) throw Error("not mounted");
        objectURL = URL.createObjectURL(await res.blob());
        if (active) setSrc(objectURL);
        else URL.revokeObjectURL(objectURL);
      })
      .catch(() => { if (active) setUnavailable(true); });
    return () => { active = false; if (objectURL) URL.revokeObjectURL(objectURL); };
  }, [part, filename]);
  return <figure className="my-4 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
    {src ? <img src={src} alt={caption} className="mx-auto max-h-[460px] max-w-full object-contain" />
      : <p className="py-8 text-center text-sm text-slate-500" role="status">
          {unavailable ? "Figura preservada no pacote; arquivo indisponível neste ambiente." : "Carregando figura..."}
        </p>}
    <figcaption className="mt-2 text-center text-xs text-slate-500">{caption}</figcaption>
  </figure>;
}

function Reading({ lines }: { lines: string[] }) {
  const out: React.ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) { i++; continue; }
    const image = IMAGE.exec(line);
    if (image) {
      out.push(<SecureFigure key={i} caption={image[1]} part={image[2]} filename={image[3]} />);
      i++; continue;
    }
    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    if (heading) {
      out.push(<h3 key={i} className="my-4 text-lg font-semibold"><Inline value={heading[2]} /></h3>);
      i++; continue;
    }
    if (line.startsWith("|") && line.endsWith("|")) {
      const start = i; const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const cells = lines[i].trim().replace(/^\||\|$/g, "").split("|").map((v) => v.trim());
        if (!cells.every((x) => /^:?-{3,}:?$/.test(x))) rows.push(cells);
        i++;
      }
      out.push(<div key={start} className="my-4 overflow-x-auto rounded-lg border dark:border-slate-700">
        <table className="w-full border-collapse text-left text-sm"><tbody>
          {rows.map((row, k) => <tr key={k} className="border-b dark:border-slate-700">
            {row.map((cell, j) => <td key={j} className="px-3 py-2 align-top"><Inline value={cell} /></td>)}
          </tr>)}
        </tbody></table>
      </div>);
      continue;
    }
    if (line.startsWith("- ")) {
      const start = i; const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(lines[i].trim().slice(2)); i++;
      }
      out.push(<ul key={start} className="my-3 list-disc pl-6 text-sm leading-7">
        {items.map((item, k) => <li key={k}><Inline value={item} /></li>)}
      </ul>); continue;
    }
    if (line === "---") { out.push(<hr key={i} className="my-5" />); i++; continue; }
    const start = i; const paragraph: string[] = [];
    while (i < lines.length) {
      const next = lines[i].trim();
      if (!next || /^(#{1,6}\s|!\[|\||- |---$)/.test(next)) break;
      paragraph.push(next.replace(/^>\s*/, "")); i++;
    }
    if (paragraph.length) {
      out.push(<p key={start} className="my-3 text-sm leading-7"><Inline value={paragraph.join(" ")} /></p>);
    } else i++;
  }
  return <article>{out}</article>;
}

async function load<T>(url: string): Promise<T> {
  const response = await apiFetch(url);
  if (!response.ok) throw Error("Falha ao consultar prévia (" + response.status + ").");
  return response.json() as Promise<T>;
}

export default function Harrison22EPreview() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [detail, setDetail] = useState<Article | null>(null);
  const [selected, setSelected] = useState("");
  const [page, setPage] = useState(0);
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
    load<Article>("/api/admin/harrison-22e/lessons/" + selected + "?page=" + page)
      .then((value) => {
        if (mounted) { setDetail(value); setError(""); }
      }).catch((err) => { if (mounted) setError(String(err)); });
    return () => { mounted = false; };
  }, [selected, page]);
  const all = useMemo(() => catalog?.parts.flatMap((part) => part.lessons) ?? [], [catalog]);
  const selectedIndex = all.findIndex((lesson) => lesson.id === selected);
  const lines = useMemo(() => detail?.content_markdown.split(/\r?\n/) ?? [], [detail]);
  const pages = detail?.total_pages ?? 1;

  async function findText() {
    if (!selected || !term.trim()) return;
    try {
      const result = await load<{ line_index: number; page: number }>(
        "/api/admin/harrison-22e/lessons/" + selected + "?find=" + encodeURIComponent(term.trim()),
      );
      if (result.line_index < 0) { setError("Termo não encontrado nesta parte."); return; }
      setPage(result.page);
      setError("");
    } catch (err) { setError(String(err)); }
  }

  return <div className="space-y-4 px-2">
    <header>
      <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Revisão editorial · administrador</p>
      <h2 className="mt-1 text-2xl font-bold">Harrison 22E — Medicina</h2>
      <p className="mt-2 text-sm text-slate-500">Leituras integrais preservadas; divisões entre capítulos ainda não verificadas.</p>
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
            if (!part.title.toLocaleLowerCase("pt-BR").includes(query) &&
                !part.lessons.some((l) => l.title.toLocaleLowerCase("pt-BR").includes(query))) return null;
            return <section key={part.id} className="mb-3">
              <h3 className="text-xs font-semibold text-slate-500">{part.title}</h3>
              {part.lessons.map((item) =>
                <button type="button" key={item.id} aria-current={selected === item.id ? "page" : undefined}
                  onClick={() => { setSelected(item.id); setPage(0); setDetail(null); setError(""); }}
                  className={"my-1 block w-full rounded-md px-2 py-2 text-left text-sm " +
                    (selected === item.id ? "bg-blue-100 font-semibold text-blue-900" : "hover:bg-slate-100 dark:hover:bg-slate-800")}>
                  {item.title}
                </button>)}
            </section>;
          })}
        </>}
      </aside>
      <main className="min-w-0 rounded-lg border p-4 dark:border-slate-700">
        {detail && detail.id === selected && detail.page === page ? <>
          <h3 className="text-xl font-semibold">{detail.title}</h3>
          <div role="progressbar" aria-label="Posição na prévia" aria-valuemin={1} aria-valuemax={pages}
            aria-valuenow={page + 1} className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full bg-blue-600" style={{ width: (100 * (page + 1) / pages) + "%" }} />
          </div>
          <p className="my-2 text-xs text-slate-500">
            Bloco {page + 1} de {pages} · Não representa progresso de aluno
          </p>
          <div className="mb-4 flex gap-2">
            <input aria-label="Buscar no conteúdo" placeholder="Pesquisar no texto" value={term}
              onChange={(e) => setTerm(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") findText(); }}
              className="min-w-0 flex-1 rounded-md border bg-transparent px-3 py-2 text-sm" />
            <button type="button" onClick={findText} className="rounded-md border px-3 py-2 text-sm">Localizar</button>
          </div>
          <Reading lines={lines} />
          <nav aria-label="Paginação da prévia" className="mt-5 flex justify-between border-t pt-4">
            <button type="button" disabled={page === 0 && selectedIndex <= 0}
              className="rounded-md border px-3 py-2 text-sm disabled:opacity-40"
              onClick={() => page > 0 ? setPage(page - 1) : (setSelected(all[selectedIndex - 1].id), setPage(0), setDetail(null))}>Anterior</button>
            <button type="button" disabled={page + 1 >= pages && selectedIndex + 1 >= all.length}
              className="rounded-md bg-blue-700 px-3 py-2 text-sm text-white disabled:opacity-40"
              onClick={() => page + 1 < pages ? setPage(page + 1) : (setSelected(all[selectedIndex + 1].id), setPage(0), setDetail(null))}>Próximo</button>
          </nav>
        </> : <p className="text-sm text-slate-500">Importe o conteúdo em homologação e selecione uma leitura.</p>}
      </main>
    </div>}
  </div>;
}
