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
    starts := harrison22ePageStarts(sourceLines)
    var reassembled []string
    for page := 0; page < 3; page++ {
        result, err := harrison22ePaginate(source, page)
        if err != nil { t.Fatal(err) }
        if result.TotalLines != len(sourceLines) || result.TotalPages != 3 {
            t.Fatalf("bad metadata: %+v", result)
        }
        if result.StartLine != starts[page] {
            t.Fatalf("page %d start_line=%d, expected %d", page, result.StartLine, starts[page])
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


func TestHarrison22ESafePaginationProtectsTableAndImageCaption(t *testing.T) {
    lines := make([]string,1110)
    for i:=range lines {
        lines[i]="Synthetic paragraph"
        if i%11==0 {lines[i]=""}
    }
    lines[439]=""
    for i:=440;i<480;i++ {lines[i]="| Synthetic col A | Synthetic col B |"}
    lines[440]="| Column | Value |"
    lines[441]="| --- | --- |"
    lines[480]=""
    lines[881]="![FIGURA 10-1](imagens_parte_10/fig_10-1_p99.png)"
    lines[882]=""
    lines[883]="**FIGURA 10-1** Synthetic description."
    lines[884]=""
    content := strings.Join(lines,"\n")
    count := harrison22ePageCount(content)
    if count<2 {t.Fatalf("expected multiple pages, got %d",count)}
    var actual []string
    for page:=0;page<count;page++ {
        result,err:=harrison22ePaginate(content,page)
        if err!=nil {t.Fatal(err)}
        if result.TotalPages!=count || result.TotalLines!=len(lines) {
            t.Fatalf("pagination metadata inconsistent on page %d: %+v",page,result)
        }
        pageLines:=strings.Split(result.ContentMarkdown,"\n")
        if len(pageLines)>harrison22eDefaultPageLines+harrison22eBoundarySearchLines {
            t.Fatalf("page %d unbounded: %d lines",page,len(pageLines))
        }
        actual=append(actual,pageLines...)
    }
    if strings.Join(actual,"\n")!=content {
        t.Fatal("adaptive pagination reordered, removed or duplicated source text")
    }
    tablePage:=harrison22ePageForLine(content,440)
    if harrison22ePageForLine(content,479)!=tablePage {
        t.Fatal("table split across two pages")
    }
    figurePage:=harrison22ePageForLine(content,881)
    if harrison22ePageForLine(content,883)!=figurePage {
        t.Fatal("source image and adjacent caption split across pages")
    }
    for _,line:=range []int{0,439,440,450,479,480,881,882,883,1099} {
        page:=harrison22ePageForLine(content,line)
        if page<0 || page>=count {t.Fatalf("line %d mapped outside pages: %d",line,page)}
        result,err:=harrison22ePaginate(content,page)
        if err!=nil {t.Fatal(err)}
        // Find the expected original line within the returned page window.
        if lines[line]!="Synthetic paragraph" && lines[line]!="" &&
            !strings.Contains(result.ContentMarkdown,lines[line]) {
            t.Fatalf("line %d not found within mapped page %d",line,page)
        }
    }
    if got:=harrison22ePageForLine(content,-1);got!=-1 {t.Fatalf("invalid line: %d",got)}
    if got:=harrison22ePageForLine(content,len(lines));got!=-1 {t.Fatalf("invalid line: %d",got)}
    if found:=harrison22eFindLine(content,"FIGURA 10-1");found!=881 {
        t.Fatalf("full-text lookup returned line %d",found)
    }
    if pg:=harrison22ePageForLine(content,881);pg!=figurePage {
        t.Fatalf("search result mapped to wrong page %d",pg)
    }
}

func TestHarrison22EAdaptivePageCountNotFixedLineCeiling(t *testing.T) {
    // An explicit paragraph boundary after line 450 can reduce the number
    // of pages. Saved positions must never use ceil(lines/450).
    lines:=make([]string,901)
    for i:=range lines {lines[i]="Continuous synthetic paragraph"}
    lines[460]=""
    lines[461]="Second safe paragraph"
    content:=strings.Join(lines,string(rune(10)))
    if fixed:=(len(lines)+harrison22eDefaultPageLines-1)/harrison22eDefaultPageLines;fixed!=3 {
        t.Fatalf("unexpected fixed ceiling %d",fixed)
    }
    if count:=harrison22ePageCount(content);count!=2 {
        t.Fatalf("expected two adaptive pages, got %d",count)
    }
    if page:=harrison22ePageForLine(content,900);page!=1 {
        t.Fatalf("last line must map to last actual page, got %d",page)
    }
    if _,err:=harrison22ePaginate(content,2);err==nil {
        t.Fatal("out-of-range page accepted using obsolete fixed ceiling")
    }
}
