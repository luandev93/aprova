// Editorial notices stored as course/lesson metadata stay in the database for
// auditability, but must not be rendered in the student study interface.
const EDITORIAL_SENTENCES = [
  /Material de referência adaptado\./g,
  /Revisão editorial pendente registrada como informação\./g,
  /Acesso conforme publicação e liberação administrativa\./g,
];

export function withoutEditorialNotices(text: string) {
  let cleaned = text;
  for (const sentence of EDITORIAL_SENTENCES) cleaned = cleaned.replace(sentence, "");
  return cleaned.replace(/[ \t]{2,}/g, " ").trim();
}
