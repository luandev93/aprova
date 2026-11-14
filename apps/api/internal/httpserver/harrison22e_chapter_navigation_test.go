package httpserver

import (
    "fmt"
    "strings"
    "testing"
)

func TestHarrison22EChapterPageAnchorIsConservative(t *testing.T) {
    lines := make([]string, 1200)
    for i := range lines { lines[i] = "Parágrafo de teste sintético" }
    lines[0] = "## Resumo da Parte"
    lines[1] = "---"
    lines[390] = "**1307**"
    lines[485] = "170 Infecções Devido a"
    lines[520] = "**1308**"
    text := strings.Join(lines, "\n")
    location := harrison22eChapterJump(text, 1350) // printed page 1308
    if !location.Approximate || location.Basis != "preceding_printed_page" {
        t.Fatalf("expected approximate preceding-page navigation: %+v",location)
    }
    if location.LineIndex != 290 || location.LineIndex >= 485 {
        t.Fatalf("jump should precede actual synthetic heading: %+v",location)
    }
    if location.Page != harrison22ePageForLine(text, location.LineIndex) {
        t.Fatalf("jump page inconsistent: %+v",location)
    }
    if location.SourcePDFPage!=1350 {
        t.Fatalf("source page metadata corrupted: %+v",location)
    }

    lines[390] = "Parágrafo sem marcador"
    text=strings.Join(lines,"\n")
    same:=harrison22eChapterJump(text, 1350)
    if same.Basis!="same_printed_page" || same.LineIndex!=320 {
        t.Fatalf("current-page fall-back must use conservative pre-roll: %+v",same)
    }
    lines[520]="Parágrafo sem marcador"
    text=strings.Join(lines,"\n")
    part:=harrison22eChapterJump(text, 1350)
    if part.Basis!="part_start_fallback" || part.LineIndex!=2 {
        t.Fatalf("missing folio must jump to after source TOC: %+v",part)
    }
}

func TestHarrison22EChapterPageJumpPreservesSource(t *testing.T) {
    for _, pdfPage := range []int{44, 136, 526, 1000, 1350, 2502, 3954} {
        source := "## Resumo da Parte\n---\n" +
            "**"+fmt.Sprint(pdfPage-43)+"**\n" +
            "Conteúdo de teste sem limites aprovados.\n"
        before:=source
        result:=harrison22eChapterJump(source,pdfPage)
        if !result.Approximate || result.LineIndex<2 || result.Page<0 {
            t.Fatalf("invalid chapter metadata at page %d: %+v",pdfPage,result)
        }
        if source!=before {t.Fatal("chapter anchor modified original Markdown")}
    }
}

func TestHarrison22EChapterHeadingAnchor(t *testing.T) {
    lines := make([]string, 1400)
    for i := range lines { lines[i] = "Parágrafo sintético" }
    lines[0] = "## Resumo da Parte"
    lines[1] = "---"
    lines[300] = "**1307**"
    lines[430] = "### 170 Infecções Devido a"
    lines[520] = "**1308**"
    lines[900] = "### 170 Repetição distante"
    text := strings.Join(lines, "\n")

    line, ok := harrison22eChapterHeadingLine(text, 170, 1350)
    if !ok || line != 430 {
        t.Fatalf("expected source heading at 430, got %d (found=%v)", line, ok)
    }
    if _, ok := harrison22eChapterHeadingLine(text, 171, 1350); ok {
        t.Fatal("heading for another chapter must not be accepted")
    }
    // A heading without a matching printed folio still resolves to a
    // candidate instead of falling back to the start of the part.
    lines[300] = "Sem marcador de página"
    lines[520] = "Sem marcador de página"
    line, ok = harrison22eChapterHeadingLine(strings.Join(lines, "\n"), 170, 1350)
    if !ok || (line != 430 && line != 900) {
        t.Fatalf("heading without folio not resolved: %d (found=%v)", line, ok)
    }
}
