"use client";

import { AppForm } from "@/components/app-form";
import { useEffect, useRef, useState } from "react";
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from "firebase/auth";
import { useAuth } from "@/components/auth-provider";
import { PageHeading } from "@/components/page-heading";
import { AppShell } from "@/components/app-shell";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { TopicPieChart } from "@/components/topic-pie-chart";
import { LoadingScreen } from "@/components/loading-screen";
import { FoxAvatarPicker } from "@/components/fox-avatar-picker";
import { ImageIcon, SunIcon, MoonIcon, MonitorIcon, LockIcon } from "@/components/icons";
import { apiFetch } from "@/lib/api";
import { getFirebaseAuth } from "@/lib/firebase";
import { useTheme } from "@/components/theme-provider";
import { toUserMessage } from "@/lib/errors";
import {
  getStudentModules,
  getStudyTime,
  getTopicPerformance,
  type StudentModuleSummary,
  type StudyTime,
  type TopicPerformance,
} from "@/lib/student-api";

function formatDuration(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours === 0 && minutes === 0) return "menos de 1 min";
  if (hours === 0) return `${minutes} min`;
  return `${hours}h ${minutes}min`;
}

/**
 * Last 7 calendar dates (oldest first), each paired with its recorded
 * seconds (0 when the day has no row at all). Built in UTC to match
 * study_date, which the backend stamps with Postgres's CURRENT_DATE — doing
 * this in the browser's local time could shift the key by a day and miss
 * the lookup depending on the viewer's timezone and time of day.
 */
function lastSevenDays(byDay: StudyTime["by_day"]) {
  const seconds = new Map(byDay.map((d) => [d.date, d.seconds]));
  const days: { date: string; label: string; seconds: number }[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    const date = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("pt-BR", { weekday: "short", timeZone: "UTC" }).replace(".", "");
    days.push({ date, label, seconds: seconds.get(date) ?? 0 });
  }
  return days;
}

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
  const [modules, setModules] = useState<StudentModuleSummary[]>([]);
  const [selectedModuleIds, setSelectedModuleIds] = useState<string[]>([]);
  const [studyTime, setStudyTime] = useState<StudyTime | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");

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
    getStudentModules()
      .then((data) => {
        if (active) setModules(data);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    getTopicPerformance(selectedModuleIds)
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
  }, [user, selectedModuleIds]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    getStudyTime().then((data) => {
      if (active) setStudyTime(data);
    }).catch(() => undefined);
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
      window.dispatchEvent(new Event("aprova-avatar-updated"));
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

  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    setPasswordMessage("");
    if (newPassword.length < 6) {
      setPasswordMessage("A nova senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage("A confirmação não bate com a nova senha.");
      return;
    }
    setChangingPassword(true);
    try {
      const currentUser = getFirebaseAuth().currentUser;
      if (!currentUser?.email) throw new Error("no authenticated user");
      await reauthenticateWithCredential(currentUser, EmailAuthProvider.credential(currentUser.email, currentPassword));
      await updatePassword(currentUser, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage("Senha alterada com sucesso.");
    } catch (error) {
      const code = (error as { code?: string })?.code;
      if (code === "auth/wrong-password" || code === "auth/invalid-credential") {
        setPasswordMessage("Senha atual incorreta.");
      } else {
        setPasswordMessage(toUserMessage(error));
      }
    } finally {
      setChangingPassword(false);
    }
  }

  return (
    <AppShell user={user}>
      <PageHeading title="Meu Perfil" description="Personalize sua conta e acompanhe o desempenho e o tempo de estudo." eyebrow="Minha conta" />

      {modules.length > 1 && (
        <section className="profile-topic-filter" aria-label="Filtrar desempenho por cargo">
          <div className="profile-topic-filter-copy">
            <strong>Desempenho por cargo</strong>
            <span>Combine um ou mais cargos ou veja todos juntos.</span>
          </div>
          <div className="profile-topic-filter-options">
            <button
              type="button"
              className={selectedModuleIds.length === 0 ? "is-selected" : ""}
              aria-pressed={selectedModuleIds.length === 0}
              onClick={() => {
                setPerformanceLoading(true);
                setSelectedModuleIds([]);
              }}
            >
              Todos
            </button>
            {modules.map((module) => {
              const selected = selectedModuleIds.includes(module.id);
              return (
                <button
                  key={module.id}
                  type="button"
                  className={selected ? "is-selected" : ""}
                  aria-pressed={selected}
                  onClick={() => {
                    setPerformanceLoading(true);
                    setSelectedModuleIds((current) =>
                      current.includes(module.id)
                        ? current.filter((id) => id !== module.id)
                        : [...current, module.id]
                    );
                  }}
                >
                  {module.name}
                </button>
              );
            })}
          </div>
        </section>
      )}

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

      {studyTime && (
        <section className="panel" style={{ marginTop: 20 }}>
          <div className="panel-title">
            <h2>Tempo de estudo</h2>
            <span>{formatDuration(studyTime.total_seconds)} no total</span>
          </div>
          {(() => {
            const days = lastSevenDays(studyTime.by_day);
            const max = Math.max(...days.map((d) => d.seconds), 1);
            return (
              <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 90, marginTop: 6 }}>
                {days.map((d) => (
                  <div key={d.date} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%", justifyContent: "flex-end" }}>
                    <div
                      title={`${d.label}: ${formatDuration(d.seconds)}`}
                      style={{
                        width: "100%",
                        maxWidth: 28,
                        height: `${Math.max(4, (d.seconds / max) * 64)}px`,
                        borderRadius: 6,
                        background: d.seconds > 0 ? "var(--primary)" : "var(--primary-soft)",
                      }}
                    />
                    <span style={{ fontSize: 10, color: "var(--muted)", textTransform: "capitalize" }}>{d.label}</span>
                  </div>
                ))}
              </div>
            );
          })()}
        </section>
      )}

      <div className="dashboard-grid" style={{ marginTop: 20 }}>
        <section className="panel">
          <div className="panel-title"><h2>Foto de perfil</h2><span>privacidade primeiro</span></div>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 18 }}>
            <div className="avatar" style={{ width: 82, height: 82, fontSize: 24, flex: "none" }}>
              {fileUrl
                ? <img src={fileUrl} alt="Foto de perfil" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : (user.email?.[0] ?? "A").toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontWeight: 700 }}>{user.displayName || "Aluno"}</p>
              <p style={{ margin: "4px 0 12px", fontSize: 12, color: "var(--muted)", overflowWrap: "anywhere" }}>{user.email}</p>
              <button type="button" className="btn-secondary" onClick={() => inputRef.current?.click()} disabled={uploading}>
                <ImageIcon size={17} />{uploading ? "Enviando..." : "Enviar minha foto"}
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
              <FoxAvatarPicker onPick={upload} disabled={uploading} />
              <p style={{ margin: "10px 0 0", fontSize: 11.5, lineHeight: 1.5, color: "var(--muted)" }}>
                Você não precisa usar uma foto pessoal. Os avatares de raposa são uma alternativa rápida e preservam sua privacidade.
              </p>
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
          <div className="panel-title"><h2>Senha</h2></div>
          <AppForm onSubmit={changePassword} style={{ display: "grid", gap: 8 }}>
            <label style={{ display: "grid", gap: 4, fontSize: 11 }}>
              <span>Senha atual</span>
              <input
                required
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: 11 }}>
              <span>Nova senha</span>
              <input
                required
                type="password"
                autoComplete="new-password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: 11 }}>
              <span>Confirmar nova senha</span>
              <input
                required
                type="password"
                autoComplete="new-password"
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </label>
            <button type="submit" className="btn-secondary" disabled={changingPassword} style={{ justifyContent: "center" }}>
              <LockIcon size={17} />{changingPassword ? "Alterando..." : "Alterar senha"}
            </button>
            {passwordMessage && <div className="notice" style={{ marginTop: 4 }}>{passwordMessage}</div>}
          </AppForm>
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

