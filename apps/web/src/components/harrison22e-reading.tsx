"use client";

import { useEffect, useState, type ReactNode } from "react";
import { apiFetch } from "@/lib/api";
import { HARRISON22E_FIGURE_VIEWPORTS, verifyFigureViewport } from "@/lib/harrison22e-figure-viewports";

const IMAGE = /^!\[([^\]]*)\]\(imagens_parte_(\d{2})\/(fig_[\w-]+_p\d+(?:_\d+)?\.png)\)$/;
const SOURCE_LINE_BREAK = /^<br\s*\/?>/i;
const WORD_CHARACTER = /[\p{L}\p{N}]/u;

function isWordCharacter(value: string) {
  return WORD_CHARACTER.test(value);
}

/** Close an underscore emphasis only at source-word boundaries. This keeps
 * literal URL underscores and clinical blanks intact while converting the
 * importer's `_italic_` markers into readable text. A single-letter pair
 * inside a word (for example HNF1_b_) is also treated as emphasis.
 */
function closingUnderscore(value: string, open: number): number {
  if (open > 0 && isWordCharacter(value[open - 1])) {
    const close = value.indexOf("_", open + 1);
    if (close === open + 2 && (close + 1 === value.length || !isWordCharacter(value[close + 1]))) {
      return close;
    }
    return -1;
  }
  let close = value.indexOf("_", open + 1);
  while (close !== -1) {
    const inner = value.slice(open + 1, close);
    if (close > open + 1 && !inner.includes("_") &&
        (close + 1 === value.length || !isWordCharacter(value[close + 1]))) {
      return close;
    }
    close = value.indexOf("_", close + 1);
  }
  return -1;
}

function closingStar(value: string, open: number): number {
  if (open > 0 && isWordCharacter(value[open - 1])) return -1;
  let close = value.indexOf("*", open + 1);
  while (close !== -1) {
    if (close > open + 1 && value[close + 1] !== "*" &&
        (close + 1 === value.length || !isWordCharacter(value[close + 1]))) {
      return close;
    }
    close = value.indexOf("*", close + 1);
  }
  return -1;
}

function isInlineMarker(value: string, at: number) {
  return value.startsWith("<br", at) || value.startsWith("**", at) ||
    value.startsWith("~~", at) || value[at] === "_" || value[at] === "*";
}

/** Render the small subset of Markdown present in the source. Only source
 * tokens are interpreted; every other character is emitted as React text, so
 * untrusted content stays escaped. */
function parseInline(value: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let key = 0;
  const nextKey = () => `${keyPrefix}-${key++}`;
  while (cursor < value.length) {
    const rest = value.slice(cursor);
    const lineBreak = SOURCE_LINE_BREAK.exec(rest);
    if (lineBreak) {
      nodes.push(<br key={nextKey()} />);
      cursor += lineBreak[0].length;
      continue;
    }
    if (value.startsWith("**", cursor)) {
      const close = value.indexOf("**", cursor + 2);
      if (close > cursor + 2) {
        nodes.push(<strong key={nextKey()}>{parseInline(value.slice(cursor + 2, close), `${keyPrefix}-b`)}</strong>);
        cursor = close + 2;
        continue;
      }
    }
    if (value.startsWith("~~", cursor)) {
      const close = value.indexOf("~~", cursor + 2);
      if (close > cursor + 2) {
        // The importer used strikethrough for running heads and section
        // labels. Keep the words, drop the extraction artefact.
        nodes.push(<span key={nextKey()} className="harrison-source-strike">{parseInline(value.slice(cursor + 2, close), `${keyPrefix}-s`)}</span>);
        cursor = close + 2;
        continue;
      }
    }
    if (value[cursor] === "_") {
      const close = closingUnderscore(value, cursor);
      if (close !== -1) {
        nodes.push(<em key={nextKey()}>{parseInline(value.slice(cursor + 1, close), `${keyPrefix}-i`)}</em>);
        cursor = close + 1;
        continue;
      }
    }
    if (value[cursor] === "*" && value[cursor + 1] !== "*") {
      const close = closingStar(value, cursor);
      if (close !== -1) {
        nodes.push(<em key={nextKey()}>{parseInline(value.slice(cursor + 1, close), `${keyPrefix}-i`)}</em>);
        cursor = close + 1;
        continue;
      }
    }
    let next = cursor + 1;
    while (next < value.length && !isInlineMarker(value, next)) next++;
    nodes.push(value.slice(cursor, next));
    cursor = next;
  }
  return nodes;
}

function Inline({ value }: { value: string }) {
  return <>{parseInline(value, "h22")}</>;
}

function SecureFigure({ caption, description, part, filename, mediaBasePath, line }: {
  caption: string; description?: string; part: string; filename: string; mediaBasePath: string; line: number;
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
  return <figure className="harrison-figure" data-line={line}>
    {src ? viewport ? <svg role="img" aria-label={caption}
      viewBox={`${viewport.x} ${viewport.y} ${viewport.cropWidth} ${viewport.cropHeight}`}
      width={viewport.cropWidth} height={viewport.cropHeight}
      className="harrison-figure-media" style={{ overflow: "hidden" }}>
      <image href={src} width={viewport.width} height={viewport.height} />
    </svg> : /* eslint-disable-next-line @next/next/no-img-element -- authenticated blob from the private media endpoint, not a public asset */
      <img src={src} alt={caption} className="harrison-figure-media harrison-figure-media--full" />
      : <p className="harrison-figure-status" role="status">
          {unavailable ? "Figura preservada no pacote; arquivo indisponível neste ambiente." : "Carregando figura..."}
        </p>}
    <figcaption className="harrison-figure-caption">{description ? <Inline value={description} /> : caption}</figcaption>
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

function looksLikeSectionHeading(value: string) {
  const letters = value.replace(/[^A-Za-zÀ-ÿ]+/g, "");
  if (letters.length < 3 || letters.length > 80) return false;
  if (value.trim().endsWith(".")) return false;
  return letters === letters.toLocaleUpperCase("pt-BR") && letters !== letters.toLocaleLowerCase("pt-BR");
}

function Reading({ lines, mediaBasePath, figureCaptions, startLine }: {
  lines: string[]; mediaBasePath: string; figureCaptions: Record<string, string>; startLine: number;
}) {
  const out: ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) { i++; continue; }
    const image = IMAGE.exec(line);
    if (image) {
      const linked = adjacentFigureCaption(lines, i, image[1]);
      out.push(<SecureFigure key={`${mediaBasePath}/${image[2]}/${image[3]}/${i}`} caption={image[1]} description={linked?.description ?? figureCaptions[image[1]]}
        part={image[2]} filename={image[3]} mediaBasePath={mediaBasePath} line={startLine + i} />);
      i = linked ? linked.nextIndex : i + 1;
      continue;
    }
    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      const chapter = level <= 3 ? /^(\d{1,3})\s+(.+)$/.exec(text) : null;
      if (chapter) {
        out.push(<h3 key={i} className="harrison-chapter-title" data-line={startLine + i}>
          <span className="harrison-chapter-number">Capítulo {chapter[1]}</span>
          <span className="harrison-chapter-name"><Inline value={chapter[2]} /></span>
        </h3>);
      } else {
        const Tag = level >= 5 ? "h6" : level === 4 ? "h5" : "h4";
        out.push(<Tag key={i} className={`harrison-heading harrison-heading--${level}`} data-line={startLine + i}>
          <Inline value={text} />
        </Tag>);
      }
      i++; continue;
    }
    if (line.startsWith("|") && line.endsWith("|")) {
      const start = i; const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const cells = lines[i].trim().replace(/^\||\|$/g, "").split("|").map((v) => v.trim());
        if (!cells.every((x) => /^:?-{3,}:?$/.test(x))) rows.push(cells);
        i++;
      }
      out.push(<div key={start} className="harrison-table-scroll" data-line={startLine + start}>
        <table className="harrison-table"><tbody>
          {rows.map((row, k) => <tr key={k} className="harrison-table-row">
            {row.map((cell, j) => <td key={j} className="harrison-cell"><Inline value={cell} /></td>)}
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
      out.push(<ol key={start} start={first} className="harrison-list" data-line={startLine + start}>
        {items.map((item, k) => <li key={k} value={item.number} className="harrison-li"><Inline value={item.text} /></li>)}
      </ol>);
      continue;
    }
    if (line.startsWith("- ")) {
      const start = i; const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(lines[i].trim().slice(2)); i++;
      }
      out.push(<ul key={start} className="harrison-list" data-line={startLine + start}>
        {items.map((item, k) => <li key={k} className="harrison-li"><Inline value={item} /></li>)}
      </ul>); continue;
    }
    if (line === "---") {
      out.push(<hr key={i} className="harrison-rule" data-line={startLine + i} />);
      i++; continue;
    }
    const standingBold = /^\*\*(.+)\*\*$/.exec(line);
    if (standingBold) {
      const raw = standingBold[1].trim();
      const plain = raw.replace(/[*_~]/g, "").trim();
      if (/^\d{1,4}$/.test(plain)) {
        out.push(<div key={i} className="harrison-folio" data-line={startLine + i} aria-label={`Página ${plain}`}>{plain}</div>);
        i++; continue;
      }
      if (/^(TABLE|TABELA|FIGURA|FIGURE)\b/i.test(plain)) {
        out.push(<p key={i} className="harrison-caption harrison-caption--table" data-line={startLine + i}><Inline value={raw} /></p>);
        i++; continue;
      }
      if (looksLikeSectionHeading(plain)) {
        out.push(<h4 key={i} className="harrison-section-heading" data-line={startLine + i}><Inline value={raw} /></h4>);
        i++; continue;
      }
    }
    const start = i; const paragraph: string[] = [];
    while (i < lines.length) {
      const next = lines[i].trim();
      if (!next || /^(#{1,6}\s|!\[|\||- |---$)/.test(next)) break;
      paragraph.push(next.replace(/^>\s*/, "")); i++;
    }
    if (paragraph.length) {
      out.push(<p key={start} className="harrison-paragraph" data-line={startLine + start}><Inline value={paragraph.join(" ")} /></p>);
    } else i++;
  }
  return <article className="harrison-reading">{out}</article>;
}


export function Harrison22EReading({ content, mediaBasePath, figureCaptions = {}, startLine = 0 }: {
  content: string; mediaBasePath: string; figureCaptions?: Record<string, string>; startLine?: number;
}) {
  return <Reading lines={content.split(/\r?\n/)}
    mediaBasePath={mediaBasePath} figureCaptions={figureCaptions} startLine={startLine} />;
}
