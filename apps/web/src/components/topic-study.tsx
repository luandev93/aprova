"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, ChevronRightIcon, RotateIcon } from "@/components/icons";
import { LessonQuestionCarousel } from "@/components/lesson-question-carousel";
import { SubjectIcon } from "@/components/subject-icon";
import { BranchProgress, isTopicDone, MostAskedBadge } from "@/lib/teaching-method";
import type { StudyAnswer, StudyQuestion } from "@/lib/student-api";

type Topic = { id: string; title: string; completed: boolean; most_asked?: boolean; questions: StudyQuestion[] };
type TopicSubject = { id: string; title: string; lessons: Topic[] };

/**
 * Método APROVADO: matéria → assunto → questões. As matérias ficam nas abas;
 * ao escolher uma, aparece a lista de assuntos (ordem da trilha, selo "Mais
 * cobrado", escolha livre). Ao escolher o assunto, o carrossel abre direto.
 * O assunto conta como concluído quando todas as questões foram respondidas.
 */
export function TopicStudy({
  courseId,
  subjects,
  initialSubjectId,
  resetVersions,
  onSubjectChange,
  onAnswerSaved,
  onRequestReset,
}: {
  courseId: string;
  subjects: TopicSubject[];
  initialSubjectId?: string;
  resetVersions: Record<string, number>;
  onSubjectChange?: (subjectId: string) => void;
  onAnswerSaved: (lessonId: string, questionId: string, answer: StudyAnswer) => void;
  onRequestReset: (lesson: { id: string; title: string }) => void;
}) {
  const [activeSubjectId, setActiveSubjectId] = useState(() => subjects.find((s) => s.id === initialSubjectId)?.id ?? subjects[0]?.id ?? "");
  const [activeTopicId, setActiveTopicId] = useState("");
  const [hideAnswered, setHideAnswered] = useState(true);
  const topRef = useRef<HTMLDivElement>(null);

  const subject = subjects.find((s) => s.id === activeSubjectId) ?? subjects[0];
  const topic = subject?.lessons.find((l) => l.id === activeTopicId);
  const topicIndex = topic && subject ? subject.lessons.indexOf(topic) : -1;
  const nextTopic = subject && topicIndex >= 0 ? subject.lessons[topicIndex + 1] : undefined;

  useEffect(() => {
    if (activeTopicId) topRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, [activeTopicId]);

  function chooseSubject(id: string) {
    setActiveSubjectId(id);
    setActiveTopicId("");
    onSubjectChange?.(id);
  }

  if (!subject) return <div className="panel" style={{ marginTop: 20 }}>Este curso ainda não tem matérias publicadas.</div>;

  return (
    <div ref={topRef} style={{ scrollMarginTop: 80 }}>
      {subjects.length > 1 && (
        <div className="subject-tabs" role="tablist" aria-label="Matérias do curso">
          {subjects.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={s.id === subject.id}
              className={s.id === subject.id ? "subject-tab active" : "subject-tab"}
              onClick={() => chooseSubject(s.id)}
            >
              <SubjectIcon title={s.title} size={16} />
              {s.title}
              <span className="subject-tab-count">{s.lessons.filter(isTopicDone).length}/{s.lessons.length}</span>
            </button>
          ))}
        </div>
      )}

      {!topic ? (
        <section aria-label={`Assuntos de ${subject.title}`} style={{ marginTop: 18 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>Escolha o assunto</h2>
          <p style={{ margin: "4px 0 14px", fontSize: 12.5, color: "var(--muted)" }}>
            Ordem sugerida do básico ao avançado. Comece por onde quiser.
          </p>
          {subject.lessons.length === 0 ? (
            <div className="panel">Esta matéria ainda não tem assuntos publicados.</div>
          ) : (
            <div className="topic-picker">
              {subject.lessons.map((lesson, index) => {
                const done = isTopicDone(lesson);
                return (
                  <button key={lesson.id} type="button" className={`topic-picker__item${done ? " is-done" : ""}`} onClick={() => setActiveTopicId(lesson.id)}>
                    <span className="topic-picker__number" aria-hidden="true">{done ? <CheckIcon size={14} /> : index + 1}</span>
                    <span className="topic-picker__text">
                      <strong>{lesson.title}</strong>
                      {lesson.most_asked && <MostAskedBadge />}
                      <BranchProgress questions={lesson.questions} />
                    </span>
                    <ChevronRightIcon size={16} style={{ flex: "none", color: "var(--muted)" }} />
                  </button>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <section aria-label={topic.title} style={{ marginTop: 16 }}>
          <button type="button" className="topic-back" onClick={() => setActiveTopicId("")}>
            ← Assuntos de {subject.title}
          </button>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap", marginTop: 10 }}>
            <div style={{ minWidth: 0 }}>
              <div className="eyebrow" style={{ color: "var(--primary)" }}>Assunto {topicIndex + 1} de {subject.lessons.length}</div>
              <h2 style={{ fontSize: 22, fontWeight: 800, margin: "4px 0 0" }}>
                {topic.title}
                {topic.most_asked && <MostAskedBadge inline />}
              </h2>
              <BranchProgress questions={topic.questions} />
            </div>
            {topic.questions.some((q) => q.answer) && (
              <button type="button" className="btn-secondary" onClick={() => onRequestReset({ id: topic.id, title: topic.title })}>
                <RotateIcon size={16} />
                Resetar questões
              </button>
            )}
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, fontSize: 12.5, color: "var(--muted)", cursor: "pointer" }}>
            <input type="checkbox" checked={hideAnswered} onChange={(e) => setHideAnswered(e.target.checked)} />
            Ocultar questões já respondidas
          </label>
          <div style={{ marginTop: 14 }}>
            <LessonQuestionCarousel
              key={`${topic.id}-${resetVersions[topic.id] ?? 0}-${hideAnswered}`}
              courseId={courseId}
              questions={topic.questions}
              hideAnswered={hideAnswered}
              title="Questões"
              allAnsweredText="Você já respondeu todas as questões deste assunto. Desmarque “Ocultar questões já respondidas” para revisar."
              onAnswerSaved={(questionId, answer) => onAnswerSaved(topic.id, questionId, answer)}
              summaryAction={nextTopic ? (
                <button type="button" className="btn-primary" onClick={() => setActiveTopicId(nextTopic.id)}>
                  Próximo assunto: {nextTopic.title}
                </button>
              ) : undefined}
            />
          </div>
        </section>
      )}
    </div>
  );
}
