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

type CourseView = "home" | "modules" | "lesson" | "progress" | "source";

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
  const [view, setView] = useState<CourseView>("modules");
  const [query, setQuery] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(ptBrCourse.modules.map((module) => [module.id, true])),
  );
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
      // Browser storage is progressive enhancement only.
    }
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
    if (!saved.ready || view !== "lesson") return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    lessonHeadingRef.current?.focus({ preventScroll: true });
    lessonHeadingRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  }, [saved.ready, saved.selectedLessonId, view]);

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
      // The current session remains usable when storage is unavailable.
    }
  }

  function openLesson(id: string) {
    persist({ ...saved, selectedLessonId: id });
    setView("lesson");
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
    if (target) openLesson(target.id);
  }

  function goRelative(delta: number) {
    const target = ptBrLessons[selectedIndex + delta];
    if (target) openLesson(target.id);
  }

  function toggleModule(moduleId: string) {
    setExpandedModules((current) => ({ ...current, [moduleId]: !current[moduleId] }));
  }

  const selectedAnswer = answers[selectedLesson.id];
  const answered = selectedAnswer !== undefined;
  const correct = selectedAnswer === selectedLesson.quickCheck.correctIndex;

  const courseLinks: Array<{ id: CourseView; label: string }> = [
    { id: "home", label: "Início" },
    { id: "modules", label: "Módulos" },
    { id: "progress", label: "Progresso" },
    { id: "source", label: "Material-base" },
  ];

  return (
    <AppShell user={user}>
      <section className={styles.canvasShell} aria-labelledby="course-title">
        <div className={styles.courseHeader}>
          <div className={styles.breadcrumbs} aria-label="Navegação estrutural">
            <button type="button" onClick={() => setView("home")}>Aula PT-BR</button>
            {view === "lesson" && (
              <>
                <span aria-hidden="true">/</span>
                <button type="button" onClick={() => setView("modules")}>Módulos</button>
                <span aria-hidden="true">/</span>
                <span>{selectedLesson.title}</span>
              </>
            )}
            {view !== "lesson" && view !== "home" && (
              <>
                <span aria-hidden="true">/</span>
                <span>{courseLinks.find((item) => item.id === view)?.label}</span>
              </>
            )}
          </div>
          <h1 id="course-title">{ptBrCourse.title}</h1>
        </div>

        <div className={styles.courseGrid}>
          <aside className={styles.courseNavigation} aria-label="Navegação do curso">
            <button type="button" className={view === "home" ? styles.courseNavActive : ""} onClick={() => setView("home")}>Início</button>
            <button type="button" className={view === "modules" || view === "lesson" ? styles.courseNavActive : ""} onClick={() => setView("modules")}>Módulos</button>
            <button type="button" className={view === "progress" ? styles.courseNavActive : ""} onClick={() => setView("progress")}>Progresso</button>
            <button type="button" className={view === "source" ? styles.courseNavActive : ""} onClick={() => setView("source")}>Material-base</button>
          </aside>

          <main className={styles.contentArea}>
            {view === "home" && (
              <section className={styles.homeView} aria-labelledby="home-title">
                <div className={styles.contentHeading}>
                  <div>
                    <p className={styles.kicker}>Curso comum do APROVA</p>
                    <h2 id="home-title">Português para concursos</h2>
                    <p>{ptBrCourse.description}</p>
                  </div>
                </div>

                <div className={styles.homeIntro}>
                  <h3>Bem-vindo à Aula PT-BR</h3>
                  <p>O conteúdo está organizado em módulos sequenciais. Avance pelas aulas, faça a checagem rápida e marque cada etapa como concluída.</p>
                  <button type="button" className="btn-primary" onClick={continueStudy}>
                    {completedSet.size > 0 ? "Continuar curso" : "Começar curso"}
                    <ChevronRightIcon size={17} />
                  </button>
                </div>

                <div className={styles.homeSections}>
                  <section>
                    <h3>Estrutura do curso</h3>
                    <dl>
                      <div><dt>Módulos</dt><dd>{ptBrCourse.modules.length}</dd></div>
                      <div><dt>Aulas</dt><dd>{ptBrLessons.length}</dd></div>
                      <div><dt>Concluídas</dt><dd>{completedSet.size}</dd></div>
                    </dl>
                  </section>
                  <section>
                    <h3>Como estudar</h3>
                    <ol>
                      <li>Abra os módulos na ordem sugerida.</li>
                      <li>Leia os objetivos antes do conteúdo.</li>
                      <li>Responda à checagem rápida.</li>
                      <li>Conclua a aula e avance para a próxima.</li>
                    </ol>
                  </section>
                </div>
              </section>
            )}

            {view === "modules" && (
              <section aria-labelledby="modules-title">
                <div className={styles.contentHeading}>
                  <div>
                    <h2 id="modules-title">Módulos</h2>
                    <p>Conteúdo organizado em sequência de aprendizagem.</p>
                  </div>
                  <label className={styles.searchBox}>
                    <span>Buscar</span>
                    <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar aula ou assunto" />
                  </label>
                </div>

                <div className={styles.moduleList}>
                  {filteredModules.length === 0 ? (
                    <div className={styles.emptyState}>Nenhum conteúdo encontrado para “{query}”.</div>
                  ) : (
                    filteredModules.map((module, moduleIndex) => {
                      const expanded = expandedModules[module.id] ?? true;
                      const done = module.lessons.filter((lesson) => completedSet.has(lesson.id)).length;
                      return (
                        <section key={module.id} className={styles.moduleBlock} aria-labelledby={`module-${module.id}`}>
                          <button type="button" className={styles.moduleHeader} onClick={() => toggleModule(module.id)} aria-expanded={expanded}>
                            <span className={styles.moduleCaret} aria-hidden="true">{expanded ? "▾" : "▸"}</span>
                            <span className={styles.moduleTitleCopy}>
                              <strong id={`module-${module.id}`}>Módulo {moduleIndex + 1}: {module.title}</strong>
                              <small>{module.description}</small>
                            </span>
                            <span className={styles.moduleProgress}>{done}/{module.lessons.length}</span>
                          </button>

                          {expanded && (
                            <div className={styles.moduleItems}>
                              {module.lessons.map((lesson) => {
                                const index = ptBrLessons.findIndex((item) => item.id === lesson.id);
                                const doneLesson = completedSet.has(lesson.id);
                                return (
                                  <button key={lesson.id} type="button" className={styles.moduleItem} onClick={() => openLesson(lesson.id)}>
                                    <span className={`${styles.statusIcon} ${doneLesson ? styles.statusDone : ""}`} aria-hidden="true">
                                      {doneLesson ? <CheckIcon size={14} /> : "○"}
                                    </span>
                                    <span className={styles.itemCopy}>
                                      <strong>{lesson.title}</strong>
                                      <small>Aula {index + 1} · {lesson.durationMinutes} min</small>
                                    </span>
                                    <span className={styles.itemAction}>Abrir</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </section>
                      );
                    })
                  )}
                </div>
              </section>
            )}

            {view === "lesson" && (
              <article className={styles.lessonView} aria-labelledby="lesson-title">
                <div className={styles.lessonTopbar}>
                  <div>
                    <span>{selectedLesson.moduleTitle}</span>
                    <span aria-hidden="true">•</span>
                    <span>Aula {selectedIndex + 1} de {ptBrLessons.length}</span>
                  </div>
                  <div className={styles.textControls} aria-label="Tamanho do texto">
                    <span>Texto</span>
                    <button type="button" onClick={() => changeReaderScale(-0.05)} disabled={saved.readerScale <= 0.95} aria-label="Diminuir tamanho do texto">A−</button>
                    <button type="button" onClick={() => changeReaderScale(0.05)} disabled={saved.readerScale >= 1.25} aria-label="Aumentar tamanho do texto">A+</button>
                  </div>
                </div>

                <header className={styles.lessonHeader}>
                  <h2 id="lesson-title" ref={lessonHeadingRef} tabIndex={-1}>{selectedLesson.title}</h2>
                  <p>Tempo sugerido: {selectedLesson.durationMinutes} minutos</p>
                </header>

                <section className={styles.objectives} aria-labelledby="objectives-title">
                  <h3 id="objectives-title">Objetivos da aula</h3>
                  <ul>{selectedLesson.objectives.map((objective) => <li key={objective}>{objective}</li>)}</ul>
                </section>

                <div className={styles.lessonContent}>
                  <LessonMarkdown content={selectedLesson.contentMarkdown} fontScale={saved.readerScale} />
                </div>

                <section className={styles.quickCheck} aria-labelledby="quick-check-title">
                  <h3 id="quick-check-title">Checagem rápida</h3>
                  <fieldset>
                    <legend>{selectedLesson.quickCheck.prompt}</legend>
                    <div className={styles.answerOptions}>
                      {selectedLesson.quickCheck.options.map((option, index) => {
                        const isSelected = selectedAnswer === index;
                        return (
                          <label key={option} className={`${styles.answerOption} ${isSelected ? styles.answerOptionSelected : ""}`}>
                            <input type="radio" name={`quick-check-${selectedLesson.id}`} checked={isSelected} onChange={() => setAnswers((current) => ({ ...current, [selectedLesson.id]: index }))} />
                            <span>{option}</span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                  <div className={styles.answerFeedback} role="status" aria-live="polite">
                    {answered ? (
                      <><strong>{correct ? "Resposta correta." : "Revise este ponto."}</strong><span>{selectedLesson.quickCheck.explanation}</span></>
                    ) : (
                      <span>Selecione uma alternativa para conferir sua compreensão.</span>
                    )}
                  </div>
                </section>

                <footer className={styles.lessonFooter}>
                  <button type="button" className="btn-secondary" onClick={() => goRelative(-1)} disabled={selectedIndex === 0}>Aula anterior</button>
                  <button type="button" className={completedSet.has(selectedLesson.id) ? "btn-secondary" : "btn-primary"} onClick={toggleCompleted}>
                    <CheckIcon size={17} />
                    {completedSet.has(selectedLesson.id) ? "Concluída" : "Marcar como concluída"}
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => goRelative(1)} disabled={selectedIndex >= ptBrLessons.length - 1}>Próxima aula</button>
                </footer>
              </article>
            )}

            {view === "progress" && (
              <section aria-labelledby="progress-title">
                <div className={styles.contentHeading}>
                  <div><h2 id="progress-title">Progresso</h2><p>Acompanhe seu avanço no curso de Português.</p></div>
                </div>
                <div className={styles.progressSummary}>
                  <strong>{progressPercent}%</strong>
                  <div>
                    <progress max={100} value={progressPercent} aria-label={`${progressPercent}% concluído`} />
                    <p>{completedSet.size} de {ptBrLessons.length} aulas concluídas.</p>
                  </div>
                </div>
                <div className={styles.progressTable} role="table" aria-label="Progresso por módulo">
                  {ptBrCourse.modules.map((module) => {
                    const done = module.lessons.filter((lesson) => completedSet.has(lesson.id)).length;
                    return <div key={module.id} className={styles.progressRow} role="row"><span role="cell">{module.title}</span><span role="cell">{done}/{module.lessons.length}</span></div>;
                  })}
                </div>
              </section>
            )}

            {view === "source" && (
              <section aria-labelledby="source-title">
                <div className={styles.contentHeading}>
                  <div><h2 id="source-title">Material-base</h2><p>Origem editorial usada para estruturar esta trilha.</p></div>
                </div>
                <div className={styles.sourcePanel}>
                  <h3>{ptBrCourse.sourceLabel}</h3>
                  <p>O conteúdo foi reorganizado em módulos, objetivos e checagens para uso educacional dentro do APROVA. A adaptação não altera a fonte original nem substitui sua leitura integral.</p>
                </div>
              </section>
            )}
          </main>

          <aside className={styles.courseSidebar} aria-label="Resumo do curso">
            <section>
              <h2>Progresso do curso</h2>
              <strong className={styles.progressNumber}>{progressPercent}%</strong>
              <progress max={100} value={progressPercent} aria-label={`${progressPercent}% do curso concluído`} />
              <p>{completedSet.size} de {ptBrLessons.length} aulas concluídas</p>
            </section>
            <section>
              <h2>Próximo passo</h2>
              <button type="button" className={styles.sidebarAction} onClick={continueStudy}>
                {completedSet.size === ptBrLessons.length ? "Revisar curso" : "Continuar estudando"}
                <ChevronRightIcon size={16} />
              </button>
            </section>
            <section>
              <h2>Curso</h2>
              <dl className={styles.courseFacts}>
                <div><dt>Módulos</dt><dd>{ptBrCourse.modules.length}</dd></div>
                <div><dt>Aulas</dt><dd>{ptBrLessons.length}</dd></div>
              </dl>
            </section>
          </aside>
        </div>
      </section>
    </AppShell>
  );
}
