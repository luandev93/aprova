import type { CarouselOutcomes } from "@/components/question-carousel";

type Tier = {
  label: string;
  recommendation: string;
};

function tierFor(percent: number): Tier {
  if (percent < 50) {
    return { label: "dificuldade alta", recommendation: "revisar a aula e responder uma nova rodada" };
  }
  if (percent < 75) {
    return { label: "atenção", recommendation: "fazer uma revisão curta" };
  }
  return { label: "domínio satisfatório", recommendation: "revisão espaçada" };
}

/**
 * Session recap shown after the carousel is completed. This summarizes at
 * the subject level, not per topic — the backend doesn't model topics yet
 * (questions only belong to a subject, see docs/app-handoff.md), so a real
 * per-topic diagnostic is future work, not something to fake here.
 */
export function SessionSummary({ subjectTitle, outcomes }: { subjectTitle: string; outcomes: CarouselOutcomes }) {
  const values = Object.values(outcomes);
  const total = values.length;
  const correct = values.filter((o) => o.state === "CORRETA").length;
  const wrong = values.filter((o) => o.state === "ERRADA").length;
  const skipped = values.filter((o) => o.state === "PULADA").length;
  const unanswered = values.filter((o) => o.state === "NAO_RESPONDIDA").length;
  const graded = correct + wrong;
  const percent = graded > 0 ? Math.round((correct / graded) * 100) : 0;
  const tier = tierFor(percent);

  return (
    <section className="panel flex flex-col gap-4" aria-label={`Resumo da sessão de ${subjectTitle}`}>
      <div className="panel-title">
        <h2>Resumo — {subjectTitle}</h2>
        <span>{total} questões</span>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div>
          <dt className="stat-help">Corretas</dt>
          <dd className="text-lg font-semibold" style={{ color: "var(--success)" }}>{correct}</dd>
        </div>
        <div>
          <dt className="stat-help">Erradas</dt>
          <dd className="text-lg font-semibold" style={{ color: "var(--danger)" }}>{wrong}</dd>
        </div>
        <div>
          <dt className="stat-help">Puladas</dt>
          <dd className="text-lg font-semibold">{skipped}</dd>
        </div>
        <div>
          <dt className="stat-help">Não respondidas</dt>
          <dd className="text-lg font-semibold">{unanswered}</dd>
        </div>
      </dl>

      {graded > 0 && (
        <div
          className="rounded-lg border p-3 text-sm"
          style={{
            borderColor: percent < 50 ? "var(--danger)" : percent < 75 ? "var(--line)" : "var(--success)",
            background: percent < 50 ? "var(--danger-soft)" : percent < 75 ? "var(--surface-muted)" : "var(--success-soft)",
          }}
        >
          <p className="font-semibold">
            Desempenho: {percent}% ({tier.label})
          </p>
          <p className="stat-help mt-1">Recomendação: {tier.recommendation}.</p>
        </div>
      )}

      {graded === 0 && <p className="stat-help">Nenhuma questão respondida ainda nesta rodada.</p>}
    </section>
  );
}
