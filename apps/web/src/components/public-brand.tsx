/** Public lockup follows the faceted blue A and subtitle in the supplied reference. */
export function PublicBrand() {
  return <span className="public-brand" aria-label="APROVA — Concursos Públicos">
    <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M19 3h9L47 45H35L23 17 12 36H1Z" fill="#0059f0" />
      <path d="m19 3 9 0-5 14-7-7Z" fill="#003395" />
      <path d="m23 17 12 28h12L28 3Z" fill="#0873ff" />
      <path d="m14 29 18 0 4 9H9Z" fill="#06368e" />
      <path d="m32 29 4 9h8l-4-9Z" fill="#62a7ff" />
    </svg>
    <span className="public-brand__type"><strong>APROVA</strong><span>CONCURSOS PÚBLICOS</span></span>
  </span>;
}
