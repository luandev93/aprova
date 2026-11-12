"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { HARRISON22E_FIGURE_VIEWPORTS, verifyFigureViewport } from "@/lib/harrison22e-figure-viewports";

const IMAGE = /^!\[([^\]]*)\]\(imagens_parte_(\d{2})\/(fig_[\w-]+_p\d+(?:_\d+)?\.png)\)$/;

// The original Markdown contains tens of thousands of literal <br> markers
// inside clinical tables. Parse only this allowlisted tag rather than using
// dangerouslySetInnerHTML; all other source text remains safely escaped.
const INLINE_SOURCE_TOKENS = /(<br\s*\/?>|\*\*[^*]+\*\*)/gi;
const SOURCE_LINE_BREAK = /^<br\s*\/?>$/i;

function Inline({ value }: { value: string }) {
  return <>{value.split(INLINE_SOURCE_TOKENS).map((piece, i) => {
    if (SOURCE_LINE_BREAK.test(piece)) return <br key={i} />;
    if (piece.startsWith("**") && piece.endsWith("**")) {
      return <strong key={i}>{piece.slice(2, -2)}</strong>;
    }
    return <span key={i}>{piece}</span>;
  })}</>;
}

function SecureFigure({ caption, description, part, filename, mediaBasePath }: {
  caption: string; description?: string; part: string; filename: string; mediaBasePath: string;
}) {
  const viewport = HARRISON22E_FIGURE_VIEWPORTS[part + "/" + filename];
  const [src, setSrc] = useState("");
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    let active = true;
    let objectURL = "";
    apiFetch(mediaBasePath + "/" + part + "/" + filename)
      .then(async (res) => {
        if (!res.ok) throw Error("not mounted");
        const blob = await res.blob();
        if (viewport) await verifyFigureViewport(blob, viewport.sha256);
        if (!active) return;
        objectURL = URL.createObjectURL(blob);
        if (active) setSrc(objectURL);
        else URL.revokeObjectURL(objectURL);
      })
      .catch(() => { if (active) setUnavailable(true); });
    return () => { active = false; if (objectURL) URL.revokeObjectURL(objectURL); };
  }, [part, filename, mediaBasePath, viewport]);
  return <figure className="my-4 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
    {src ? viewport ? <svg role="img" aria-label={caption}
      viewBox={`${viewport.x} ${viewport.y} ${viewport.cropWidth} ${viewport.cropHeight}`}
      width={viewport.cropWidth} height={viewport.cropHeight}
      className="mx-auto max-h-[460px] max-w-full" style={{ overflow: "hidden" }}>
      <image href={src} width={viewport.width} height={viewport.height} />
    </svg> : <img src={src} alt={caption} className="mx-auto max-h-[460px] max-w-full object-contain" />
      : <p className="py-8 text-center text-sm text-slate-500" role="status">
          {unavailable ? "Figura preservada no pacote; arquivo indisponível neste ambiente." : "Carregando figura..."}
        </p>}
    <figcaption className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{description ? <Inline value={description} /> : caption}</figcaption>
  </figure>;
}


/** Link only high-confidence adjacent captions to their figures.
 * Never infer captions from unrelated paragraphs or move source text.
 * If a caption spans a page boundary, keep the original text unchanged.
 */
function adjacentFigureCaption(lines: string[], imageLine: number, label: string) {
  let at = imageLine + 1;
  while (at < Math.min(imageLine + 4, lines.length) && !lines[at].trim()) at++;
  const prefix = "**" + label.trim().toLocaleUpperCase("pt-BR");
  if (at >= lines.length) return null;
  const heading = lines[at].trim().toLocaleUpperCase("pt-BR");
  if (!heading.startsWith(prefix)) return null;
  // The next character must close the bold label or begin its original title.
  // Prevents matching FIGURA 1-1 against FIGURA 1-10.
  const continuation = heading.slice(prefix.length);
  if (!/^(\s|\*\*|\.)/.test(continuation)) return null;
  const start = at;
  const collected: string[] = [];
  while (at < lines.length && at - start < 25 && lines[at].trim()) {
    const current = lines[at].trim();
    if (at !== start && (/^(!\[|#{1,6}\s|\|)/.test(current) || current === "---")) return null;
    collected.push(current);
    at++;
  }
  // A complete paragraph must end at a real blank line on this page.
  // If it crosses a page boundary, the server's source-verified caption map
  // can still render it while the original text remains untouched.
  if (at >= lines.length || lines[at].trim() || !collected.length) return null;
  return { description: collected.join(" "), nextIndex: at };
}

function Reading({ lines, mediaBasePath, figureCaptions }: {
  lines: string[]; mediaBasePath: string; figureCaptions: Record<string, string>;
}) {
  const out: React.ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) { i++; continue; }
    const image = IMAGE.exec(line);
    if (image) {
      const linked = adjacentFigureCaption(lines, i, image[1]);
      out.push(<SecureFigure key={`${mediaBasePath}/${image[2]}/${image[3]}/${i}`} caption={image[1]} description={linked?.description ?? figureCaptions[image[1]]}
        part={image[2]} filename={image[3]} mediaBasePath={mediaBasePath} />);
      i = linked ? linked.nextIndex : i + 1;
      continue;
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
    // Original chapter prose also contains numbered clinical instructions.
    // Preserve list numbering instead of joining distinct items as one paragraph.
    const numbered = /^(\d{1,3})[.)]\s+(.+)$/.exec(line);
    if (numbered) {
      const start = i;
      const first = Number(numbered[1]);
      const items: { number: number; text: string }[] = [];
      while (i < lines.length) {
        const item = /^(\d{1,3})[.)]\s+(.+)$/.exec(lines[i].trim());
        if (!item) break;
        items.push({ number: Number(item[1]), text: item[2] });
        i++;
      }
      out.push(<ol key={start} start={first} className="my-3 list-decimal space-y-1 pl-6 text-sm leading-7">
        {items.map((item, k) => <li key={k} value={item.number}><Inline value={item.text} /></li>)}
      </ol>);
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


export function Harrison22EReading({ content, mediaBasePath, figureCaptions = {} }: {
  content: string; mediaBasePath: string; figureCaptions?: Record<string, string>;
}) {
  return <Reading lines={content.split(/\r?\n/)}
    mediaBasePath={mediaBasePath} figureCaptions={figureCaptions} />;
}
