/**
 * Compact reading loader: an indeterminate horizontal bar plus three animated
 * dots. Used while a Harrison 22E reading block is being fetched, so the wait
 * reads as real progress instead of a static sentence.
 */
export function ReadingLoading({ label = "Carregando leitura" }: { label?: string }) {
  return (
    <div className="reading-loading" role="status" aria-live="polite" aria-label={`${label}...`}>
      <div className="reading-loading__track" aria-hidden="true">
        <div className="reading-loading__bar" />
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
      </span>
    </div>
  );
}
