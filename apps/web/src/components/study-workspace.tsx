"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { CheckIcon, PrinterIcon, RotateIcon } from "@/components/icons";
import { LessonQuestionCarousel } from "@/components/lesson-question-carousel";
import { InlineQuestionCard } from "@/components/inline-question-card";
import { LessonReader, type LessonReaderHandle } from "@/components/lesson-reader";
import { PrintableLesson, type PrintAnswerKey } from "@/components/printable-lesson";
import { markerKeys } from "@/lib/question-markers";
import { loadReading, readSet, saveReading, sectionize, type ReadingMap, type ReadingPoint } from "@/lib/lesson-pages";
import type { StoredHighlight } from "@/lib/highlights";
import { getLessonAnswerKey, getLessonHighlights, getStudyState, putLessonHighlights, putLessonReading, type StudyAnswer, type StudyCourse } from "@/lib/student-api";

type Subject = StudyCourse["subjects"][number];
type Lesson = Subject["lessons"][number];
type PaneId = "lesson" | "questions";
/** Posição e tamanho como fração do quadro (0–1): o layout acompanha o tamanho da tela. */
type Rect = { x: number; y: number; w: number; h: number };
type Layout = Record<PaneId, Rect>;
type Edge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

const PANES: { id: PaneId; tab: string; title: string }[] = [
  { id: "lesson", tab: "Aula", title: "Aula" },
  { id: "questions", tab: "Questões", title: "Questões da aula" },
];

// Seletor de disciplina e aula no topo; abaixo, uma janela grande por aba (como no celular).
const DEFAULT_LAYOUT: Layout = {
  lesson: { x: 0, y: 0, w: 0.585, h: 1 },
  questions: { x: 0.595, y: 0, w: 0.405, h: 1 },
};
const EDGES: Edge[] = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];
const MIN_W_PX = 260;
const MIN_H_PX = 200;
const KEEP_VISIBLE = 0.12;

/** "Aula 02 — Planejamento…" vira { tag: "Aula 02", name: "Planejamento…" }. */
export function splitLessonTitle(title: string): { tag: string; name: string } {
  const match = title.match(/^\s*(Aula\s*\d+)\s*[—–-]\s*(.+)$/i);
  if (!match) return { tag: "", name: title };
  return { tag: match[1].replace(/\s+/g, " "), name: match[2].trim() };
}

function questionCount(lesson: Lesson) {
  const total = lesson.question_count ?? lesson.questions.length;
  return total === 0 ? "Só teoria" : `${total} ${total === 1 ? "questão" : "questões"}`;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function readLayout(key: string | undefined): Layout {
  if (!key) return DEFAULT_LAYOUT;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return DEFAULT_LAYOUT;
    const parsed = JSON.parse(raw) as Partial<Layout>;
    const next = { ...DEFAULT_LAYOUT };
    for (const pane of PANES) {
      const rect = parsed[pane.id];
      if (rect && [rect.x, rect.y, rect.w, rect.h].every((n) => typeof n === "number" && Number.isFinite(n)) && rect.w > 0.05 && rect.h > 0.05) {
        next[pane.id] = rect;
      }
    }
    return next;
  } catch {
    return DEFAULT_LAYOUT;
  }
}

type Gesture =
  | { kind: "move"; pane: PaneId; startX: number; startY: number; origin: Rect }
  | { kind: "resize"; pane: PaneId; edge: Edge; startX: number; startY: number; origin: Rect };

/**
 * Ambiente de estudo do módulo SEFAZ PE: menus de disciplina e aula no topo e
 * uma janela grande e centralizada abaixo, alternada por abas (Aula / Questões),
 * como no celular. O conteúdo se adapta à largura da janela.
 */
export function StudyWorkspace({
  courseId,
  subjects,
  subjectId,
  lessonId,
  completedIds,
  hideAnswered,
  resetVersions,
  layoutKey,
  highlightsKeyPrefix,
  readingKey,
  onSelectSubject,
  onSelectLesson,
  onHideAnsweredChange,
  onComplete,
  onRequestReset,
  onAnswerSaved,
  lazy = false,
  loadedLessonIds,
  lessonError = "",
  onRetryLesson,
}: {
  courseId: string;
  subjects: Subject[];
  subjectId: string;
  lessonId: string;
  completedIds: Set<string>;
  hideAnswered: boolean;
  resetVersions: Record<string, number>;
  /** Chave do localStorage onde o layout das janelas é lembrado. */
  layoutKey?: string;
  /** Prefixo da chave do localStorage das marcações de texto (uma por aula). */
  highlightsKeyPrefix?: string;
  /** Chave do localStorage onde a página em que o aluno parou é lembrada (por aula). */
  readingKey?: string;
  onSelectSubject: (subjectId: string) => void;
  onSelectLesson: (lessonId: string) => void;
  onHideAnsweredChange: (hide: boolean) => void;
  onComplete: (lessonId: string, completed: boolean) => void;
  onRequestReset: (lesson: { id: string; title: string }) => void;
  onAnswerSaved: (lessonId: string, questionId: string, answer: StudyAnswer) => void;
  /** Curso grande: a aula só chega do servidor quando é aberta. */
  lazy?: boolean;
  loadedLessonIds?: Set<string>;
  lessonError?: string;
  onRetryLesson?: () => void;
}) {
  const [tab, setTab] = useState<PaneId>("lesson");
  const [layout, setLayout] = useState<Layout>(() => readLayout(layoutKey));
  const [stack, setStack] = useState<PaneId[]>(["lesson", "questions"]);
  const [maximized, setMaximized] = useState<PaneId | null>(null);
  const [reading, setReading] = useState<ReadingMap>(() => loadReading(readingKey));
  const canvas = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const readerRef = useRef<LessonReaderHandle>(null);
  // Impressão da aula inteira: busca o gabarito comentado, monta a área de papel e chama o diálogo do navegador.
  const [print, setPrint] = useState<{ status: "idle" | "loading" | "ready"; lessonId: string; key: PrintAnswerKey | null }>({ status: "idle", lessonId: "", key: null });
  useEffect(() => {
    if (print.status !== "ready") return;
    const onAfter = () => setPrint({ status: "idle", lessonId: "", key: null });
    window.addEventListener("afterprint", onAfter);
    // Espera a área de impressão ir para a tela (e as fontes assentarem) antes de abrir o diálogo.
    const timer = setTimeout(() => window.print(), 120);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("afterprint", onAfter);
    };
  }, [print.status, print.lessonId]);
  // Envio do "onde parei" para a conta, com pequeno atraso (um toque em "Próxima seção" por vez).
  const pendingReading = useRef(new Map<string, ReadingPoint>());
  const readingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function flushReading() {
    if (readingTimer.current) clearTimeout(readingTimer.current);
    readingTimer.current = null;
    for (const [lessonKey, point] of pendingReading.current) {
      putLessonReading(courseId, lessonKey, { section: point.section, total: point.total, read: point.read }).catch(() => {});
    }
    pendingReading.current.clear();
  }

  // Ao abrir: o que está na conta manda; o que só existe neste navegador sobe para a conta.
  useEffect(() => {
    let alive = true;
    getStudyState(courseId)
      .then((state) => {
        if (!alive) return;
        const remote = state?.reading && typeof state.reading === "object" ? state.reading : {};
        setReading((local) => {
          const merged: ReadingMap = { ...local };
          for (const [lessonKey, point] of Object.entries(remote)) {
            if (point && Number.isInteger(point.section) && Number.isInteger(point.total)) merged[lessonKey] = { section: point.section, total: point.total, read: Array.isArray(point.read) ? point.read : [] };
          }
          saveReading(readingKey, merged);
          for (const [lessonKey, point] of Object.entries(local)) {
            if (!remote[lessonKey]) pendingReading.current.set(lessonKey, point);
          }
          if (pendingReading.current.size > 0) setTimeout(flushReading, 0);
          return merged;
        });
      })
      .catch(() => {});
    return () => {
      alive = false;
      flushReading();
    };
    // só ao abrir o curso
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  useEffect(() => {
    if (!layoutKey) return;
    try {
      window.localStorage.setItem(layoutKey, JSON.stringify(layout));
    } catch {
      // Sem armazenamento (modo privado/cota): as janelas só não lembram a posição.
    }
  }, [layout, layoutKey]);

  const subject = subjects.find((item) => item.id === subjectId) ?? subjects[0];
  const lesson = subject?.lessons.find((item) => item.id === lessonId) ?? subject?.lessons[0];
  // Em curso grande a aula ainda pode estar a caminho: não mostrar "sem questões" nem "0/0".
  const lessonReady = !lazy || (lesson ? Boolean(loadedLessonIds?.has(lesson.id)) : true);
  const legislacao = (subject?.title ?? "").toLocaleLowerCase("pt-BR").includes("legislação tributária");
  const lessonSections = useMemo(
    () => (lesson && lessonReady ? sectionize(lesson.content_markdown, { title: lesson.title, legislacao, splitAtHeadings: legislacao }) : []),
    [lesson, lessonReady, legislacao],
  );
  const sectionRead = lesson ? readSet(reading[lesson.id], lessonSections.length) : new Set<number>();
  const sectionCurrent = lesson ? Math.min(Math.max(0, reading[lesson.id]?.section ?? 0), Math.max(0, lessonSections.length - 1)) : 0;
  if (!subject) return null;

  const doneLessons = subject.lessons.filter((item) => completedIds.has(item.id)).length;
  const current = lesson ? splitLessonTitle(lesson.title) : null;
  const lessonIndex = lesson ? subject.lessons.findIndex((item) => item.id === lesson.id) : -1;
  const lessonNumber = lessonIndex + 1;
  const completed = lesson ? completedIds.has(lesson.id) : false;
  const totalQuestions = lesson ? (lessonReady ? lesson.questions.length : lesson.question_count ?? 0) : 0;
  // Questões que aparecem no meio do texto (cartões) não se repetem na janela de questões.
  const inTextKeys = lesson && lessonReady ? new Set(markerKeys(lesson.content_markdown)) : new Set<string>();
  const questionsByKey = new Map((lesson && lessonReady ? lesson.questions : []).filter((question) => question.key).map((question) => [question.key as string, question]));
  const listedQuestions = lesson && lessonReady ? lesson.questions.filter((question) => !question.key || !inTextKeys.has(question.key)) : [];
  const listedCount = lesson ? (lessonReady ? listedQuestions.length : lesson.question_count ?? 0) : 0;
  const answered = lesson ? (lessonReady ? lesson.questions.filter((question) => question.answer).length : lesson.answered_count ?? 0) : 0;
  const waiting = (
    <p className="sw-empty" role="status">
      {lessonError ? (
        <>
          Não consegui carregar esta aula. {lessonError}{" "}
          {onRetryLesson && (
            <button type="button" className="sw-link" onClick={onRetryLesson}>
              Tentar de novo
            </button>
          )}
        </>
      ) : (
        "Carregando a aula…"
      )}
    </p>
  );

  async function printLesson() {
    if (!lesson || !lessonReady || print.status === "loading") return;
    const target = lesson;
    setPrint({ status: "loading", lessonId: target.id, key: null });
    const keys = [...new Set(markerKeys(target.content_markdown))].slice(0, 600);
    let key: PrintAnswerKey = new Map();
    if (keys.length > 0) {
      try {
        const { items } = await getLessonAnswerKey(courseId, target.id, keys);
        key = new Map(items.map((item) => [item.key, item]));
      } catch {
        key = "indisponivel";
      }
    }
    setPrint({ status: "ready", lessonId: target.id, key });
  }

  function rememberReading(lessonKey: string, point: ReadingPoint) {
    const next = { ...reading, [lessonKey]: point };
    setReading(next);
    saveReading(readingKey, next);
    pendingReading.current.set(lessonKey, point);
    if (readingTimer.current) clearTimeout(readingTimer.current);
    readingTimer.current = setTimeout(flushReading, 700);
  }

  function chooseLesson(id: string) {
    onSelectLesson(id);
    setTab("lesson");
  }

  function bringToFront(pane: PaneId) {
    setStack((previous) => (previous[previous.length - 1] === pane ? previous : [...previous.filter((id) => id !== pane), pane]));
  }

  function begin(event: ReactPointerEvent<HTMLElement>, next: Gesture) {
    gesture.current = next;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    bringToFront(next.pane);
    event.preventDefault();
  }

  function startMove(event: ReactPointerEvent<HTMLElement>, pane: PaneId) {
    if ((event.target as HTMLElement).closest("button")) return;
    if (maximized) return;
    begin(event, { kind: "move", pane, startX: event.clientX, startY: event.clientY, origin: layout[pane] });
  }

  function startResize(event: ReactPointerEvent<HTMLElement>, pane: PaneId, edge: Edge) {
    if (maximized) return;
    begin(event, { kind: "resize", pane, edge, startX: event.clientX, startY: event.clientY, origin: layout[pane] });
  }

  function onGesture(event: ReactPointerEvent<HTMLElement>) {
    const active = gesture.current;
    const box = canvas.current?.getBoundingClientRect();
    if (!active || !box || box.width === 0 || box.height === 0) return;
    const dx = (event.clientX - active.startX) / box.width;
    const dy = (event.clientY - active.startY) / box.height;
    const o = active.origin;
    let next: Rect;
    if (active.kind === "move") {
      next = {
        ...o,
        x: clamp(o.x + dx, KEEP_VISIBLE - o.w, 1 - KEEP_VISIBLE),
        y: clamp(o.y + dy, 0, Math.max(0, 1 - o.h)),
      };
    } else {
      const minW = Math.min(0.9, MIN_W_PX / box.width);
      const minH = Math.min(0.9, MIN_H_PX / box.height);
      let { x, y, w, h } = o;
      if (active.edge.includes("e")) w = clamp(o.w + dx, minW, 1.5 - o.x);
      if (active.edge.includes("s")) h = clamp(o.h + dy, minH, Math.max(minH, 1 - o.y));
      if (active.edge.includes("w")) {
        const right = o.x + o.w;
        x = clamp(o.x + dx, right - 1.5, right - minW);
        w = right - x;
      }
      if (active.edge === "n" || active.edge === "ne" || active.edge === "nw") {
        const bottom = o.y + o.h;
        y = clamp(o.y + dy, 0, bottom - minH);
        h = bottom - y;
      }
      next = { x, y, w, h };
    }
    setLayout((previous) => ({ ...previous, [active.pane]: next }));
  }

  function endGesture(event: ReactPointerEvent<HTMLElement>) {
    if (!gesture.current) return;
    gesture.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  }

  function resetLayout() {
    setLayout(DEFAULT_LAYOUT);
    setMaximized(null);
    setStack(["lesson", "questions"]);
  }

  function windowProps(pane: PaneId) {
    const rect = maximized === pane ? { x: 0, y: 0, w: 1, h: 1 } : layout[pane];
    const hidden = maximized !== null && maximized !== pane;
    return {
      className: [
        "sw-win",
        `sw-win--${pane}`,
        tab === pane ? "is-shown" : "",
        maximized === pane ? "is-max" : "",
        hidden ? "is-behind" : "",
        stack[stack.length - 1] === pane ? "is-top" : "",
      ]
        .filter(Boolean)
        .join(" "),
      style: {
        "--l": `${rect.x * 100}%`,
        "--t": `${rect.y * 100}%`,
        "--w": `${rect.w * 100}%`,
        "--h": `${rect.h * 100}%`,
        zIndex: 1 + stack.indexOf(pane),
      } as CSSProperties,
      onPointerDownCapture: () => bringToFront(pane),
    };
  }

  function chrome(pane: PaneId, extra?: ReactNode) {
    const meta = PANES.find((item) => item.id === pane)!;
    return (
      <div
        className="sw-win__bar"
        onPointerDown={(event) => startMove(event, pane)}
        onPointerMove={onGesture}
        onPointerUp={endGesture}
        onPointerCancel={endGesture}
        onDoubleClick={() => setMaximized((value) => (value === pane ? null : pane))}
        title="Arraste para mover · duplo clique para maximizar"
      >
        <span className="sw-win__grip" aria-hidden="true">
          ⋮⋮
        </span>
        <h2 className="sw-win__title">{meta.title}</h2>
        {extra && <span className="sw-win__extra">{extra}</span>}
        {pane === "lesson" && (
          <button
            type="button"
            className="sw-win__print"
            onClick={printLesson}
            onPointerDown={(event) => event.stopPropagation()}
            disabled={!lesson || !lessonReady || print.status === "loading"}
            aria-busy={print.status === "loading"}
            aria-label="Imprimir a aula inteira"
            title={print.status === "loading" ? "Preparando a impressão…" : "Imprimir a aula inteira, com o gabarito comentado no final"}
          >
            <PrinterIcon size={16} />
          </button>
        )}
        <button
          type="button"
          className="sw-win__btn"
          onClick={() => setMaximized((value) => (value === pane ? null : pane))}
          aria-label={maximized === pane ? `Restaurar janela ${meta.title}` : `Maximizar janela ${meta.title}`}
          title={maximized === pane ? "Restaurar" : "Maximizar"}
        >
          {maximized === pane ? "❐" : "□"}
        </button>
      </div>
    );
  }

  function handles(pane: PaneId) {
    return EDGES.map((edge) => (
      <span
        key={edge}
        className={`sw-resize sw-resize--${edge}`}
        aria-hidden="true"
        onPointerDown={(event) => startResize(event, pane, edge)}
        onPointerMove={onGesture}
        onPointerUp={endGesture}
        onPointerCancel={endGesture}
      />
    ));
  }

  return (
    <div className="sw" lang="pt-BR">
      <section className="sw-picker" aria-label="Selecione o conteúdo">
        <label className="sw-picker__field">
          <span>Disciplina</span>
          <select className="select-field" value={subject.id} onChange={(event) => onSelectSubject(event.target.value)} aria-label="Disciplina">
            {subjects.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <div className="sw-picker__lesson">
          <button
            type="button"
            className="sw-step"
            aria-label="Aula anterior"
            disabled={lessonIndex <= 0}
            onClick={() => chooseLesson(subject.lessons[lessonIndex - 1].id)}
          >
            ‹
          </button>
          <label className="sw-picker__field sw-picker__field--grow">
            <span>
              Aula {lessonIndex + 1} de {subject.lessons.length}
            </span>
            <select className="select-field" value={lesson?.id ?? ""} onChange={(event) => chooseLesson(event.target.value)} aria-label="Aula">
              {subject.lessons.map((item) => {
                const parts = splitLessonTitle(item.title);
                return (
                  <option key={item.id} value={item.id}>
                    {completedIds.has(item.id) ? "✓ " : ""}
                    {parts.tag ? `${parts.tag} — ` : ""}
                    {parts.name} · {questionCount(item)}
                    {reading[item.id] && reading[item.id].read.length > 0 ? ` · lidas ${reading[item.id].read.length}/${reading[item.id].total}` : ""}
                  </option>
                );
              })}
            </select>
          </label>
          <button
            type="button"
            className="sw-step"
            aria-label="Próxima aula"
            disabled={lessonIndex < 0 || lessonIndex >= subject.lessons.length - 1}
            onClick={() => chooseLesson(subject.lessons[lessonIndex + 1].id)}
          >
            ›
          </button>
        </div>
        {lessonSections.length > 1 && (
          <label className="sw-picker__field">
            <span>Seção</span>
            <select
              className="select-field"
              aria-label="Ir para a seção"
              value={String(sectionCurrent)}
              onChange={(event) => readerRef.current?.selectSection(Number(event.target.value))}
            >
              {lessonSections.map((section, position) => (
                <option key={position} value={position}>
                  {sectionRead.has(position) ? "✓ " : ""}
                  {position + 1}. {section.title}
                </option>
              ))}
            </select>
          </label>
        )}
        <Link href={`/courses/${courseId}/banco`} className="sw-reset sw-bank-link" title="Resolver questões de todo o curso, com filtros">
          Banco de questões
        </Link>
        <span className="sw-pill" title="Aulas concluídas nesta disciplina">
          {doneLessons}/{subject.lessons.length} {subject.lessons.length === 1 ? "aula" : "aulas"}
        </span>
        <button type="button" className="sw-reset sw-reset--layout" onClick={resetLayout} title="Voltar as janelas à posição inicial">
          Restaurar janelas
        </button>
      </section>

      <div className="sw-tabs" role="tablist" aria-label="Painéis de estudo">
        {PANES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? "sw-tab is-active" : "sw-tab"}
            onClick={() => setTab(item.id)}
          >
            {item.tab}
          </button>
        ))}
      </div>

      <div className="sw-canvas" ref={canvas}>
        {/* Janela 1 — aula */}
        <main {...windowProps("lesson")} aria-label="Aula">
          {chrome("lesson")}
          <div className="sw-win__body sw-lesson-view sw-lesson-view--reader">
            {lesson && current ? (
              lessonReady ? (
                <LessonReader
                  ref={readerRef}
                  key={lesson.id}
                  lessonId={lesson.id}
                  title={lesson.title}
                  eyebrow={current.tag || `Aula ${lessonNumber}`}
                  content={lesson.content_markdown}
                  legislacao={legislacao}
                  readingPoint={reading[lesson.id]}
                  onProgress={(point) => rememberReading(lesson.id, point)}
                  highlightsKeyPrefix={highlightsKeyPrefix}
                  loadRemoteHighlights={async () => {
                    const state = await getLessonHighlights(courseId, lesson.id);
                    const out: Record<number, StoredHighlight[]> = {};
                    for (const [n, items] of Object.entries(state?.sections ?? {})) if (Array.isArray(items)) out[Number(n)] = items;
                    return out;
                  }}
                  saveRemoteHighlights={(section, items) => {
                    putLessonHighlights(courseId, lesson.id, section, items).catch(() => {});
                  }}
                  renderQuestion={(key) => {
                    const question = questionsByKey.get(key);
                    return question ? <InlineQuestionCard key={question.id} courseId={courseId} question={question} onAnswerSaved={(questionId, answer) => onAnswerSaved(lesson.id, questionId, answer)} /> : null;
                  }}
                  actions={
                    <>
                      {completed && <span className="sw-done">✓ Aula concluída</span>}
                      {lesson.questions.length === 0 && (
                        <button type="button" className={completed ? "btn-secondary" : "btn-primary"} onClick={() => onComplete(lesson.id, !completed)}>
                          <CheckIcon size={16} />
                          {completed ? "Concluída" : "Marcar aula como lida"}
                        </button>
                      )}
                      {listedCount > 0 && (
                        <button type="button" className="btn-secondary sw-to-questions" onClick={() => setTab("questions")}>
                          Ir para as questões
                        </button>
                      )}
                    </>
                  }
                />
              ) : (
                <div className="sw-lesson-view__body">{waiting}</div>
              )
            ) : (
              <p className="sw-empty">Esta disciplina ainda não tem aulas publicadas.</p>
            )}
          </div>
          {handles("lesson")}
        </main>

        {/* Janela 2 — questões */}
        <section {...windowProps("questions")} aria-label="Questões da aula">
          {chrome("questions", `${answered}/${totalQuestions} respondidas`)}
          <div className="sw-win__body sw-questions">
            <div className="sw-questions__tools">
              <label>
                <input type="checkbox" checked={hideAnswered} onChange={(event) => onHideAnsweredChange(event.target.checked)} />
                Ocultar questões já respondidas
              </label>
              {lesson && lessonReady && answered > 0 && (
                <button type="button" className="sw-link" onClick={() => onRequestReset({ id: lesson.id, title: lesson.title })}>
                  <RotateIcon size={14} /> Resetar questões
                </button>
              )}
            </div>
            <div className="sw-questions__body">
              {lesson && !lessonReady ? (
                waiting
              ) : lesson && listedQuestions.length > 0 ? (
                <LessonQuestionCarousel
                  key={`${lesson.id}-${resetVersions[lesson.id] ?? 0}-${hideAnswered}`}
                  courseId={courseId}
                  questions={listedQuestions}
                  hideAnswered={hideAnswered}
                  onAnswerSaved={(questionId, answer) => onAnswerSaved(lesson.id, questionId, answer)}
                  title="Questão"
                  confirmLabel="Ver gabarito e comentário"
                />
              ) : lesson && lesson.questions.length > 0 ? (
                <p className="sw-empty">As questões desta aula estão no meio do texto, em cartões. Responda lá, ao longo da leitura.</p>
              ) : (
                <p className="sw-empty">Esta aula não tem questões. Leia a teoria e marque a aula como lida.</p>
              )}
            </div>
          </div>
          {handles("questions")}
        </section>
      </div>
      {print.status === "ready" && lesson && current && print.lessonId === lesson.id &&
        createPortal(
          <PrintableLesson discipline={subject.title} tag={current.tag || `Aula ${lessonNumber}`} title={current.name} content={lesson.content_markdown} questions={lesson.questions} answerKey={print.key} />,
          document.body,
        )}
    </div>
  );
}
