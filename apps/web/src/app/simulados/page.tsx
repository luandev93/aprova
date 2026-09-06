"use client";

import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { TargetIcon } from "@/components/icons";

export default function SimuladosPage() {
  const { user, loading } = useAuth();

  if (loading) return <p className="p-8">Carregando...</p>;
  if (!user) return <p className="p-8">Entre para acessar os simulados.</p>;

  return (
    <AppShell user={user}>
      <div>
        <p className="eyebrow" style={{ color: "var(--primary)" }}>Área de prova</p>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: "6px 0" }}>Simulados</h1>
        <p style={{ fontSize: 13, color: "var(--muted)" }}>Simulados disponíveis para treinamento.</p>
      </div>
      <section className="panel" style={{ marginTop: 20 }}>
        <div className="course-icon"><TargetIcon size={22} /></div>
        <h2 style={{ margin: "0 0 6px", fontSize: 17 }}>Nenhum simulado disponível</h2>
        <p style={{ margin: 0, color: "var(--muted)", fontSize: 12 }}>Os simulados aparecerão aqui quando forem liberados.</p>
      </section>
    </AppShell>
  );
}
