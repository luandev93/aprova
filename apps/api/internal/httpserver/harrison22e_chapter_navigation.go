package httpserver

import (
    "context"
    "strconv"
    "strings"

    "github.com/google/uuid"
    "github.com/jackc/pgx/v5/pgxpool"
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

// Locate an explicit source heading for the requested chapter, such as
// "### 131 Pneumonia". This is stronger evidence than the printed folio
// alone and lets the reader scroll to the heading itself. It still does not
// certify the chapter's full body span; callers must keep that distinction.
func harrison22eChapterHeadingLine(content string, chapterNo int, pdfPage int) (int, bool) {
    lines := harrison22eNormalizeLines(content)
    bodyStart := 0
    for i, line := range lines {
        if strings.TrimSpace(line) == "---" {
            bodyStart = i + 1
            break
        }
    }
    targetFolio := pdfPage - harrison22ePDFPrintedPageOffset
    expectedLine, bestFolioDistance := -1, -1
    for i := bodyStart; i < len(lines); i++ {
        line := strings.TrimSpace(lines[i])
        if len(line) < 5 || !strings.HasPrefix(line, "**") || !strings.HasSuffix(line, "**") {
            continue
        }
        folio, err := strconv.Atoi(line[2 : len(line)-2])
        if err != nil { continue }
        distance := folio - targetFolio
        if distance < 0 { distance = -distance }
        if bestFolioDistance < 0 || distance < bestFolioDistance {
            expectedLine, bestFolioDistance = i, distance
        }
    }
    bestLine, bestDistance := -1, -1
    for i := bodyStart; i < len(lines); i++ {
        line := strings.TrimSpace(lines[i])
        hashes := 0
        for hashes < len(line) && line[hashes] == '#' { hashes++ }
        if hashes < 1 || hashes > 3 { continue }
        fields := strings.Fields(strings.TrimSpace(line[hashes:]))
        if len(fields) == 0 { continue }
        if strings.EqualFold(fields[0], "capítulo") || strings.EqualFold(fields[0], "capitulo") {
            if len(fields) < 2 { continue }
            fields = fields[1:]
        }
        number, err := strconv.Atoi(fields[0])
        if err != nil || number != chapterNo { continue }
        distance := 0
        if expectedLine >= 0 {
            distance = i - expectedLine
            if distance < 0 { distance = -distance }
        }
        if bestLine < 0 || distance < bestDistance {
            bestLine, bestDistance = i, distance
        }
    }
    return bestLine, bestLine >= 0
}


// Chapter metadata must belong to exactly the subject of this authorized
// lesson. The caller must already have run admin or student access checks.
func harrison22eChapterJumpForLesson(
    ctx context.Context,
    pool *pgxpool.Pool,
    lessonID uuid.UUID,
    chapterNo int,
    content string,
) (harrison22eChapterNavigation, error) {
    var sourcePDFPage int
    err := pool.QueryRow(ctx, `
        SELECT i.source_pdf_page
        FROM harrison22e_chapter_index i
        JOIN lessons l ON l.subject_id=i.subject_id
        JOIN subjects s ON s.id=l.subject_id
        JOIN courses c ON c.id=s.course_id AND c.id=i.course_id
        JOIN modules m ON m.id=c.module_id AND m.slug='harrison-22e'
        WHERE l.id=$1 AND i.chapter_number=$2
          AND c.slug='harrison-22e-medicina'
    `, lessonID, chapterNo).Scan(&sourcePDFPage)
    if err != nil {
        return harrison22eChapterNavigation{}, err
    }
    navigation := harrison22eChapterJump(content, sourcePDFPage)
    if line, ok := harrison22eChapterHeadingLine(content, chapterNo, sourcePDFPage); ok {
        if page := harrison22ePageForLine(content, line); page >= 0 {
            navigation.Page = page
            navigation.LineIndex = line
            navigation.Approximate = false
            navigation.Basis = "chapter_heading"
        }
    }
    return navigation, nil
}
