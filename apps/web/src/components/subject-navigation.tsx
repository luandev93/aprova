"use client";

import { SubjectIcon } from "@/components/subject-icon";

export type SubjectNavigationItem = {
  id: string;
  title: string;
  lessons: { completed: boolean; questions: { answer?: { correct: boolean } | null }[] }[];
};

const CARD_THRESHOLD = 6;

/**
 * Navegação de disciplinas do curso. Até 6 matérias mantém as abas
 * horizontais históricas; acima disso vira cards, para a barra não crescer
 * demais (SEFAZ PE tem 19 disciplinas).
 */
export function SubjectNavigation({
  subjects,
  activeId,
  openIds,
  onSelect,
  ariaLabel,
  itemLabel = "aulas",
  isLessonDone,
}: {
  subjects: SubjectNavigationItem[];
  activeId?: string;
  /** Cards: disciplinas com janela aberta (todas ficam destacadas). */
  openIds?: string[];
  onSelect: (subjectId: string) => void;
  ariaLabel: string;
  itemLabel?: string;
  isLessonDone?: (lesson: SubjectNavigationItem["lessons"][number]) => boolean;
}) {
  const lessonDone = (lesson: SubjectNavigationItem["lessons"][number]) => (isLessonDone ? isLessonDone(lesson) : Boolean(lesson.completed));
  if (subjects.length <= CARD_THRESHOLD) {
    return (
      <div className="subject-tabs" role="tablist" aria-label={ariaLabel}>
        {subjects.map((subject) => {
          const total = subject.lessons.length;
          const done = subject.lessons.filter(lessonDone).length;
          return (
            <button
              key={subject.id}
              type="button"
              role="tab"
              aria-selected={subject.id === activeId}
              className={subject.id === activeId ? "subject-tab active" : "subject-tab"}
              onClick={() => onSelect(subject.id)}
            >
              <SubjectIcon title={subject.title} size={16} />
              {subject.title}
              <span className="subject-tab-count">{done}/{total}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="subject-cards" role="tablist" aria-label={ariaLabel}>
      {subjects.map((subject) => {
        const total = subject.lessons.length;
        const done = subject.lessons.filter(lessonDone).length;
        const percentage = total > 0 ? Math.round((done / total) * 100) : 0;
        const active = openIds ? openIds.includes(subject.id) : subject.id === activeId;
        return (
          <button
            key={subject.id}
            type="button"
            role="tab"
            aria-selected={active}
            className={active ? "course-card subject-card is-active" : "course-card subject-card"}
            onClick={() => onSelect(subject.id)}
          >
            <span className="course-icon"><SubjectIcon title={subject.title} size={22} /></span>
            <span className="subject-card__title">{subject.title}</span>
            <span className="subject-card__meta">{done}/{total} {itemLabel}</span>
            <span className="subject-card__progress">
              <span className="progress-bar" aria-hidden="true">
                <span className="progress-fill" style={{ width: `${percentage}%` }} />
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
