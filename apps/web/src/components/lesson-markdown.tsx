/**
 * Minimal markdown-lite renderer for lesson content_markdown — headings
 * (any number of #, even glued to the next line without a blank line
 * between them), "- " bullet lists, and plain paragraphs. No external
 * markdown library: lesson content is authored in a small, known subset.
 */
export function LessonMarkdown({ content, skipLeadingTitle }: { content: string; skipLeadingTitle?: string }) {
  const blocks = content.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean);
  const elements: React.ReactNode[] = [];
  let skippedTitle = false;

  blocks.forEach((block, index) => {
    const lines = block.split("\n");
    const headingMatch = /^(#{1,6})\s+(.*)$/.exec(lines[0]);

    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      const rest = lines.slice(1).join("\n").trim();

      // A lesson's content_markdown sometimes repeats its own title as the
      // first heading — the page already shows that title above the
      // content, so drop only that one redundant line.
      if (!skippedTitle && skipLeadingTitle && text === skipLeadingTitle) {
        skippedTitle = true;
      } else {
        const style = level <= 2
          ? { fontSize: 19, fontWeight: 800, margin: 0 }
          : level === 3
            ? { fontSize: 16, fontWeight: 700, margin: 0 }
            : { fontSize: 14, fontWeight: 700, margin: 0, color: "var(--muted)" };
        const Tag = level <= 2 ? "h3" : level === 3 ? "h4" : "h5";
        elements.push(<Tag key={`${index}-h`} style={style}>{text}</Tag>);
      }
      if (rest) elements.push(<p key={`${index}-p`} style={{ margin: 0, whiteSpace: "pre-wrap" }}>{rest}</p>);
      return;
    }

    if (lines.every((line) => line.trim().startsWith("- "))) {
      elements.push(
        <ul key={index} style={{ paddingLeft: 20, margin: 0 }}>
          {lines.map((line, i) => <li key={i}>{line.trim().slice(2)}</li>)}
        </ul>,
      );
      return;
    }

    elements.push(<p key={index} style={{ margin: 0, whiteSpace: "pre-wrap" }}>{block}</p>);
  });

  return <div style={{ display: "grid", gap: 14, fontSize: 14, lineHeight: 1.75 }}>{elements}</div>;
}
