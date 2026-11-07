"use client";

import { useState } from "react";

/**
 * Minimal markdown-lite renderer for lesson content_markdown — headings,
 * "- " bullet lists, "1. " ordered lists, "**bold**" inline emphasis and
 * plain paragraphs. No external markdown library: lesson content is
 * authored in a small, known subset. Parses line-by-line (not
 * block-by-block) because authored lessons separate headings/bullets/
 * paragraphs with single line breaks, not blank lines — a block-based
 * split used to swallow everything after the first heading into one
 * literal-text paragraph.
 */
// Only local, predictable Harrison asset references are accepted. The
// asset directory is intentionally separate from GitHub's translation staging.
function LessonFigure({ label, relativePath }: { label: string; relativePath: string }) {
  const [failed, setFailed] = useState(false);
  const validPath = /^imagens\\/parte_\\d{2}\\/[a-z0-9_.-]+\\.png$/i.test(relativePath);
  return (
    <figure style={{ margin: 0, maxWidth: "100%" }}>
      {validPath && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/medicina-harrison/${relativePath}`}
          alt={label}
          loading="lazy"
          onError={() => setFailed(true)}
          style={{ display: "block", maxWidth: "100%", height: "auto", borderRadius: 8 }}
        />
      ) : (
        <div role="note" style={{ border: "1px solid var(--border, #cbd5e1)", borderRadius: 8, padding: 12, fontSize: 12, color: "var(--muted)" }}>
          {label || "Figura"} — recurso visual ainda não disponível.
        </div>
      )}
      {label && <figcaption style={{ fontSize: 12, color: "var(--muted)", marginTop: 6 }}>{label}</figcaption>}
    </figure>
  );
}

const ORDERED_ITEM = /^\d+\.\s+(.*)$/;
function renderInline(text: string): React.ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  );
}

export function LessonMarkdown({ content, skipLeadingTitle }: { content: string; skipLeadingTitle?: string }) {
  const elements: React.ReactNode[] = [];
  let paragraphLines: string[] = [];
  let listItems: string[] = [];
  let tableRows: string[][] = [];
  let skippedTitle = false;
  let key = 0;

  function flushParagraph() {
    if (paragraphLines.length === 0) return;
    elements.push(
      <p key={key++} style={{ margin: 0 }}>
        {renderInline(paragraphLines.join(" "))}
      </p>,
    );
    paragraphLines = [];
  }

  function flushList() {
    if (listItems.length === 0) return;
    elements.push(
      <ul key={key++} style={{ paddingLeft: 20, margin: 0 }}>
        {listItems.map((item, i) => <li key={i}>{renderInline(item)}</li>)}
      </ul>,
    );
    listItems = [];
  }

  function flushTable() {
    if (tableRows.length === 0) return;
    const [header, ...rows] = tableRows;
    const tableCell = { borderBottom: "1px solid var(--border, #cbd5e1)", padding: "8px 10px", textAlign: "left" as const, verticalAlign: "top" as const };
    elements.push(
      <div key={key++} style={{ width: "100%", overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", minWidth: "100%", fontSize: 13 }}>
          <thead><tr>{header.map((cell, i) => <th key={i} scope="col" style={tableCell}>{renderInline(cell)}</th>)}</tr></thead>
          <tbody>{rows.map((row, i) => (
            <tr key={i}>{header.map((_, j) => <td key={j} style={tableCell}>{renderInline(row[j] ?? "")}</td>)}</tr>
          ))}</tbody>
        </table>
      </div>
    );
    tableRows = [];
  }

  const rawLines = content.split("\n");
  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i].trim();
    if (!line) {
      flushParagraph();
      flushList();
      flushTable();
      continue;
    }

    const imageMatch = /^!\\[([^\\]]*)\\]\\(([^)]+)\\)$/.exec(line);
    if (imageMatch) {
      flushParagraph(); flushList(); flushTable();
      elements.push(<LessonFigure key={key++} label={imageMatch[1]} relativePath={imageMatch[2]} />);
      continue;
    }

    // A Markdown table has pipes at both ends; delimiter rows are structural.
    if (line.startsWith("|") && line.endsWith("|") && line.split("|").length >= 4) {
      flushParagraph(); flushList();
      const cells = line.slice(1, -1).split("|").map((cell) => cell.trim().replace(/<br\\s*\\/?\\s*>/gi, " · "));
      if (!cells.every((cell) => /^:?-{3,}:?$/.test(cell))) tableRows.push(cells);
      continue;
    }
    flushTable();

    if (line.startsWith("> ")) {
      flushParagraph(); flushList();
      elements.push(<blockquote key={key++} style={{ borderLeft: "3px solid var(--primary)", paddingLeft: 12, margin: 0, color: "var(--muted)" }}>{renderInline(line.slice(2))}</blockquote>);
      continue;
    }

    const headingMatch = /^(#{1,6})\s+(.*)$/.exec(line);
    if (headingMatch) {
      flushParagraph();
      flushList();
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();

      // A lesson's content_markdown sometimes repeats its own title as the
      // first heading — the page already shows that title above the
      // content, so drop only that one redundant line.
      if (!skippedTitle && skipLeadingTitle && text === skipLeadingTitle) {
        skippedTitle = true;
        continue;
      }
      const style = level <= 2
        ? { fontSize: 19, fontWeight: 800, margin: 0 }
        : level === 3
          ? { fontSize: 16, fontWeight: 700, margin: 0 }
          : { fontSize: 14, fontWeight: 700, margin: 0, color: "var(--muted)" };
      const Tag = level <= 2 ? "h3" : level === 3 ? "h4" : "h5";
      elements.push(<Tag key={key++} style={style}>{text}</Tag>);
      continue;
    }

    if (line.startsWith("- ")) {
      flushParagraph();
      listItems.push(line.slice(2));
      continue;
    }

    // "1. Texto" only becomes an <ol> when it's actually a multi-line list
    // (the next line is also numbered) — some lessons write an enumeration
    // inline as prose ("1. Faça isso. 2. Depois aquilo."), which reads fine
    // as a plain paragraph and shouldn't be split into a one-item list.
    const orderedMatch = ORDERED_ITEM.exec(line);
    if (orderedMatch && ORDERED_ITEM.test(rawLines[i + 1]?.trim() ?? "")) {
      flushParagraph();
      flushList();
      const items = [orderedMatch[1]];
      while (i + 1 < rawLines.length) {
        const nextMatch = ORDERED_ITEM.exec(rawLines[i + 1].trim());
        if (!nextMatch) break;
        items.push(nextMatch[1]);
        i++;
      }
      elements.push(
        <ol key={key++} style={{ paddingLeft: 20, margin: 0 }}>
          {items.map((item, idx) => <li key={idx}>{renderInline(item)}</li>)}
        </ol>,
      );
      continue;
    }

    flushList();
    paragraphLines.push(line);
  }
  flushParagraph();
  flushList();
  flushTable();

  // grid-template-columns is required, not cosmetic: an implicit grid
  // column defaults to auto-sizing, which refuses to shrink below its
  // content's natural width — on a narrow screen that leaves long
  // paragraphs/list items wider than the viewport, invisibly clipped by
  // the lesson card's `overflow: hidden` instead of wrapping.
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 14, fontSize: 14, lineHeight: 1.75 }}>
      {elements}
    </div>
  );
}
