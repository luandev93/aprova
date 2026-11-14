package httpserver

import (
    "fmt"
    "sort"
    "strings"
)

const harrison22eDefaultPageLines = 450
const harrison22eBoundarySearchLines = 60
const harrison22eMaxSearchCharacters = 120

type harrison22eReadingPage struct {
    ContentMarkdown string `json:"content_markdown"`
    Page int `json:"page"`
    StartLine int `json:"start_line"`
    TotalPages int `json:"total_pages"`
    TotalLines int `json:"total_lines"`
    NextPage *int `json:"next_page"`
}

func harrison22eNormalizeLines(content string) []string {
    return strings.Split(strings.ReplaceAll(content, "\r\n", "\n"), "\n")
}

// A boundary follows a blank line and begins at nonblank text. Do not leave a
// figure on the previous page when its source caption follows that blank.
func harrison22eSafeBoundary(lines []string, cut int) bool {
    if cut <= 0 || cut >= len(lines) ||
        strings.TrimSpace(lines[cut-1]) != "" ||
        strings.TrimSpace(lines[cut]) == "" {
        return false
    }
    previous := cut - 2
    for previous >= 0 && strings.TrimSpace(lines[previous]) == "" {
        previous--
    }
    before := ""
    if previous >= 0 { before = strings.TrimSpace(lines[previous]) }
    after := strings.ToUpper(strings.TrimSpace(lines[cut]))
    if strings.HasPrefix(before, "![") && strings.HasPrefix(after, "**FIGURA") {
        return false
    }
    if strings.HasPrefix(before, "**FIGURA") && strings.HasPrefix(after, "![") {
        return false
    }
    return true
}

// harrison22ePageStarts returns deterministic, half-open page offsets. It
// prefers nearby Markdown paragraph boundaries (within 60 lines) to avoid
// splitting tables or image/caption pairs. A long unbroken block retains a
// strictly bounded 450-line fallback. The complete source can always be
// reconstructed by joining the slices in order, with no dropped lines.
func harrison22ePageStarts(lines []string) []int {
    starts := []int{0}
    start := 0
    for start+harrison22eDefaultPageLines < len(lines) {
        target := start+harrison22eDefaultPageLines
        best := target
        bestDistance := harrison22eBoundarySearchLines+1
        first := target-harrison22eBoundarySearchLines
        if first <= start { first = start+1 }
        last := target+harrison22eBoundarySearchLines
        if last >= len(lines) { last = len(lines)-1 }
        for candidate:=first; candidate<=last; candidate++ {
            if !harrison22eSafeBoundary(lines,candidate) { continue }
            distance := candidate-target
            if distance<0 { distance = -distance }
            if distance<bestDistance {
                best,bestDistance=candidate,distance
            }
        }
        starts=append(starts,best)
        start=best
    }
    return append(starts,len(lines))
}

func harrison22ePageCount(content string) int {
    return len(harrison22ePageStarts(harrison22eNormalizeLines(content)))-1
}

func harrison22ePageForLine(content string, line int) int {
    lines := harrison22eNormalizeLines(content)
    if line<0 || line>=len(lines) { return -1 }
    bounds := harrison22ePageStarts(lines)
    return sort.Search(len(bounds)-1, func(i int) bool { return bounds[i+1]>line })
}

// Private reading returns one bounded source window rather than the entire
// part. Both admin/student pagination and saved bookmarks use these bounds.
func harrison22ePaginate(content string, page int) (harrison22eReadingPage, error) {
    lines := harrison22eNormalizeLines(content)
    bounds := harrison22ePageStarts(lines)
    pages := len(bounds)-1
    if page<0 || page>=pages {
        return harrison22eReadingPage{},fmt.Errorf("page must be between 0 and %d",pages-1)
    }
    out := harrison22eReadingPage{
        ContentMarkdown:strings.Join(lines[bounds[page]:bounds[page+1]],"\n"),
        Page:page, StartLine:bounds[page], TotalPages:pages, TotalLines:len(lines),
    }
    if page+1<pages { next:=page+1; out.NextPage=&next }
    return out,nil
}

func harrison22eFindLine(content, phrase string) int {
    phrase = strings.TrimSpace(phrase)
    if phrase == "" || len([]rune(phrase)) > harrison22eMaxSearchCharacters {
        return -1
    }
    normalized := strings.ReplaceAll(content, "\r\n", "\n")
    where := strings.Index(strings.ToLower(normalized), strings.ToLower(phrase))
    if where < 0 { return -1 }
    return strings.Count(normalized[:where], "\n")
}
