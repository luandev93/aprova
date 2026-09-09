"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { TopicPieChart } from "@/components/topic-pie-chart";
import { LoadingScreen } from "@/components/loading-screen";
import { ImageIcon, SunIcon, MoonIcon, MonitorIcon } from "@/components/icons";
import { apiFetch } from "@/lib/api";
import { useTheme } from "@/components/theme-provider";
import { toUserMessage } from "@/lib/errors";
import { getTopicPerformance, type TopicPerformance } from "@/lib/student-api";

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const { theme, setTheme } = useTheme();
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [topicPerformance, setTopicPerformance] = useState<TopicPerformance>({ correct: [], wrong: [] });
  const [performanceLoading, setPerformanceLoading] = useState(true);
  const [performanceError, setPerformanceError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let url = "";
    if (!user) return;
    apiFetch("/api/student/avatar")
      .then((r) => (r.ok ? r.blob() : null))
      .then((blob) => {
        if (blob) {
          url = URL.createObjectURL(blob);
          setFileUrl(url);
        }
      })
      .catch(() => undefined);
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setPerformanceLoading(true);
    getTopicPerformance()
      .then((data) => {
        if (active) {
          setTopicPerformance(data);
          setPerformanceError("");
        }
      })
      .catch((error) => {
        if (active) setPerformanceError(toUserMessage(error));
      })
      .finally(() => {
        if (active) setPerformanceLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (loading) return <LoadingScreen />;
  if (!user) return <p className="p-8">Entre para acessar seu perfil.</p>;

  async function upload(file: File) {
    setUploading(true);
    setMessage("");
    try {
      const form = new FormData();
      form.append("avatar", file);
      const res = await apiFetch("/api/student/avatar", { method: "PUT", body: form });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "falha no upload");
      }
      const blob = await apiFetch("/api/student/avatar").then((r) => r.blob());
      const url = URL.createObjectURL(blob);
      setFileUrl(url);
      setMessage("Foto atualizada.");
    } catch (error) {
      setMessage(toUserMessage(error));
    } finally {
      setUploading(false);
    }
  }

  async function resetAnswers() {
    setResetting(true);
    setMessage("");
    try {
      const res = await apiFetch("/api/student/progress/answers", { method: "DELETE" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "falha ao resetar respostas");
      }
      const result = (await res.json()) as { attempts_deleted: number; mock_exams_deleted: number };
      setTopicPerformance({ correct: [], wrong: [] });
      setResetDialogOpen(false);
      setMessage(
        result.attempts_deleted > 0 || result.mock_exams_deleted > 0
          ? "Respostas e simulados resetados. Você pode recomeçar as questões."
          : "Não havia respostas salvas para resetar.",
      );
    } catch (error) {
      setMessage(toUserMessage(error));
    } finally {
      setResetting(false);
    }
  }

  return (
    <AppShell user={user}>
      <div>
        <p className="eyebrow" style={{ color: "var(--primary)" }}>Minha conta</p>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: "6px 0" }}>Meu Perfil</h1>
        <p style={{ fontSize: 13, color: "var(--muted)" }}>Foto, tema e dados de estudo.</p>
      </div>

      {performanceLoading ? (
        <section className="panel" style={{ marginTop: 20 }} aria-live="polite">
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 13 }}>Carregando diagnóstico por tópico...</p>
        </section>
      ) : performanceError ? (
        <div className="notice" style={{ marginTop: 20 }} role="alert">{performanceError}</div>
      ) : (
        <div className="profile-chart-grid">
          <TopicPieChart
            title="Acertos por tópico"
            description="Último resultado de cada questão, organizado pelo edital."
            items={topicPerformance.correct}
            tone="correct"
          />
          <TopicPieChart
            title="Erros por tópico"
            description="Tópicos que mais precisam de revisão e reforço."
            items={topicPerformance.wrong}
            tone="wrong"
          />
        </div>
      )}

      <div className="dashboard-grid" style={{ marginTop: 20 }}>
        <section className="panel">
          <div className="panel-title"><h2>Foto de perfil</h2><span>máx. 2 MB</span></div>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div className="avatar" style={{ width: 82, height: 82, fontSize: 24 }}>
              {fileUrl
                ? <img src={fileUrl} alt="Foto de perfil" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : (user.email?.[0] ?? "A").toUpperCase()}
            </div>
            <div>
              <p style={{ margin: 0, fontWeight: 700 }}>{user.displayName || "Aluno"}</p>
              <p style={{ margin: "4px 0 12px", fontSize: 12, color: "var(--muted)" }}>{user.email}</p>
              <button type="button" className="btn-secondary" onClick={() => inputRef.current?.click()} disabled={uploading}>
                <ImageIcon size={17} />{uploading ? "Enviando..." : "Escolher foto"}
              </button>
              <input
                ref={inputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                hidden
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) upload(file);
                }}
              />
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-title"><h2>Tema</h2></div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 9 }}>
            {([
              ["system", "Automático", MonitorIcon],
              ["light", "Claro", SunIcon],
              ["dark", "Escuro", MoonIcon],
            ] as const).map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                onClick={() => setTheme(value)}
                className="btn-secondary"
                style={{
                  justifyContent: "center",
                  borderColor: theme === value ? "var(--primary)" : "var(--line)",
                  background: theme === value ? "var(--primary-soft)" : "var(--surface)",
                }}
              >
                <Icon size={17} />{label}
              </button>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-title"><h2>Dados de estudo</h2><span>ação irreversível</span></div>
          <p style={{ margin: "0 0 14px", fontSize: 13, lineHeight: 1.6, color: "var(--muted)" }}>
            Apaga suas respostas e simulados para refazer as questões desde o início.
            Aulas concluídas, acesso aos cursos, foto e preferências serão preservados.
          </p>
          <button
            type="button"
            className="btn-secondary"
            style={{ color: "var(--danger)", borderColor: "var(--danger)" }}
            onClick={() => setResetDialogOpen(true)}
            disabled={resetting}
          >
            {resetting ? "Resetando..." : "Resetar respostas"}
          </button>
        </section>
      </div>

      {message && <div className="notice" style={{ marginTop: 16 }}>{message}</div>}

      <ConfirmDialog
        open={resetDialogOpen}
        title="Resetar todas as respostas?"
        description="Suas tentativas e simulados serão apagados permanentemente. Aulas concluídas, cursos liberados, foto e tema não serão alterados."
        confirmLabel={resetting ? "Resetando..." : "Resetar respostas"}
        onConfirm={() => {
          if (!resetting) void resetAnswers();
        }}
        onCancel={() => {
          if (!resetting) setResetDialogOpen(false);
        }}
      />
    </AppShell>
  );
}
