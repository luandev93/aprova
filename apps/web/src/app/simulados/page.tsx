"use client";

import { useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { TargetIcon } from "@/components/icons";

export default function SimuladosPage() {
  const { user, loading } = useAuth();
  const [module, setModule] = useState("all");
  const [subject, setSubject] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [quantity, setQuantity] = useState("20");
  const [duration, setDuration] = useState("60");
  const [mode, setMode] = useState("complete");

  if (loading) return <p className="p-8">Carregando...</p>;
  if (!user) return <p className="p-8">Entre para acessar os simulados.</p>;

  const field = "btn-secondary";

  return <AppShell user={user}>
    <div>
      <p className="eyebrow" style={{ color: "var(--primary)" }}>Área de prova</p>
      <h1 style={{ fontSize: 28, fontWeight: 800, margin: "6px 0" }}>Simulados</h1>
      <p style={{ fontSize: 13, color: "var(--muted)" }}>Monte o treino pelo conteúdo que deseja revisar.</p>
    </div>

    <section className="panel" style={{ marginTop: 20 }}>
      <div className="panel-title"><h2>Filtros</h2><span>defina o treino</span></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
        <label style={{ display: "grid", gap: 5, fontSize: 11 }}><span>Módulo</span><select className={field} value={module} onChange={e=>setModule(e.target.value)}><option value="all">Todos os módulos</option></select></label>
        <label style={{ display: "grid", gap: 5, fontSize: 11 }}><span>Matéria</span><select className={field} value={subject} onChange={e=>setSubject(e.target.value)}><option value="all">Todas as matérias</option></select></label>
        <label style={{ display: "grid", gap: 5, fontSize: 11 }}><span>Dificuldade</span><select className={field} value={difficulty} onChange={e=>setDifficulty(e.target.value)}><option value="all">Todas</option><option value="easy">Fácil</option><option value="medium">Média</option><option value="hard">Difícil</option></select></label>
        <label style={{ display: "grid", gap: 5, fontSize: 11 }}><span>Questões</span><select className={field} value={quantity} onChange={e=>setQuantity(e.target.value)}><option value="10">10</option><option value="20">20</option><option value="30">30</option><option value="50">50</option><option value="80">80</option></select></label>
        <label style={{ display: "grid", gap: 5, fontSize: 11 }}><span>Tempo</span><select className={field} value={duration} onChange={e=>setDuration(e.target.value)}><option value="30">30 min</option><option value="60">60 min</option><option value="90">90 min</option><option value="120">120 min</option><option value="none">Sem limite</option></select></label>
        <label style={{ display: "grid", gap: 5, fontSize: 11 }}><span>Modo</span><select className={field} value={mode} onChange={e=>setMode(e.target.value)}><option value="complete">Simulado completo</option><option value="subject">Por matéria</option><option value="wrong">Revisão de erros</option></select></label>
      </div>
    </section>

    <section className="panel" style={{ marginTop: 18 }}>
      <div className="course-icon"><TargetIcon size={22} /></div>
      <h2 style={{ margin: "0 0 6px", fontSize: 17 }}>Nenhum simulado disponível</h2>
      <p style={{ margin: 0, color: "var(--muted)", fontSize: 12 }}>Os filtros já estão preparados para o banco de simulados. Quando houver provas cadastradas, esta tela mostrará somente as opções compatíveis com o módulo e as matérias liberadas.</p>
    </section>
  </AppShell>;
}
