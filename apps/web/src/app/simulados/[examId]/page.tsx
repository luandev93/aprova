"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { LoadingScreen } from "@/components/loading-screen";
import { MockExamResult } from "@/components/mock-exam-result";
import { QuestionCarousel } from "@/components/question-carousel";
import { getMockExam, submitMockExam, submitMockExamAnswer, type MockExam } from "@/lib/student-api";
import { toUserMessage } from "@/lib/errors";

const modeTitle: Record<MockExam["mode"], string> = {
  complete: "Simulado completo",
  subject: "Simulado por matéria",
  wrong: "Revisão de erros",
};

export default function MockExamPage({ params }: PageProps<"/simulados/[examId]">) {
  const { examId } = use(params);
  const { user, loading } = useAuth();
  const [exam, setExam] = useState<MockExam | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    getMockExam(examId)
      .then(setExam)
      .catch((e) => setError(toUserMessage(e)));
  }, [examId, user]);

  if (loading) return <LoadingScreen />;
  if (!user) return <p className="p-8">Entre para acessar o simulado.</p>;

  async function finish() {
    setSubmitting(true);
    setError("");
    try {
      const result = await submitMockExam(examId);
      setExam((prev) => (prev ? { ...prev, submitted_at: new Date().toISOString(), result } : prev));
    } catch (e) {
      setError(toUserMessage(e));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell user={user}>
      <Link href="/simulados" style={{ fontSize: 12, textDecoration: "underline" }}>
        ← Simulados
      </Link>

      {error && (
        <div className="notice" style={{ marginTop: 18, borderColor: "var(--danger)" }}>
          {error}
        </div>
      )}

      {!exam ? (
        <p style={{ marginTop: 20 }}>Carregando simulado...</p>
      ) : (
        <>
          <p className="eyebrow" style={{ color: "var(--primary)", marginTop: 18 }}>
            Simulado
          </p>
          <h1 style={{ fontSize: 28, fontWeight: 800, margin: "6px 0" }}>{modeTitle[exam.mode]}</h1>

          {exam.feedback_mode === "traditional" && !exam.result && (
            <div className="notice" style={{ marginTop: 12 }}>
              <strong>Modo tradicional.</strong>{" "}
              Suas respostas são registradas sem mostrar acerto, erro, gabarito ou explicação durante o simulado.
            </div>
          )}

          {exam.result ? (
            <MockExamResult result={exam.result} />
          ) : (
            <>
              <QuestionCarousel
                courseId={exam.course_id}
                questions={exam.questions}
                initialAnswers={exam.answers}
                title="Questões do simulado"
                onAnswer={(q, pos) => submitMockExamAnswer(examId, q.id, pos)}
                onComplete={finish}
              />
              {submitting && (
                <p className="stat-help" style={{ marginTop: 8 }}>
                  Enviando simulado...
                </p>
              )}
            </>
          )}
        </>
      )}
    </AppShell>
  );
}
