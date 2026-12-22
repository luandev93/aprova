"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { PageHeading } from "@/components/page-heading";
import { AppShell } from "@/components/app-shell";
import { LoadingScreen } from "@/components/loading-screen";
import { QuestionCarousel } from "@/components/question-carousel";
import {
  getSefazPeSimulado,
  type QuestionSource,
  type SefazPeSimulado,
  type SefazPeSimuladoQuestion,
  type StudyQuestion,
} from "@/lib/student-api";
import { toUserMessage } from "@/lib/errors";

const quantityOptions = [
  ["10", "10"],
  ["20", "20"],
  ["30", "30"],
  ["50", "50"],
  ["80", "80"],
  ["all", "Todas"],
] as const;

function toStudyQuestion(question: SefazPeSimuladoQuestion): StudyQuestion {
  const source: QuestionSource | null = question.source
    ? {
        type: question.source.source_type,
        board: question.source.board,
        organization: question.source.organization,
        year: question.source.exam_year,
        ref: question.source.question_ref || null,
      }
    : null;
  return {
    id: question.key,
    statement: question.statement,
    options: question.options.map((option) => ({
      id: `${question.key}:${option.position}`,
      body: option.body,
      position: option.position,
    })),
    source,
    answer: null,
  };
}

function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function SefazPeSimuladoPage() {
  const { user, loading } = useAuth();
  const [data, setData] = useState<SefazPeSimulado | null>(null);
  const [error, setError] = useState("");
  const [subject, setSubject] = useState("");
  const [quantity, setQuantity] = useState("20");
  const [started, setStarted] = useState(false);
  const [questions, setQuestions] = useState<StudyQuestion[]>([]);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!user) return;
    getSefazPeSimulado()
      .then(setData)
      .catch((e) => setError(toUserMessage(e)));
  }, [user]);

  const subjects = useMemo(() => {
    if (!data) return [];
    const counts = new Map<string, number>();
    for (const question of data.questions) {
      counts.set(question.subject, (counts.get(question.subject) ?? 0) + 1);
    }
    return Array.from(counts, ([title, count]) => ({ title, count })).sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
  }, [data]);

  if (loading) return <LoadingScreen />;
  if (!user) return <p className="p-8">Entre para acessar o simulado.</p>;

  const available = data ? (subject ? subjects.find((item) => item.title === subject)?.count ?? 0 : data.questions.length) : 0;

  function start() {
    if (!data) return;
    const pool = data.questions.filter((question) => !subject || question.subject === subject);
    const picked = quantity === "all" ? shuffled(pool) : shuffled(pool).slice(0, Math.min(Number(quantity), pool.length));
    setQuestions(picked.map(toStudyQuestion));
    setRound((value) => value + 1);
    setStarted(true);
  }

  const answer = async (_question: StudyQuestion, position: number) => ({ deferred: true as const, selected_position: position });

  return (
    <AppShell user={user}>
      <Link href="/simulados" style={{ fontSize: 12, textDecoration: "underline" }}>
        ← Simulados
      </Link>
      <PageHeading
        title="Simulado SEFAZ PE"
        description="Questões específicas do SEFAZ PE que ficaram sem gabarito no material. Este simulado é sem correção: você treina e acompanha apenas o que respondeu."
        eyebrow="Simulado específico"
      />

      {error && (
        <div className="notice" style={{ marginTop: 18, borderColor: "var(--danger)" }}>
          {error}
        </div>
      )}

      {!data ? (
        !error && <p style={{ marginTop: 20 }}>Carregando simulado...</p>
      ) : !started ? (
        <section className="panel" style={{ marginTop: 20 }}>
          <div className="panel-title">
            <h2>Montar simulado</h2>
            <span>{data.total.toLocaleString("pt-BR")} questões disponíveis</span>
          </div>
          <p className="stat-help" style={{ marginTop: 0 }}>
            {data.excluded.toLocaleString("pt-BR")} questões ficaram de fora por não terem alternativas ou enunciado válidos. A base é
            formada por {data.sem_gabarito.toLocaleString("pt-BR")} questões sem gabarito e {data.gabarito_fora.toLocaleString("pt-BR")} com gabarito fora das alternativas.
          </p>
          <div className="simulado-filter-grid" style={{ marginTop: 14 }}>
            <label style={{ display: "grid", gap: 5, fontSize: 11 }}>
              <span>Matéria</span>
              <select className="select-field" value={subject} onChange={(event) => setSubject(event.target.value)}>
                <option value="">Todas ({data.questions.length.toLocaleString("pt-BR")})</option>
                {subjects.map((item) => (
                  <option key={item.title} value={item.title}>
                    {item.title} ({item.count})
                  </option>
                ))}
              </select>
            </label>
            <label style={{ display: "grid", gap: 5, fontSize: 11 }}>
              <span>Quantidade</span>
              <select className="select-field" value={quantity} onChange={(event) => setQuantity(event.target.value)}>
                {quantityOptions.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="notice" style={{ marginTop: 14 }}>
            <strong>Sem correção.</strong> O material de origem não tem o gabarito dessas questões. Nenhum acerto, erro ou desempenho será calculado.
          </div>
          <button type="button" className="btn-primary" style={{ marginTop: 16 }} onClick={start} disabled={available === 0}>
            Iniciar simulado
          </button>
        </section>
      ) : (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginTop: 18 }}>
            <p className="stat-help" style={{ margin: 0 }}>
              {subject || "Todas as matérias"} · {questions.length.toLocaleString("pt-BR")} questões · sem correção
            </p>
            <button type="button" className="btn-secondary" onClick={() => setStarted(false)}>
              Trocar filtro
            </button>
          </div>
          <QuestionCarousel
            key={round}
            questions={questions}
            title="Questões do simulado SEFAZ PE"
            onAnswer={answer}
            summaryAction={
              <button type="button" className="btn-primary" style={{ marginTop: 14 }} onClick={() => setStarted(false)}>
                Montar outra rodada
              </button>
            }
          />
        </>
      )}
    </AppShell>
  );
}
