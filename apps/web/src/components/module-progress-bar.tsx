import { ChartIcon } from "@/components/icons";
import { SubjectIcon } from "@/components/subject-icon";
import type { SubjectProgress } from "@/lib/student-api";

function shortTitle(title: string) {
  const normalized = title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (normalized.includes("portugues")) return "Português";
  if (normalized.includes("informatica")) return "Informática";
  if (normalized.includes("legislacao") && normalized.includes("saude")) return "Legislação em Saúde";
  if (normalized.includes("legislacao") && normalized.includes("professor")) return "Legislação para Professores";
  if (normalized.includes("enfermagem") || normalized.includes("enfermeiro")) return "Enfermagem";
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
          const done = Math.round(progress[index]);
          const color = BAR_COLORS[index % BAR_COLORS.length];
          // Below this fill width the "X%" label can't fit inside the bar
          // (it'd be clipped or overlap the track) — show it just outside
          // the fill instead of forcing a fake minimum width on the bar.
          const labelFitsInside = done >= 12;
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
                aria-label={shortTitle(subject.title) + ": " + done + "% das aulas concluídas (peso " + weight + "% do edital)"}
                title={done + "% das aulas concluídas"}
                style={{ height: 22, borderRadius: 8, background: "var(--primary-soft)", overflow: "hidden", position: "relative" }}
              >
                <div
                  style={{
                    width: `${done}%`,
                    height: "100%",
                    background: color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    padding: labelFitsInside ? "0 8px" : 0,
                    boxSizing: "border-box",
                    transition: "width 220ms ease",
                  }}
                >
                  {labelFitsInside && <span style={{ color: "#fff", fontSize: 11, fontWeight: 700 }}>{done}%</span>}
                </div>
                {!labelFitsInside && (
                  <span
                    style={{
                      position: "absolute",
                      top: "50%",
                      left: `calc(${done}% + 8px)`,
                      transform: "translateY(-50%)",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "var(--foreground)",
                    }}
                  >
                    {done}%
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
