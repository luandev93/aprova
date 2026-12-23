package httpserver

import (
	"net/http"

	"github.com/go-chi/chi/v5/middleware"
)

// compressionLevel: 5 é o ponto em que o JSON de aula (texto em português)
// já encolhe ~70% sem pesar na CPU de uma instância pequena do Cloud Run.
const compressionLevel = 5

// compressMiddleware comprime (gzip) as respostas de texto e JSON para quem
// aceita (todo navegador aceita). Sem isso uma aula de 385 KB vai inteira pela
// rede; com isso vão ~110 KB. Só os tipos abaixo são comprimidos: imagens e
// outros binários (PDF, figuras do Harrison) já vêm comprimidos.
func compressMiddleware() func(http.Handler) http.Handler {
	return middleware.Compress(compressionLevel,
		"application/json",
		"text/plain",
		"text/html",
		"text/css",
		"application/javascript",
	)
}
