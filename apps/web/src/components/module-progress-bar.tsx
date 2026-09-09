import { ChartIcon } from "@/components/icons";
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

// One color per subject row — cycles if there are more than four.
const BAR_COLORS = ["#2f7fe0", "#14b8a6", "#f0506e", "#f59e0b", "#8b5cf6", "#22c55e"];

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
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <ChartIcon size={18} style={{ color: "var(--primary)" }} />
          <div>
            <h2 id="module-progress-title" style={{ margin: 0 }}>Progresso do módulo</h2>
            <span style={{ fontWeight: 400, fontSize: 11, color: "var(--muted)" }}>Seu progresso por matéria no módulo</span>
          </div>
        </div>
        <span style={{ textAlign: "right" }}>
          <strong style={{ display: "block", fontSize: 16 }}>{overall}%</strong>
          <span style={{ fontSize: 10 }}>concluído</span>
        </span>
      </div>

      <div style={{ display: "grid", gap: 12, marginTop: 4 }}>
        {subjects.map((subject, index) => {
          const weight = Math.round(weights[index]);
          const color = BAR_COLORS[index % BAR_COLORS.length];
          return (
            <div key={subject.id}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5, fontSize: 12.5 }}>
                <SubjectIcon title={subject.title} size={15} />
                <strong style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {shortTitle(subject.title)}
                </strong>
                <span style={{ color: "var(--muted)", fontSize: 11 }}>Peso {weight}%</span>
              </div>
              <div
                role="img"
                aria-label={shortTitle(subject.title) + ": peso " + weight + "% do edital, " + Math.round(progress[index]) + "% das aulas concluídas"}
                title={Math.round(progress[index]) + "% das aulas concluídas"}
                style={{ height: 22, borderRadius: 8, background: "var(--primary-soft)", overflow: "hidden" }}
              >
                <div
                  style={{
                    width: `${Math.max(weight, 14)}%`,
                    height: "100%",
                    background: color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    padding: "0 8px",
                    boxSizing: "border-box",
                    transition: "width 220ms ease",
                  }}
                >
                  <span style={{ color: "#fff", fontSize: 11, fontWeight: 700 }}>{weight}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
