"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { CheckIcon, ChevronRightIcon } from "@/components/icons";
import { LessonMarkdown } from "@/components/lesson-markdown";
import { LoadingScreen } from "@/components/loading-screen";
import { useAuth } from "@/components/auth-provider";
import { ptBrCourse, ptBrLessons } from "@/content/ptbr/course";
import styles from "./ptbr-learning-workspace.module.css";

type SavedPtBrState = {
  ready: boolean;
  completed: string[];
  selectedLessonId: string;
  readerScale: number;
};

const defaultLessonId = ptBrLessons[0]?.id ?? "";

function clampScale(value: number) {
  return Math.min(1.25, Math.max(0.95, Math.round(value * 100) / 100));
}

export function PtBrLearningWorkspace() {
  const { user, loading } = useAuth();
  const [saved, setSaved] = useState<SavedPtBrState>({
    ready: false,
    completed: [],
    selectedLessonId: defaultLessonId,
    readerScale: 1,
  });
  const [query, setQuery] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const lessonHeadingRef = useRef<HTMLHeadingElement>(null);

  const storageKey = user ? `aprova:ptbr-ava:v1:${user.uid}` : "";

  useEffect(() => {
    if (!user) return;
    let next: SavedPtBrState = {
      ready: true,
      completed: [],
      selectedLessonId: defaultLessonId,
      readerScale: 1,
    };
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedPtBrState>;
        const selectedExists = ptBrLessons.some((lesson) => lesson.id === parsed.selectedLessonId);
        next = {
          ready: true,
          completed: Array.isArray(parsed.completed)
            ? parsed.completed.filter((id): id is string => typeof id === "string" && ptBrLessons.some((lesson) => lesson.id === id))
            : [],
          selectedLessonId: selectedExists ? parsed.selectedLessonId! : defaultLessonId,
          readerScale: clampScale(typeof parsed.readerScale === "number" ? parsed.readerScale : 1),
        };
      }
    } catch {
      // A corrupt browser preference must not block access to the lesson.
    }
    // localStorage is client-only; hydrate the saved learning state after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSaved(next);
  }, [storageKey, user]);

  const selectedLesson = ptBrLessons.find((lesson) => lesson.id === saved.selectedLessonId) ?? ptBrLessons[0];
  const selectedIndex = Math.max(0, ptBrLessons.findIndex((lesson) => lesson.id === selectedLesson?.id));
  const completedSet = useMemo(() => new Set(saved.completed), [saved.completed]);
  const progressPercent = ptBrLessons.length === 0 ? 0 : Math.round((completedSet.size / ptBrLessons.length) * 100);

  const filteredModules = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("pt-BR");
    if (!normalized) return ptBrCourse.modules;
    return ptBrCourse.modules
      .map((module) => ({
        ...module,
        lessons: module.lessons.filter((lesson) =>
          `${module.title} ${module.description} ${lesson.title} ${lesson.objectives.join(" ")}`
            .toLocaleLowerCase("pt-BR")
            .includes(normalized),
        ),
      }))
      .filter((module) => module.lessons.length > 0);
  }, [query]);

  useEffect(() => {
    if (!saved.ready) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    lessonHeadingRef.current?.focus({ preventScroll: true });
    lessonHeadingRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  }, [saved.ready, saved.selectedLessonId]);

  if (loading) return <LoadingScreen />;
  if (!user) return <p className="p-8">Entre para acessar a Aula PT-BR.</p>;
  if (!saved.ready || !selectedLesson) return <AppShell user={user}><LoadingScreen inline /></AppShell>;

  function persist(next: SavedPtBrState) {
    setSaved(next);
    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({
          completed: next.completed,
          selectedLessonId: next.selectedLessonId,
          readerScale: next.readerScale,
        }),
      );
    } catch {
      // Browser storage is a progressive enhancement; the current session still works.
    }
  }

  function selectLesson(id: string) {
    if (id === saved.selectedLessonId) return;
    persist({ ...saved, selectedLessonId: id });
  }

  function toggleCompleted() {
    const isDone = completedSet.has(selectedLesson.id);
    const nextCompleted = isDone
      ? saved.completed.filter((id) => id !== selectedLesson.id)
      : [...saved.completed, selectedLesson.id];
    persist({ ...saved, completed: nextCompleted });
  }

  function changeReaderScale(delta: number) {
    persist({ ...saved, readerScale: clampScale(saved.readerScale + delta) });
  }

  function continueStudy() {
    const target = ptBrLessons.find((lesson) => !completedSet.has(lesson.id)) ?? ptBrLessons[0];
    if (target) selectLesson(target.id);
  }

  function goRelative(delta: number) {
    const target = ptBrLessons[selectedIndex + delta];
    if (target) selectLesson(target.id);
  }

  const selectedAnswer = answers[selectedLesson.id];
  const answered = selectedAnswer !== undefined;
  const correct = selectedAnswer === selectedLesson.quickCheck.correctIndex;

  return (
    <AppShell user={user}>
      <section className={styles.page} aria-labelledby="ptbr-title">
        <header className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>Trilha comum a todos os alunos</p>
            <h1 id="ptbr-title">{ptBrCourse.title}</h1>
            <p>{ptBrCourse.description}</p>
            <div className={styles.heroActions}>
              <button type="button" className="btn-primary" onClick={continueStudy}>
                Continuar estudando
                <ChevronRightIcon size={17} />
              </button>
              <span className={styles.accessibilityBadge}>Acessibilidade reforçada</span>
            </div>
          </div>

          <div className={styles.progressCard} aria-label="Seu progresso na trilha de Português">
            <div className={styles.progressTop}>
              <strong>{progressPercent}%</strong>
              <span>{completedSet.size} de {ptBrLessons.length} aulas concluídas</span>
            </div>
            <progress max={100} value={progressPercent} aria-label={`${progressPercent}% da trilha concluída`} />
            <small>O progresso desta primeira versão fica salvo neste navegador e nesta conta.</small>
          </div>
        </header>

        <div className={styles.workspace}>
          <aside className={styles.curriculum} aria-label="Conteúdo da trilha de Português">
            <div className={styles.curriculumHeader}>
              <div>
                <p className={styles.eyebrow}>Conteúdo</p>
                <h2>Mapa de aulas</h2>
              </div>
              <span>{ptBrLessons.length} aulas</span>
            </div>

            <label className={styles.searchLabel} htmlFor="ptbr-search">
              Buscar no conteúdo
            </label>
            <input
              id="ptbr-search"
              className={styles.searchInput}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ex.: regência, pontuação..."
            />

            <nav className={styles.lessonNav} aria-label="Aulas disponíveis">
              {filteredModules.length === 0 ? (
                <p className={styles.emptySearch}>Nenhuma aula encontrada para “{query}”.</p>
              ) : (
                filteredModules.map((module) => (
                  <section key={module.id} className={styles.moduleGroup} aria-labelledby={`module-${module.id}`}>
                    <div className={styles.moduleHeading}>
                      <h3 id={`module-${module.id}`}>{module.title}</h3>
                      <p>{module.description}</p>
                    </div>
                    <div className={styles.moduleLessons}>
                      {module.lessons.map((lesson) => {
                        const done = completedSet.has(lesson.id);
                        const active = lesson.id === selectedLesson.id;
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            className={`${styles.lessonButton} ${active ? styles.lessonButtonActive : ""}`}
                            aria-current={active ? "page" : undefined}
                            onClick={() => selectLesson(lesson.id)}
                          >
                            <span className={styles.lessonState} aria-hidden="true">
                              {done ? <CheckIcon size={14} /> : ptBrLessons.findIndex((item) => item.id === lesson.id) + 1}
                            </span>
                            <span className={styles.lessonButtonCopy}>
                              <strong>{lesson.title}</strong>
                              <small>{lesson.durationMinutes} min{done ? " · concluída" : ""}</small>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                ))
              )}
            </nav>
          </aside>

          <article className={styles.reader} aria-labelledby="lesson-title">
            <div className={styles.readerToolbar}>
              <div>
                <span>Aula {selectedIndex + 1} de {ptBrLessons.length}</span>
                <span aria-hidden="true">•</span>
                <span>{selectedLesson.moduleTitle}</span>
              </div>
              <div className={styles.textControls} aria-label="Tamanho do texto">
                <span>Texto</span>
                <button type="button" onClick={() => changeReaderScale(-0.05)} disabled={saved.readerScale <= 0.95} aria-label="Diminuir tamanho do texto">A−</button>
                <button type="button" onClick={() => changeReaderScale(0.05)} disabled={saved.readerScale >= 1.25} aria-label="Aumentar tamanho do texto">A+</button>
              </div>
            </div>

            <div className={styles.lessonHeader}>
              <p className={styles.eyebrow}>Aula guiada</p>
              <h2 id="lesson-title" ref={lessonHeadingRef} tabIndex={-1}>{selectedLesson.title}</h2>
              <p className={styles.duration}>Tempo sugerido: {selectedLesson.durationMinutes} minutos</p>
            </div>

            <section className={styles.objectives} aria-labelledby="objectives-title">
              <h3 id="objectives-title">Ao final desta aula, você deve conseguir</h3>
              <ul>
                {selectedLesson.objectives.map((objective) => <li key={objective}>{objective}</li>)}
              </ul>
            </section>

            <div className={styles.lessonContent}>
              <LessonMarkdown content={selectedLesson.contentMarkdown} fontScale={saved.readerScale} />
            </div>

            <section className={styles.quickCheck} aria-labelledby="quick-check-title">
              <div>
                <p className={styles.eyebrow}>Checagem rápida</p>
                <h3 id="quick-check-title">Fixe o ponto principal</h3>
              </div>
              <fieldset>
                <legend>{selectedLesson.quickCheck.prompt}</legend>
                <div className={styles.answerOptions}>
                  {selectedLesson.quickCheck.options.map((option, index) => {
                    const isSelected = selectedAnswer === index;
                    return (
                      <label key={option} className={`${styles.answerOption} ${isSelected ? styles.answerOptionSelected : ""}`}>
                        <input
                          type="radio"
                          name={`quick-check-${selectedLesson.id}`}
                          checked={isSelected}
                          onChange={() => setAnswers((current) => ({ ...current, [selectedLesson.id]: index }))}
                        />
                        <span>{option}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <div className={styles.answerFeedback} role="status" aria-live="polite">
                {answered ? (
                  <>
                    <strong>{correct ? "Resposta correta." : "Revise este ponto."}</strong>
                    <span>{selectedLesson.quickCheck.explanation}</span>
                  </>
                ) : (
                  <span>Selecione uma alternativa para conferir sua compreensão.</span>
                )}
              </div>
            </section>

            <footer className={styles.lessonFooter}>
              <button type="button" className="btn-secondary" onClick={() => goRelative(-1)} disabled={selectedIndex === 0}>
                Aula anterior
              </button>
              <button type="button" className={completedSet.has(selectedLesson.id) ? "btn-secondary" : "btn-primary"} onClick={toggleCompleted}>
                <CheckIcon size={17} />
                {completedSet.has(selectedLesson.id) ? "Marcar como não concluída" : "Concluir aula"}
              </button>
              <button type="button" className="btn-secondary" onClick={() => goRelative(1)} disabled={selectedIndex >= ptBrLessons.length - 1}>
                Próxima aula
              </button>
            </footer>
          </article>
        </div>

        <footer className={styles.sourceNote}>
          <strong>Base editorial:</strong> {ptBrCourse.sourceLabel} A organização em módulos, objetivos e checagens foi adaptada para o formato AVA do APROVA.
        </footer>
      </section>
    </AppShell>
  );
}
