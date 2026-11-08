package httpserver

import (
    "fmt"
    "strings"
)

const harrison22eDefaultPageLines = 450
const harrison22eMaxSearchCharacters = 120

type harrison22eReadingPage struct {
    ContentMarkdown string `json:"content_markdown"`
    Page int `json:"page"`
    TotalPages int `json:"total_pages"`
    TotalLines int `json:"total_lines"`
    NextPage *int `json:"next_page"`
}

// harrison22ePaginate returns a bounded text window so the private reader
// does not transfer a multi-megabyte Markdown part in a single API response.
func harrison22ePaginate(content string, page int) (harrison22eReadingPage, error) {
    normalized := strings.ReplaceAll(content, "\r\n", "\n")
    lines := strings.Split(normalized, "\n")
    count := len(lines)
    pages := (count + harrison22eDefaultPageLines - 1) / harrison22eDefaultPageLines
    if page < 0 || page >= pages {
        return harrison22eReadingPage{}, fmt.Errorf("page must be between 0 and %d", pages-1)
    }
    start := page * harrison22eDefaultPageLines
    end := start + harrison22eDefaultPageLines
    if end > count { end = count }
    out := harrison22eReadingPage{
        ContentMarkdown: strings.Join(lines[start:end], "\n"),
        Page: page, TotalPages: pages, TotalLines: count,
    }
    if page+1 < pages { n := page+1; out.NextPage = &n }
    return out, nil
}

// harrison22eFindLine searches the full source server-side and returns an
// index only. Search never returns the full licensed work.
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
