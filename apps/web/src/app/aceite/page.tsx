"use client";

import { useEffect, useMemo } from "react";

function safeDestination() {
  if (typeof window === "undefined") return "/";
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/aceite") ? next : "/";
}

export default function LegalAcceptancePage() {
  const destination = useMemo(() => safeDestination(), []);

  useEffect(() => {
    // Legal acceptance is temporarily disabled. Use a hard navigation instead
    // of client-side routing so a stale authenticated state cannot keep the
    // user trapped on this legacy route.
    window.location.replace(destination);
  }, [destination]);

  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        padding: 24,
        background: "#f4f7fb",
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: 420,
          padding: 28,
          borderRadius: 16,
          background: "#fff",
          boxShadow: "0 18px 50px rgba(15, 23, 42, 0.10)",
          textAlign: "center",
        }}
      >
        <h1 style={{ margin: 0, fontSize: 22 }}>Redirecionando...</h1>
        <p style={{ margin: "10px 0 18px", color: "#64748b", fontSize: 14 }}>
          Esta etapa está temporariamente desativada.
        </p>
        <button
          type="button"
          onClick={() => window.location.replace(destination)}
          style={{
            width: "100%",
            border: 0,
            borderRadius: 10,
            padding: "12px 16px",
            background: "#2563eb",
            color: "#fff",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Continuar para O APROVADO
        </button>
      </section>
    </main>
  );
}
