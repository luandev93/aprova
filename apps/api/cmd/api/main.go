// Command api is the APROVA backend: HTTP API + admin CRUD over the same
// Go service, backed by PostgreSQL and Firebase-verified identity.
package main

import (
	"context"
	"log"
	"net/http"
	"os/signal"
	"syscall"
	"time"

	"github.com/luandev93/aprova/apps/api/internal/auth"
	"github.com/luandev93/aprova/apps/api/internal/billing"
	"github.com/luandev93/aprova/apps/api/internal/config"
	"github.com/luandev93/aprova/apps/api/internal/db"
	"github.com/luandev93/aprova/apps/api/internal/httpserver"
)

func main() {
	if err := run(); err != nil {
		log.Fatal(err)
	}
}

func run() error {
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	cfg, err := config.Load()
	if err != nil {
		return err
	}

	pool, err := db.NewPool(ctx, cfg.DatabaseURL)
	if err != nil {
		return err
	}
	defer pool.Close()

	verifier, err := auth.NewVerifier(ctx, cfg.FirebaseProjectID, cfg.FirebaseCredentialsPath)
	if err != nil {
		return err
	}

	var router http.Handler
	if cfg.AsaasAPIKey == "" {
		router = httpserver.NewRouter(pool, verifier, cfg.AllowedOrigins)
	} else {
		asaasClient, err := billing.NewAsaasClient(cfg.AsaasAPIKey, cfg.AsaasEnvironment, nil)
		if err != nil {
			return err
		}
		router = httpserver.NewRouterWithAsaas(
			pool,
			verifier,
			cfg.AllowedOrigins,
			asaasClient,
			cfg.CheckoutCallbackBaseURL,
			cfg.AsaasWebhookToken,
		)
	}

	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           router,
		ReadHeaderTimeout: 5 * time.Second,
	}

	go func() {
		<-ctx.Done()
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		_ = srv.Shutdown(shutdownCtx)
	}()

	log.Printf("aprova api listening on :%s", cfg.Port)
	if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
		return err
	}
	return nil
}
