/**
 * Minimal markdown-lite renderer for lesson content_markdown — headings,
 * "- " bullet lists, "1. " ordered lists, "**bold**" inline emphasis, the
 * PDF color highlights (`<span class="pdf-hl">`/`pdf-hl-red`), `<em>` and
 * plain paragraphs. No external markdown library: lesson content is
 * authored in a small, known subset. Parses line-by-line (not
 * block-by-block) because authored lessons separate headings/bullets/
 * paragraphs with single line breaks, not blank lines — a block-based
 * split used to swallow everything after the first heading into one
 * literal-text paragraph.
 */
import type { ReactNode } from "react";
import { markerKey } from "@/lib/question-markers";

const ORDERED_ITEM = /^\d+\.\s+(.*)$/;
const INLINE_TOKEN = /(\*\*[\s\S]*?\*\*|<em>[\s\S]*?<\/em>|<span class="[^"]+">[\s\S]*?<\/span>|<br\s*\/?>)/gi;

function renderInline(text: string): React.ReactNode[] {
  return text.split(INLINE_TOKEN).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{renderInline(part.slice(2, -2))}</strong>;
    }
    if (part.startsWith("<em>") && part.endsWith("</em>")) {
      return <em key={i}>{renderInline(part.slice(4, -5))}</em>;
    }
    if (part.startsWith("<span ")) {
      const match = part.match(/^<span class="([^"]+)">([\s\S]*)<\/span>$/i);
      if (match) {
        const className = match[1].split(/\s+/).filter((name) => name.startsWith("pdf-")).join(" ");
        return <span key={i} className={className || undefined}>{renderInline(match[2])}</span>;
      }
    }
    if (/^<br\s*\/?>$/i.test(part)) return <br key={i} />;
    return part;
  });
}

// Tabelas GFM (pipe tables). O material original tem muitas tabelas didáticas;
// sem isto o leitor mostrava as linhas como texto corrido. Células aceitam
// **negrito** e <br> (as tabelas do PDF usam quebra de linha dentro da célula).
function splitTableRow(line: string): string[] {
  let text = line.trim();
  if (text.startsWith("|")) text = text.slice(1);
  if (text.endsWith("|")) text = text.slice(0, -1);
  const cells: string[] = [];
  let current = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "\\" && text[i + 1] === "|") {
      current += "|";
      i++;
      continue;
    }
    if (ch === "|") {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  cells.push(current.trim());
  return cells;
}

function isTableSeparator(line: string): boolean {
  const cells = splitTableRow(line);
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function tableAlignments(line: string): ("left" | "center" | "right")[] {
  return splitTableRow(line).map((cell) => {
    const left = cell.startsWith(":");
    const right = cell.endsWith(":");
    if (left && right) return "center";
    if (right) return "right";
    return "left";
  });
}

export function LessonMarkdown({
  content,
  skipLeadingTitle,
  fontScale = 1,
  renderQuestion,
}: {
  content: string;
  skipLeadingTitle?: string;
  fontScale?: number;
  /** Desenha o cartão de uma questão citada por `[[questao:<chave>]]`; sem isso o marcador some. */
  renderQuestion?: (key: string) => ReactNode;
}) {
  const elements: React.ReactNode[] = [];
  let paragraphLines: string[] = [];
  let listItems: string[] = [];
  let skippedTitle = false;
  let key = 0;
  const scaled = (px: number) => Math.round(px * fontScale * 10) / 10;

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

  const rawLines = content.split("\n");
  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i].trim();
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    // Tabela GFM: linha de cabeçalho, separador e linhas de dados.
    if (line.startsWith("|") && i + 1 < rawLines.length && isTableSeparator(rawLines[i + 1].trim())) {
      flushParagraph();
      flushList();
      const header = splitTableRow(line);
      const alignments = tableAlignments(rawLines[i + 1].trim());
      const rows: string[][] = [];
      let j = i + 2;
      while (j < rawLines.length) {
        const rowLine = rawLines[j].trim();
        if (!rowLine.startsWith("|")) break;
        const cells = splitTableRow(rowLine);
        rows.push(header.map((_, cell) => cells[cell] ?? ""));
        j++;
      }
      elements.push(
        <div className="lesson-table-scroll" key={key++}>
          <table className="lesson-table">
            <thead>
              <tr>
                {header.map((cell, cellIndex) => (
                  <th key={cellIndex} style={{ textAlign: alignments[cellIndex] ?? "left" }}>
                    {renderInline(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} style={{ textAlign: alignments[cellIndex] ?? "left" }}>
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      i = j - 1;
      continue;
    }

    // "> texto": aviso/citação (ex.: "Gabarito sugerido por inteligência artificial…").
    if (line.startsWith("> ") || line === ">") {
      flushParagraph();
      flushList();
      elements.push(
        <blockquote key={key++} style={{ margin: 0, padding: "6px 12px", borderLeft: "3px solid var(--primary)", background: "var(--primary-soft)", borderRadius: "0 8px 8px 0" }}>
          {renderInline(line.slice(2))}
        </blockquote>,
      );
      continue;
    }

    const questionKey = markerKey(line);
    if (questionKey) {
      flushParagraph();
      flushList();
      const card = renderQuestion?.(questionKey);
      if (card) elements.push(<div key={key++}>{card}</div>);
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
        ? { fontSize: scaled(19), fontWeight: 800, margin: 0 }
        : level === 3
          ? { fontSize: scaled(16), fontWeight: 700, margin: 0 }
          : { fontSize: scaled(14), fontWeight: 700, margin: 0, color: "var(--muted)" };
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

  // grid-template-columns is required, not cosmetic: an implicit grid
  // column defaults to auto-sizing, which refuses to shrink below its
  // content's natural width — on a narrow screen that leaves long
  // paragraphs/list items wider than the viewport, invisibly clipped by
  // the lesson card's `overflow: hidden` instead of wrapping.
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 14, fontSize: scaled(14), lineHeight: 1.75 }}>
      {elements}
    </div>
  );
}
