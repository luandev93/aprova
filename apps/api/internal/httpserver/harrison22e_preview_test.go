package httpserver

import (
    "path/filepath"
    "testing"
)

func TestHarrison22EFigureFilenameVariants(t *testing.T) {
    accepted := []string{
        "fig_71-1_p526.png",
        "fig_22-1_p195_2.png", // actual page variant in original part 02
        "fig_170-1_p1351.png",
    }
    for _, filename := range accepted {
        if !harrison22eFigurePattern.MatchString(filename) {
            t.Errorf("legitimate figure filename rejected: %s", filename)
        }
    }
    rejected := []string{"../secret.png", "fig_2-1_p100.png/evil", "evil.txt", "fig_2-1_p33.png?download=1"}
    for _, filename := range rejected {
        if harrison22eFigurePattern.MatchString(filename) {
            t.Errorf("unsafe figure filename accepted: %s", filename)
        }
    }
}

func TestHarrison22EArchiveMapping(t *testing.T) {
    root := t.TempDir()
    t.Setenv("APROVA_HARRISON22E_ZIP_DIR", root)
    t.Setenv("APROVA_HARRISON22E_ZIP_PATH", "")
    for part, packageNo := range harrison22ePartPackages {
        expected := filepath.Join(root, "Harrison_22E_PTBR_parte"+string(rune('0'+packageNo))+"_de_4.zip")
        actual := harrison22eArchiveForPart(part)
        if actual != expected {
            t.Errorf("part %s: expected %s, got %s", part, expected, actual)
        }
    }
    if len(harrison22ePartPackages) != 20 {
        t.Fatalf("expected 20 parts, got %d", len(harrison22ePartPackages))
    }
    for _, part := range []string{"00", "21", "..", "01/../../etc"} {
        if actual := harrison22eArchiveForPart(part); actual != "" {
            t.Errorf("unexpected archive for invalid part %s: %s", part, actual)
        }
    }

    // Backwards compatibility applies only to the source's first package.
    t.Setenv("APROVA_HARRISON22E_ZIP_DIR", "")
    t.Setenv("APROVA_HARRISON22E_ZIP_PATH", "/private/part1.zip")
    if got := harrison22eArchiveForPart("05"); got != "/private/part1.zip" {
        t.Fatalf("old private staging path not supported for part 05: %s", got)
    }
    if got := harrison22eArchiveForPart("04"); got != "" {
        t.Fatalf("single ZIP must never masquerade as media for part 04: %s", got)
    }
}
