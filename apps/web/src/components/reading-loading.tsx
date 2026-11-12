/**
 * Reading loader. With `progress` it renders a determinate bar whose width
 * tracks the real request milestones reported by the caller; without it the
 * bar stays indeterminate. The three dots keep signalling activity while the
 * request is in flight (before the first measurable milestone).
 */
export function ReadingLoading({
  label = "Carregando leitura",
  progress,
}: {
  label?: string;
  progress?: number;
}) {
  const determinate = typeof progress === "number";
  const value = determinate ? Math.max(0, Math.min(100, Math.round(progress as number))) : 0;
  return (
    <div className="reading-loading" role="status" aria-live="polite" aria-label={`${label}...`}>
      <div
        className="reading-loading__track"
        role={determinate ? "progressbar" : undefined}
        aria-valuemin={determinate ? 0 : undefined}
        aria-valuemax={determinate ? 100 : undefined}
        aria-valuenow={determinate ? value : undefined}
        aria-hidden={determinate ? undefined : true}
      >
        <div
          className={
            determinate
              ? "reading-loading__bar reading-loading__bar--determinate"
              : "reading-loading__bar"
          }
          style={determinate ? { width: `${value}%` } : undefined}
        />
      </div>
      <span className="reading-loading__label">
        {label}
        <span className="reading-loading__dots" aria-hidden="true">
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className="reading-loading__dot"
              style={{ animationDelay: `${index * 0.14}s` }}
            />
          ))}
        </span>
        {determinate && <span className="reading-loading__percent">{value}%</span>}
      </span>
    </div>
  );
}
