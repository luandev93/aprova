import type { TopicPerformanceItem } from "@/lib/student-api";

type TopicPieChartProps = {
  title: string;
  description: string;
  items: TopicPerformanceItem[];
  tone: "correct" | "wrong";
};

type Slice = {
  label: string;
  count: number;
};

const CORRECT_COLORS = ["#0b4f9c", "#1671c5", "#3292d0", "#45a3a2", "#15803d", "#58a85f", "#8ac46b"];
const WRONG_COLORS = ["#8f1d14", "#b42318", "#d04436", "#e05c4f", "#e87965", "#ef9a85", "#f3b6a6"];

function compact(items: TopicPerformanceItem[]): Slice[] {
  const grouped = new Map<string, number>();
  for (const item of items) {
    const label = `${item.subject_title} · ${item.topic_title}`;
    grouped.set(label, (grouped.get(label) ?? 0) + item.count);
  }
  const ordered = [...grouped.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "pt-BR"));

  if (ordered.length <= 7) return ordered;
  return [
    ...ordered.slice(0, 6),
    { label: "Outros tópicos", count: ordered.slice(6).reduce((sum, item) => sum + item.count, 0) },
  ];
}

function point(angle: number, radius = 54) {
  const radians = ((angle - 90) * Math.PI) / 180;
  return { x: 60 + radius * Math.cos(radians), y: 60 + radius * Math.sin(radians) };
}

function sector(startAngle: number, endAngle: number) {
  const start = point(startAngle);
  const end = point(endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M 60 60 L ${start.x} ${start.y} A 54 54 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
}

export function TopicPieChart({ title, description, items, tone }: TopicPieChartProps) {
  const slices = compact(items);
  const total = slices.reduce((sum, item) => sum + item.count, 0);
  const colors = tone === "correct" ? CORRECT_COLORS : WRONG_COLORS;

  return (
    <section className="panel topic-chart">
      <div className="panel-title">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <strong className={tone === "correct" ? "topic-total topic-total-correct" : "topic-total topic-total-wrong"}>
          {total}
        </strong>
      </div>

      {total === 0 ? (
        <div className="topic-chart-empty">
          <p>Ainda não há respostas {tone === "correct" ? "corretas" : "erradas"} para analisar.</p>
          <span>Responda às questões das aulas para formar este diagnóstico.</span>
        </div>
      ) : (
        <div className="topic-chart-body">
          <svg
            className="topic-pie"
            viewBox="0 0 120 120"
            role="img"
            aria-label={`${title}: ${total} questões distribuídas por tópico do edital`}
          >
            {slices.length === 1 ? (
              <circle cx="60" cy="60" r="54" fill={colors[0]} />
            ) : (
              slices.map((slice, index) => {
                const before = slices.slice(0, index).reduce((sum, item) => sum + item.count, 0);
                const start = (before / total) * 360;
                const end = ((before + slice.count) / total) * 360;
                return <path key={slice.label} d={sector(start, end)} fill={colors[index % colors.length]} />;
              })
            )}
          </svg>

          <ol className="topic-chart-legend" aria-label="Detalhamento por tópico">
            {slices.map((slice, index) => {
              const percentage = Math.round((slice.count / total) * 100);
              return (
                <li key={slice.label}>
                  <span className="topic-legend-color" style={{ background: colors[index % colors.length] }} aria-hidden="true" />
                  <span className="topic-legend-label">{slice.label}</span>
                  <strong>{slice.count}</strong>
                  <span>{percentage}%</span>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </section>
  );
}
