package httpserver

import (
    "regexp"
    "strings"
)

// The page renderer accepts only text explicitly supplied in the original
// source. A caption is linked if and only if its figure label has exactly one
// standalone bold heading in that same part. Ambiguous cases remain unchanged.
var harrison22eImageHeading = regexp.MustCompile("(?i)^!\\[(FIGURA[[:space:]]+[^]]+)\\]\\([^\\r\\n]+\\)[[:space:]]*$")
var harrison22eCaptionHeading = regexp.MustCompile("(?i)^\\*\\*(FIGURA[[:space:]]+[0-9]+-[0-9]+)(?:[[:space:]]|[.]|\\*\\*)")

func harrison22eNormalizeFigureLabel(label string) string {
    return strings.ToUpper(strings.Join(strings.Fields(label), " "))
}

// harrison22eCaptionsForPage finds only unique, complete source captions for
// images on the requested page. Never synthesizes captions, removes text, or
// publishes extra chapters; used after admin/student authorization.
func harrison22eCaptionsForPage(fullContent, pageContent string) map[string]string {
    result := make(map[string]string)
    requested := make(map[string]string)
    for _, line := range strings.Split(strings.ReplaceAll(pageContent, "\r\n", "\n"), "\n") {
        found := harrison22eImageHeading.FindStringSubmatch(strings.TrimSpace(line))
        if found == nil { continue }
        normalized := harrison22eNormalizeFigureLabel(found[1])
        requested[normalized] = found[1]
    }
    if len(requested) == 0 { return result }

    lines := strings.Split(strings.ReplaceAll(fullContent, "\r\n", "\n"), "\n")
    foundPositions := make(map[string][]int, len(requested))
    for i, line := range lines {
        header := harrison22eCaptionHeading.FindStringSubmatch(strings.TrimSpace(line))
        if header == nil { continue }
        label := harrison22eNormalizeFigureLabel(header[1])
        if _, relevant := requested[label]; relevant {
            foundPositions[label] = append(foundPositions[label], i)
        }
    }
    for label, positions := range foundPositions {
        // Identical caption labels appearing more than once are ambiguous.
        if len(positions) != 1 { continue }
        start := positions[0]
        captionLines := make([]string, 0, 12)
        complete := false
        totalLength := 0
        for offset := 0; offset < 25 && start+offset < len(lines); offset++ {
            current := strings.TrimSpace(lines[start+offset])
            if current == "" { complete = true; break }
            if offset > 0 && (strings.HasPrefix(current, "![") ||
                strings.HasPrefix(current, "|") ||
                strings.HasPrefix(current, "## ") ||
                strings.HasPrefix(current, "---")) { break }
            totalLength += len(current)
            if totalLength > 2400 { break }
            captionLines = append(captionLines, current)
        }
        // Only complete, bounded paragraphs; any other case requires review.
        if !complete || len(captionLines) == 0 { continue }
        result[requested[label]] = strings.Join(captionLines, " ")
    }
    return result
}
