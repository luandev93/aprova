import Link from "next/link";

export function ResourceState({
  title, description, loading = false, onRetry, href, action,
}: {
  title: string;
  description?: string;
  loading?: boolean;
  onRetry?: () => void;
  href?: string;
  action?: string;
}) {
  return (
    <div className="resource-state panel" role={onRetry ? "alert" : "status"} aria-busy={loading}>
      {loading && <span className="resource-state__indicator" aria-hidden="true" />}
      <div><strong>{title}</strong>{description && <p>{description}</p>}</div>
      {onRetry && <button type="button" className="btn-secondary" onClick={onRetry}>Tentar novamente</button>}
      {href && <Link className="btn-secondary" href={href}>{action ?? "Ver ajuda"}</Link>}
    </div>
  );
}
