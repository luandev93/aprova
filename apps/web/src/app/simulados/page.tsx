"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { PageHeading } from "@/components/page-heading";
import { AppShell } from "@/components/app-shell";
import { LoadingScreen } from "@/components/loading-screen";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { TargetIcon, PlayIcon, ChevronRightIcon } from "@/components/icons";
import {
  createMockExam,
  getStudyCourse,
  listMockExams,
  type Difficulty,
  type MockExamFeedbackMode,
  type MockExamListItem,
  type MockExamMode,
  type StudySubject,
} from "@/lib/student-api";
import { toUserMessage } from "@/lib/errors";
import { apiFetch } from "@/lib/api";

type CourseOption = { id: string; title: string };
type StudentModule = { courses: CourseOption[] };

const modeLabel: Record<MockExamMode, string> = {
  complete: "Simulado completo",
  subject: "Por matéria",
  wrong: "Revisão de erros",
};

export default function SimuladosPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [courseId, setCourseId] = useState("");
  const [subjects, setSubjects] = useState<StudySubject[]>([]);
  const [subjectId, setSubjectId] = useState("");
  const [difficulty, setDifficulty] = useState<"" | Difficulty>("");
  const [quantity, setQuantity] = useState("20");
  const [duration, setDuration] = useState("60");
  const [mode, setMode] = useState<MockExamMode>("complete");
  const [feedbackMode, setFeedbackMode] = useState<MockExamFeedbackMode>("immediate");
  const [repeatAnswered, setRepeatAnswered] = useState(false);
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);
  const [pastExams, setPastExams] = useState<MockExamListItem[]>([]);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState("");

  useEffect(() => {
    if (!user) return;
    listMockExams()
      .then(setPastExams)
      .catch(() => undefined);
  }, [user]);

  async function resetMockExams() {
    setResetting(true);
    setResetMessage("");
    try {
      const res = await apiFetch("/api/student/progress/mock-exams", { method: "DELETE" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "falha ao resetar simulados");
      }
      const result = (await res.json()) as { attempts_deleted: number; mock_exams_deleted: number };
      setPastExams([]);
      setResetDialogOpen(false);
      setResetMessage(
        result.mock_exams_deleted > 0
          ? "Simulados resetados. Suas respostas de aula não foram alteradas."
          : "Não havia simulados salvos para resetar.",
      );
    } catch (error) {
      setResetMessage(toUserMessage(error));
    } finally {
      setResetting(false);
    }
  }

  useEffect(() => {
    if (!user) return;
    apiFetch("/api/student/modules")
      .then(async (response) => {
        if (!response.ok) {
          const body = await response.json().catch(() => ({}));
          throw new Error(body.error ?? `request failed: ${response.status}`);
        }
        return response.json() as Promise<StudentModule[]>;
      })
      .then((modules) => {
        const byID = new Map<string, CourseOption>();
        for (const mod of modules ?? []) {
          for (const course of mod.courses ?? []) byID.set(course.id, course);
        }
        const list = Array.from(byID.values());
        setCourses(list);
        setCourseId((current) => current || list[0]?.id || "");
        setError("");
      })
      .catch((e) => setError(toUserMessage(e)));
  }, [user]);

  useEffect(() => {
    if (!courseId) return;
    let cancelled = false;
    getStudyCourse(courseId)
      .then((course) => {
        if (cancelled) return;
        setSubjects(course.subjects);
        setSubjectId("");
      })
      .catch((e) => {
        if (!cancelled) setError(toUserMessage(e));
      });
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  if (loading) return <LoadingScreen />;
  if (!user) return <p className="p-8">Entre para acessar os simulados.</p>;

  const field = "select-field";

  function selectCourse(nextCourseId: string) {
    setSubjects([]);
    setSubjectId("");
    setError("");
    setCourseId(nextCourseId);
  }

  async function generate() {
    if (!courseId) {
      setError("Selecione um curso.");
      return;
    }
    if (mode === "subject" && !subjectId) {
      setError("Selecione uma matéria para o modo por matéria.");
      return;
    }
    setError("");
    setGenerating(true);
    try {
      const exam = await createMockExam({
        course_id: courseId,
        mode,
        feedback_mode: feedbackMode,
        subject_id: mode !== "complete" && subjectId ? subjectId : undefined,
        difficulty: difficulty || undefined,
        quantity: Number(quantity),
        duration_minutes: duration === "none" ? undefined : Number(duration),
        repeat_answered: repeatAnswered,
      });
      router.push(`/simulados/${exam.id}`);
    } catch (e) {
      setError(toUserMessage(e));
    } finally {
      setGenerating(false);
    }
  }

  return (
    <AppShell user={user}>
      <PageHeading title="Simulados" description="Escolha o conteúdo, configure o treino e acompanhe seus resultados." eyebrow="Área de prova" />

      <section className="panel" style={{ marginTop: 20, borderColor: "var(--primary)" }}>
        <div className="panel-title">
          <h2>Simulado SEFAZ PE</h2>
          <span>específico</span>
        </div>
        <p className="stat-help" style={{ marginTop: 0 }}>
          1.571 questões do SEFAZ PE que ficaram sem gabarito no material. Simulado sem correção para não perder esse banco.
        </p>
        <Link href="/simulados/sefaz-pe" className="btn-primary" style={{ marginTop: 12, display: "inline-flex" }}>
          Abrir simulado SEFAZ PE
        </Link>
      </section>

      <section className="panel" style={{ marginTop: 20 }}>
        <div className="panel-title">
          <h2>Filtros</h2>
          <span>defina o treino</span>
        </div>
        <div className="simulado-filter-grid">
          <label style={{ display: "grid", gap: 5, fontSize: 11 }}>
            <span>Modo</span>
            <select className={field} value={mode} onChange={(e) => setMode(e.target.value as MockExamMode)}>
              <option value="complete">Simulado completo</option>
              <option value="subject">Por matéria</option>
              <option value="wrong">Revisão de erros</option>
            </select>
          </label>
          <label style={{ display: "grid", gap: 5, fontSize: 11 }}>
            <span>Correção</span>
            <select
              className={field}
              value={feedbackMode}
              onChange={(e) => setFeedbackMode(e.target.value as MockExamFeedbackMode)}
            >
              <option value="immediate">Comentado — feedback imediato</option>
              <option value="traditional">Tradicional — sem comentários</option>
            </select>
            <span style={{ fontSize: 10.5, color: "var(--muted)" }}>
              {feedbackMode === "traditional"
                ? "As respostas são registradas sem mostrar acerto, erro, gabarito ou explicação durante a prova."
                : "Após responder, O APROVADO mostra acerto ou erro, alternativa correta e explicação."}
            </span>
          </label>
          <label style={{ display: "grid", gap: 5, fontSize: 11 }}>
            <span>Curso</span>
            <select className={field} value={courseId} onChange={(e) => selectCourse(e.target.value)}>
              {courses.length === 0 && <option value="">Nenhum curso liberado</option>}
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>
          <label style={{ display: "grid", gap: 5, fontSize: 11 }}>
            <span>Matéria</span>
            <select
              className={field}
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              disabled={mode === "complete" || !courseId || subjects.length === 0}
            >
              <option value="">
                {mode === "complete"
                  ? "Todas (peso do edital)"
                  : mode === "wrong"
                    ? "Todas as matérias com erros"
                    : courseId && subjects.length > 0
                      ? "Selecione uma matéria"
                      : "Selecione primeiro um curso"}
              </option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
            {mode === "complete" && (
              <span style={{ fontSize: 10.5, color: "var(--muted)" }}>
                Desativado no modo &quot;Simulado completo&quot; — troque o Modo para escolher uma matéria.
              </span>
            )}
          </label>
          <label style={{ display: "grid", gap: 5, fontSize: 11 }}>
            <span>Dificuldade</span>
            <select className={field} value={difficulty} onChange={(e) => setDifficulty(e.target.value as "" | Difficulty)}>
              <option value="">Todas</option>
              <option value="FACIL">Fácil</option>
              <option value="MEDIO">Média</option>
              <option value="DIFICIL">Difícil</option>
            </select>
          </label>
          <label style={{ display: "grid", gap: 5, fontSize: 11 }}>
            <span>Questões</span>
            <select className={field} value={quantity} onChange={(e) => setQuantity(e.target.value)}>
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="30">30</option>
              <option value="50">50</option>
              <option value="80">80</option>
            </select>
          </label>
          <label style={{ display: "grid", gap: 5, fontSize: 11 }}>
            <span>Tempo</span>
            <select className={field} value={duration} onChange={(e) => setDuration(e.target.value)}>
              <option value="30">30 min</option>
              <option value="60">60 min</option>
              <option value="90">90 min</option>
              <option value="120">120 min</option>
              <option value="none">Sem limite</option>
            </select>
          </label>
        </div>

        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginTop: 16,
            fontSize: 12.5,
            color: mode === "wrong" ? "var(--muted)" : "var(--foreground)",
            opacity: mode === "wrong" ? 0.6 : 1,
            cursor: mode === "wrong" ? "default" : "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={mode === "wrong" ? true : repeatAnswered}
            disabled={mode === "wrong"}
            onChange={(e) => setRepeatAnswered(e.target.checked)}
          />
          Repetir questões já respondidas antes
        </label>
        <p className="stat-help" style={{ marginTop: 4 }}>
          {mode === "wrong"
            ? "A revisão de erros sempre reutiliza questões que você já respondeu."
            : "Desmarcado, o simulado prioriza questões que você ainda não viu (usa repetições só se a matéria não tiver questões suficientes). Isso não altera a forma como seus acertos e erros são contados — apenas soma novas respostas."}
        </p>

        {error && (
          <div className="notice" style={{ marginTop: 14, borderColor: "var(--danger)" }}>
            {error}
          </div>
        )}

        <button
          type="button"
          className="btn-primary"
          style={{ marginTop: 16 }}
          onClick={generate}
          disabled={generating || courses.length === 0}
        >
          <TargetIcon size={16} />
          {generating ? "Gerando..." : "Gerar simulado"}
        </button>
      </section>

      {(pastExams.length > 0 || resetMessage) && (
        <section className="panel" style={{ marginTop: 16 }}>
          <div className="panel-title">
            <h2>Simulados anteriores</h2>
            <span>{pastExams.length}</span>
          </div>
          <button
            type="button"
            className="btn-secondary"
            style={{ color: "var(--danger)", borderColor: "var(--danger)", fontSize: 12, padding: "6px 10px", marginBottom: 10 }}
            onClick={() => setResetDialogOpen(true)}
            disabled={resetting}
          >
            {resetting ? "Resetando..." : "Resetar simulados"}
          </button>
          {resetMessage && (
            <div className="notice" style={{ marginBottom: 10 }}>
              {resetMessage}
            </div>
          )}
          <div style={{ display: "grid", gap: 10 }}>
            {pastExams.map((exam) => {
              const unfinished = exam.submitted_at === null;
              const percent = exam.question_count > 0 ? Math.round((exam.correct_count / exam.question_count) * 100) : 0;
              const date = new Date(exam.created_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
              return (
                <Link
                  key={exam.id}
                  href={`/simulados/${exam.id}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    padding: "12px 14px",
                    borderRadius: 12,
                    border: "1px solid var(--line)",
                    textDecoration: "none",
                    color: "inherit",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <strong style={{ fontSize: 13 }}>{modeLabel[exam.mode]}</strong>
                      <span className="stat-help">{exam.course_title}</span>
                      <span className="stat-help">
                        {exam.feedback_mode === "traditional" ? "Tradicional" : "Comentado"}
                      </span>
                    </div>
                    <div className="stat-help" style={{ marginTop: 3 }}>
                      {date} ·{" "}
                      {unfinished
                        ? `${exam.answered_count}/${exam.question_count} respondidas`
                        : `${exam.correct_count}/${exam.question_count} acertos (${percent}%)`}
                    </div>
                  </div>
                  <span
                    className={unfinished ? "btn-primary" : "btn-secondary"}
                    style={{ flex: "none", fontSize: 12, padding: "7px 12px" }}
                  >
                    {unfinished ? (
                      <>
                        <PlayIcon size={14} />
                        Continuar
                      </>
                    ) : (
                      <>
                        Ver resultado
                        <ChevronRightIcon size={14} />
                      </>
                    )}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <ConfirmDialog
        open={resetDialogOpen}
        title="Resetar todos os simulados?"
        description="Seus simulados e as respostas dadas neles serão apagados permanentemente. Suas respostas de aula, aulas concluídas e cursos liberados não serão alterados."
        confirmLabel={resetting ? "Resetando..." : "Resetar simulados"}
        onConfirm={() => {
          if (!resetting) void resetMockExams();
        }}
        onCancel={() => {
          if (!resetting) setResetDialogOpen(false);
        }}
      />
    </AppShell>
  );
}

