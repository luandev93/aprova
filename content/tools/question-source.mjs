const TYPES = new Set(['OFICIAL_IGEDUC', 'OFICIAL_OUTRA_BANCA', 'INEDITA_APROVA_VALIDADA', 'LEGADO_NAO_OFICIAL']);
const FIELDS = new Set(['source_type', 'board', 'exam_title', 'organization', 'role', 'exam_year', 'question_ref', 'source_url', 'definitive_answer', 'notes']);

// Evidence about a topic never determines authorship of an individual question.
export function questionSource(question) {
  const nested = question.source;
  if (nested != null && (typeof nested !== 'object' || Array.isArray(nested))) throw new Error('source deve ser objeto');
  const source = { ...(nested ?? {}) };
  if (question.source_type && source.source_type && question.source_type !== source.source_type) throw new Error('source_type conflitante');
  source.source_type ??= question.source_type;
  if (!TYPES.has(source.source_type)) throw new Error('source_type inválido');
  for (const key of Object.keys(source)) if (!FIELDS.has(key)) throw new Error(`source: campo desconhecido ${key}`);
  if (source.source_type.startsWith('OFICIAL_')) {
    for (const key of ['board', 'exam_title', 'organization', 'question_ref', 'source_url']) {
      if (typeof source[key] !== 'string' || !source[key].trim()) throw new Error(`questão oficial sem ${key}`);
    }
    if (!Number.isInteger(source.exam_year) || source.exam_year < 1900 || source.exam_year > 2100) throw new Error('questão oficial sem exam_year válido');
    const url = new URL(source.source_url);
    if (!['https:', 'http:'].includes(url.protocol)) throw new Error('source_url deve ser HTTP(S)');
    const igeduc = source.board.trim().toUpperCase() === 'IGEDUC';
    if (igeduc !== (source.source_type === 'OFICIAL_IGEDUC')) throw new Error('banca incompatível com source_type');
  }
  return source;
}
