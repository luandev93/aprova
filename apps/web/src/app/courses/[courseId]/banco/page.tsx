"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { useAuth } from "@/components/auth-provider";
import { InlineQuestionCard } from "@/components/inline-question-card";
import { LoadingScreen } from "@/components/loading-screen";
import { toUserMessage } from "@/lib/errors";
import { getQuestionBank, getStudyCourse, type BankQuestion, type BankResponse, type BankStatus, type StudyAnswer, type StudyCourse } from "@/lib/student-api";
import { orderSefazPeSubjects } from "@/lib/sefaz-pe-subject-order";

const PAGE_SIZE = 10;
const STATUS_LABELS: { id: BankStatus; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "unanswered", label: "Não respondidas" },
  { id: "answered", label: "Respondidas" },
  { id: "correct", label: "Que acertei" },
  { id: "wrong", label: "Que errei" },
];

function splitTitle(title: string): string {
  return title.replace(/^Aula\s+\d+\s*[—–-]\s*/i, "");
}

/**
 * Banco de questões do curso: todas as questões, fora da aula, com filtros.
 * O gabarito só aparece depois de confirmar a resposta (o servidor só o entrega então).
 */
export default function QuestionBankPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params);
  const { user, loading } = useAuth();
  const [course, setCourse] = useState<StudyCourse | null>(null);
  const [subject, setSubject] = useState("");
  const [lesson, setLesson] = useState("");
  const [board, setBoard] = useState("");
  const [year, setYear] = useState("");
  const [status, setStatus] = useState<BankStatus>("all");
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(0);
  const [retry, setRetry] = useState(0);
  // Resultado da última consulta concluída; "carregando" = a consulta atual ainda não voltou.
  const [result, setResult] = useState<{ key: string; data: BankResponse | null; error: string }>({ key: "", data: null, error: "" });
  const key = JSON.stringify([courseId, subject, lesson, board, year, status, term, page, retry]);
  const fetching = result.key !== key;
  const data = result.data;
  const error = result.key === key ? result.error : "";
  const top = useRef<HTMLDivElement>(null);

  // O índice do curso traz disciplinas e aulas (leve, também nos cursos grandes).
  useEffect(() => {
    if (!user) return;
    getStudyCourse(courseId)
      .then((data) => setCourse({ ...data, subjects: orderSefazPeSubjects(data.slug, data.subjects) }))
      .catch(() => {});
  }, [courseId, user]);

  // A busca por texto espera o aluno parar de digitar.
  const appliedTerm = useRef("");
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = search.trim();
      if (next === appliedTerm.current) return;
      appliedTerm.current = next;
      setTerm(next);
      setPage(0);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    getQuestionBank(courseId, { subject, lesson, board, year: year ? Number(year) : null, status, q: term, limit: PAGE_SIZE, offset: page * PAGE_SIZE })
      .then((response) => {
        if (alive) setResult({ key, data: response, error: "" });
      })
      .catch((e) => {
        if (alive) setResult((previous) => ({ key, data: previous.data, error: toUserMessage(e) }));
      });
    return () => {
      alive = false;
    };
  }, [key, courseId, user, subject, lesson, board, year, status, term, page]);

  const subjects = useMemo(() => course?.subjects ?? [], [course]);
  const lessons = useMemo(() => subjects.find((item) => item.id === subject)?.lessons ?? [], [subjects, subject]);
  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = Boolean(subject || lesson || board || year || term || status !== "all");

  function change<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setPage(0);
    };
  }

  const clear = () => {
    setSubject("");
    setLesson("");
    setBoard("");
    setYear("");
    setStatus("all");
    setSearch("");
    appliedTerm.current = "";
    setTerm("");
    setPage(0);
  };

  const goTo = useCallback((next: number) => {
    setPage(next);
    top.current?.scrollIntoView({ block: "start" });
  }, []);

  function saved(questionId: string, answer: StudyAnswer) {
    setResult((current) => (current.data ? { ...current, data: { ...current.data, items: current.data.items.map((item) => (item.id === questionId ? { ...item, answer } : item)) } } : current));
  }

  if (loading || !user) return <LoadingScreen />;

  return (
    <AppShell user={user}>
      <div className="bank" ref={top}>
        <Link href={`/courses/${courseId}`} className="bank__back">
          ← {course?.title ?? "Voltar ao curso"}
        </Link>
        <p className="eyebrow" style={{ color: "var(--primary)", marginTop: 14 }}>
          Banco de questões
        </p>
        <h1 className="bank__title">Resolva questões de todo o curso</h1>

        <section className="bank__filters" aria-label="Filtros do banco de questões">
          <label>
            <span>Disciplina</span>
            <select
              className="select-field"
              value={subject}
              onChange={(event) => {
                setLesson("");
                change(setSubject)(event.target.value);
              }}
            >
              <option value="">Todas</option>
              {subjects.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Aula</span>
            <select className="select-field" value={lesson} disabled={!subject} onChange={(event) => change(setLesson)(event.target.value)}>
              <option value="">{subject ? "Todas as aulas" : "Escolha uma disciplina"}</option>
              {lessons.map((item) => (
                <option key={item.id} value={item.id}>
                  {splitTitle(item.title)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Banca</span>
            <select className="select-field" value={board} onChange={(event) => change(setBoard)(event.target.value)}>
              <option value="">Todas</option>
              {(data?.facets.boards ?? []).map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name} ({item.count})
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Ano</span>
            <select className="select-field" value={year} onChange={(event) => change(setYear)(event.target.value)}>
              <option value="">Todos</option>
              {(data?.facets.years ?? []).map((item) => (
                <option key={item.year} value={item.year}>
                  {item.year} ({item.count})
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Situação</span>
            <select className="select-field" value={status} onChange={(event) => change(setStatus)(event.target.value as BankStatus)}>
              {STATUS_LABELS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="bank__search">
            <span>Buscar no enunciado</span>
            <input className="select-field" type="search" value={search} maxLength={100} placeholder="ex.: licitação, ICMS, crase…" onChange={(event) => setSearch(event.target.value)} />
          </label>
        </section>

        <div className="bank__bar" role="status" aria-live="polite">
          <span>
            {fetching && !data ? "Carregando…" : total === 0 ? "Nenhuma questão encontrada" : `${page * PAGE_SIZE + 1}–${Math.min(total, (page + 1) * PAGE_SIZE)} de ${total.toLocaleString("pt-BR")} questões`}
          </span>
          {filtered && (
            <button type="button" className="sw-link" onClick={clear}>
              Limpar filtros
            </button>
          )}
        </div>

        {error && (
          <div className="notice" style={{ borderColor: "var(--danger)" }} role="alert">
            {error}{" "}
            <button type="button" className="sw-link" onClick={() => setRetry((n) => n + 1)}>
              Tentar de novo
            </button>
          </div>
        )}

        <div className={fetching && data ? "bank__list is-loading" : "bank__list"} aria-busy={fetching}>
          {(data?.items ?? []).map((item: BankQuestion) => (
            <InlineQuestionCard
              key={item.id}
              courseId={courseId}
              question={item}
              context={
                <>
                  {item.subject.title} <span aria-hidden="true">›</span> {splitTitle(item.lesson.title)}
                </>
              }
              onAnswerSaved={saved}
            />
          ))}
          {data && data.items.length === 0 && !fetching && !error && (
            <p className="sw-empty">{filtered ? "Nenhuma questão com esses filtros. Tire algum filtro para ver mais." : "Este curso ainda não tem questões."}</p>
          )}
        </div>

        {total > PAGE_SIZE && (
          <nav className="bank__pager" aria-label="Páginas de questões">
            <button type="button" className="lr-btn" onClick={() => goTo(page - 1)} disabled={page <= 0 || fetching}>
              ‹ Anterior
            </button>
            <span className="lr-count">
              Página {page + 1} de {pages.toLocaleString("pt-BR")}
            </span>
            <button type="button" className="lr-btn lr-btn--next" onClick={() => goTo(page + 1)} disabled={page >= pages - 1 || fetching}>
              Próxima ›
            </button>
          </nav>
        )}
      </div>
    </AppShell>
  );
}
