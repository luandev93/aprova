import { SubjectIcon } from "@/components/subject-icon";
import type { SubjectProgress } from "@/lib/student-api";

function shortTitle(title: string) {
  const normalized = title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (normalized.includes("portugues")) return "Português";
  if (normalized.includes("informatica")) return "Informática";
  if (normalized.includes("agente comunitario") || normalized.includes("acs")) return "ACS";
  if (normalized.includes("saude publica")) return "Saúde Pública";
  return title;
}

function subjectWeights(subjects: SubjectProgress[]) {
  const explicitTotal = subjects.reduce((sum, subject) => sum + (subject.exam_weight_percent ?? 0), 0);
  const missing = subjects.filter((subject) => subject.exam_weight_percent == null).length;
  const fallback = missing > 0 ? Math.max(0, 100 - explicitTotal) / missing : 0;
  const raw = subjects.map((subject) => subject.exam_weight_percent ?? fallback);
  const total = raw.reduce((sum, value) => sum + value, 0);
  return total > 0 ? raw.map((value) => (value / total) * 100) : subjects.map(() => 100 / subjects.length);
}

export function ModuleProgressBar({ subjects }: { subjects: SubjectProgress[] }) {
  if (subjects.length === 0) return null;

  const weights = subjectWeights(subjects);
  const progress = subjects.map((subject) =>
    subject.total_lessons > 0 ? Math.min(100, (subject.completed_lessons / subject.total_lessons) * 100) : 0,
  );
  const overall = Math.round(progress.reduce((sum, value, index) => sum + value * weights[index] / 100, 0));

  return (
    <section className="panel" aria-labelledby="module-progress-title">
      <div className="panel-title">
        <h2 id="module-progress-title">Progresso do módulo</h2>
        <strong>{overall}%</strong>
      </div>

      <div
        role="img"
        aria-label={subjects.map((subject, index) =>
          shortTitle(subject.title) + ": " + Math.round(progress[index]) + "% concluído, peso " + Math.round(weights[index]) + "%"
        ).join("; ")}
        style={{ display: "flex", gap: 3, height: 14, marginTop: 4 }}
      >
        {subjects.map((subject, index) => (
          <div
            key={subject.id}
            title={subject.title + " — " + Math.round(progress[index]) + "% concluído"}
            style={{
              flex: "0 0 calc(" + weights[index] + "% - 2px)",
              minWidth: 0,
              overflow: "hidden",
              borderRadius: 5,
              background: "var(--primary-soft)",
            }}
          >
            <div
              style={{
                width: progress[index] + "%",
                height: "100%",
                background: "var(--primary)",
                transition: "width 180ms ease",
              }}
            />
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 3, marginTop: 10 }}>
        {subjects.map((subject, index) => (
          <div key={subject.id} style={{ flex: "0 0 calc(" + weights[index] + "% - 2px)", minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 5, color: "var(--primary)" }}>
              <SubjectIcon title={subject.title} size={15} />
              <strong style={{ fontSize: 11, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {shortTitle(subject.title)}
              </strong>
            </div>
            <div className="stat-help" style={{ marginTop: 3 }}>
              {Math.round(progress[index])}% · peso {Math.round(weights[index])}%
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
