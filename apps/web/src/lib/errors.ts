/** Thrown by the API client helpers (student-api.ts, admin-api.ts) when the server responds with a non-2xx status. */
export class ApiError extends Error {
  status: number;
  constructor(status: number, code: string) {
    super(code);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Throw this (instead of a plain Error) when the message is already written for the user to read as-is — toUserMessage passes it through unchanged. */
export class UserFacingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserFacingError";
  }
}

// Backend error codes (apps/api's writeError(w, status, "...") strings) that
// have a specific, actionable translation. Anything not listed here falls
// back to a generic message keyed off the HTTP status.
const KNOWN_CODES: Record<string, string> = {
  "module access changed; reload permissions": "As permissões desse usuário mudaram em outra sessão. Atualize a página antes de tentar novamente.",
  "no authenticated user": "Sua sessão expirou. Faça login novamente.",
  "mock exam already submitted": "Este simulado já foi enviado e não pode ser respondido de novo.",
  "course has no subjects": "Este curso ainda não tem disciplinas cadastradas.",
  "no questions available for the requested filters": "Não há questões suficientes para os filtros escolhidos. Tente ajustar a dificuldade ou a matéria.",
  "quantity out of range": "Escolha uma quantidade de questões entre 1 e 200.",
  "subject_id is required for mode=subject": "Selecione uma matéria para gerar o simulado por matéria.",
  "option_position must be between 1 and 5": "Selecione uma alternativa antes de confirmar.",
};

function classify(err: unknown): { status?: number; code?: string } {
  if (err instanceof ApiError) return { status: err.status, code: err.message };
  if (err instanceof Error) {
    const match = /^request failed: (\d+)$/.exec(err.message);
    if (match) return { status: Number(match[1]) };
    return { code: err.message };
  }
  return {};
}

/**
 * Converts any caught error into a short, non-technical message safe to show
 * the user. Never surfaces raw stack traces, HTTP plumbing ("Failed to
 * fetch"), or backend-internal strings ("select questions", "commit mock
 * exam") — those are meaningful to a developer reading logs, not to a
 * student staring at a form.
 */
export function toUserMessage(err: unknown): string {
  if (err instanceof UserFacingError) return err.message;
  if (err instanceof TypeError && /fetch/i.test(err.message)) {
    return "Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.";
  }

  const { status, code } = classify(err);
  if (code && KNOWN_CODES[code]) return KNOWN_CODES[code];

  switch (status) {
    case 401:
      return "Sua sessão expirou. Faça login novamente.";
    case 403:
      return "Você não tem permissão para fazer isso.";
    case 404:
      return "Não encontramos o que você procurava.";
    case 409:
      return "Essa ação não pode ser feita agora. Atualize a página e tente de novo.";
    case 429:
      return "Muitas tentativas. Aguarde um instante e tente novamente.";
    default:
      if (status && status >= 500) return "O servidor teve um problema. Tente novamente em instantes.";
  }

  return "Algo deu errado. Tente novamente em instantes.";
}
