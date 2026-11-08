package httpserver

import (
    "strings"
    "testing"
)

func TestHarrison22EReadingPaginationPreservesAllLines(t *testing.T) {
    sourceLines := make([]string, 1149)
    for i := range sourceLines {
        sourceLines[i] = strings.Repeat("Capítulo—", 2) + " linha teste"
    }
    sourceLines[0] = "Primeira linha"
    sourceLines[450] = "Início da segunda página"
    sourceLines[900] = "Início da terceira página"
    sourceLines[1148] = "Última linha"
    source := strings.Join(sourceLines, "\n")
    var reassembled []string
    for page := 0; page < 3; page++ {
        result, err := harrison22ePaginate(source, page)
        if err != nil { t.Fatal(err) }
        if result.TotalLines != len(sourceLines) || result.TotalPages != 3 {
            t.Fatalf("bad metadata: %+v", result)
        }
        reassembled = append(reassembled, strings.Split(result.ContentMarkdown, "\n")...)
        if page < 2 && (result.NextPage == nil || *result.NextPage != page+1) {
            t.Fatalf("page %d missing next page", page)
        }
        if page == 2 && result.NextPage != nil {
            t.Fatalf("unexpected extra page after last content")
        }
    }
    if strings.Join(reassembled, "\n") != source {
        t.Fatal("chunking lost, moved or duplicated source lines")
    }
    for _, invalid := range []int{-1, 3, 999} {
        if _, err := harrison22ePaginate(source, invalid); err == nil {
            t.Fatalf("out-of-bounds page %d accepted", invalid)
        }
    }
}

func TestHarrison22EReaderSearchAndBoundaries(t *testing.T) {
    lines := make([]string, 1005)
    for i := range lines { lines[i] = "Texto sintético" }
    lines[901] = "Marcador exclusivo: FIGURA 170-1"
    original := strings.Join(lines, "\n")
    if got := harrison22eFindLine(original, "figura 170-1"); got != 901 {
        t.Fatalf("search should inspect entire source, got line %d", got)
    }
    if got := harrison22eFindLine(original, ""); got != -1 {
        t.Fatalf("blank search should not match: %d", got)
    }
    if got := harrison22eFindLine(original, strings.Repeat("a", 121)); got != -1 {
        t.Fatalf("overlong search should not match: %d", got)
    }
    if got := harrison22eFindLine(original, "não existe"); got != -1 {
        t.Fatalf("unknown search should not match: %d", got)
    }
    result, err := harrison22ePaginate("One line", 0)
    if err != nil || result.TotalPages != 1 || result.ContentMarkdown != "One line" {
        t.Fatalf("one-line source not preserved: %+v, %v", result, err)
    }
}
