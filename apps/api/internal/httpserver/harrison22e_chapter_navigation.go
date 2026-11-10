package httpserver

import (
    "strconv"
    "strings"
)

// Harrison 22E PDF page numbers are offset from the book's printed folios
// by 42 pages in the four user-provided source ZIPs. This helper only
// navigates near a bibliography entry; it DOES NOT certify chapter bounds.
const harrison22ePDFPrintedPageOffset = 42
const harrison22ePreviousPageMarginLines = 100
const harrison22eSamePageMarginLines = 200

type harrison22eChapterNavigation struct {
    Page int `json:"page"`
    LineIndex int `json:"line_index"`
    SourcePDFPage int `json:"source_pdf_page"`
    Approximate bool `json:"approximate"`
    Basis string `json:"basis"`
}

// Return a position conservatively BEFORE the likely chapter heading.
// Never claim this is a verified start/end. The source has printed page
// markers in bold standalone lines, such as **1307**, and we never modify
// the original Markdown.
func harrison22eApproximateChapterLine(content string, pdfPage int) (int, string) {
    lines := harrison22eNormalizeLines(content)
    bodyStart := 0
    for i, line := range lines {
        if strings.TrimSpace(line) == "---" {
            bodyStart = i + 1
            break
        }
    }
    printedPage := pdfPage - harrison22ePDFPrintedPageOffset
    previousFolio, previousLine := -1, -1
    samePageLine := -1
    for i := bodyStart; i < len(lines); i++ {
        line := strings.TrimSpace(lines[i])
        if len(line) < 5 || !strings.HasPrefix(line, "**") ||
            !strings.HasSuffix(line, "**") {
            continue
        }
        folio, err := strconv.Atoi(line[2:len(line)-2])
        if err != nil { continue }
        if folio >= printedPage-4 && folio <= printedPage-1 &&
            (folio > previousFolio || (folio == previousFolio && i > previousLine)) {
            previousFolio, previousLine = folio, i
        }
        if folio == printedPage && samePageLine < 0 { samePageLine = i }
    }
    if previousLine >= 0 {
        anchor := previousLine - harrison22ePreviousPageMarginLines
        if anchor < bodyStart { anchor = bodyStart }
        return anchor, "preceding_printed_page"
    }
    if samePageLine >= 0 {
        anchor := samePageLine - harrison22eSamePageMarginLines
        if anchor < bodyStart { anchor = bodyStart }
        return anchor, "same_printed_page"
    }
    return bodyStart, "part_start_fallback"
}

// Only call after verifying both lesson access AND that chapter belongs
// to this lesson's subject. Never report an approximate jump as a completed
// chapter lesson.
func harrison22eChapterJump(content string, sourcePDFPage int) harrison22eChapterNavigation {
    anchor, basis := harrison22eApproximateChapterLine(content, sourcePDFPage)
    return harrison22eChapterNavigation{
        Page: harrison22ePageForLine(content, anchor),
        LineIndex: anchor,
        SourcePDFPage: sourcePDFPage,
        Approximate: true,
        Basis: basis,
    }
}
