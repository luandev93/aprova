package httpserver

import (
    "archive/zip"
    "fmt"
    "io"
    "net/http"

    "github.com/go-chi/chi/v5"
)

// Call only *after* the caller has passed its administrative or student
// authorization guard. The ZIPs remain private and are mounted read-only.
func serveHarrison22eAsset(w http.ResponseWriter, req *http.Request) {
    partNo, image := chi.URLParam(req, "part"), chi.URLParam(req, "image")
    if !harrison22ePartPattern.MatchString(partNo) || !harrison22eFigurePattern.MatchString(image) {
        writeError(w, http.StatusBadRequest, "invalid asset path")
        return
    }
    archive := harrison22eArchiveForPart(partNo)
    if archive == "" {
        writeError(w, http.StatusServiceUnavailable, "editorial media not mounted")
        return
    }
    reader, err := zip.OpenReader(archive)
    if err != nil {
        writeError(w, http.StatusServiceUnavailable, "editorial media unavailable")
        return
    }
    defer reader.Close()
    wanted := fmt.Sprintf("imagens_parte_%s/%s", partNo, image)
    for _, file := range reader.File {
        if file.Name != wanted { continue }
        if file.UncompressedSize64 > 8<<20 {
            writeError(w, http.StatusRequestEntityTooLarge, "asset too large")
            return
        }
        body, err := file.Open()
        if err != nil {
            writeError(w, http.StatusInternalServerError, "read asset")
            return
        }
        defer body.Close()
        w.Header().Set("Content-Type", "image/png")
        w.Header().Set("Cache-Control", "private, no-store")
        w.Header().Set("X-Content-Type-Options", "nosniff")
        _, _ = io.Copy(w, io.LimitReader(body, 8<<20))
        return
    }
    writeError(w, http.StatusNotFound, "asset not found")
}
