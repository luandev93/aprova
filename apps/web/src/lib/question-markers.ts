/**
 * Marcador de questão no texto da aula: uma linha `[[questao:<chave>]]`.
 * O gerador do curso troca cada questão que estava solta no meio da teoria por
 * um marcador; o site desenha ali um cartão interativo (ver InlineQuestionCard).
 */
export const QUESTION_MARKER = /^\[\[questao:([^\]\s]+)\]\]$/;

export function markerKey(line: string): string | null {
  const m = QUESTION_MARKER.exec(line.trim());
  return m ? m[1] : null;
}

/** Chaves citadas por marcadores num texto de aula (na ordem). */
export function markerKeys(content: string): string[] {
  const keys: string[] = [];
  for (const line of content.split("\n")) {
    const key = markerKey(line);
    if (key) keys.push(key);
  }
  return keys;
}
