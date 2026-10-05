export type ProfessionKey =
  | "administrative"
  | "doctor"
  | "pharmacist"
  | "guard"
  | "early-childhood"
  | "nursing-tech"
  | "teacher"
  | "nurse"
  | "endemics"
  | "acs";

export const PROFESSION_LABELS: Record<ProfessionKey, string> = {
  administrative: "Auxiliar Administrativo",
  doctor: "Médico Plantonista",
  pharmacist: "Farmacêutico",
  guard: "Guarda Civil Municipal",
  "early-childhood": "Professor do Ensino Infantil",
  "nursing-tech": "Técnico de Enfermagem",
  teacher: "Professor I dos Anos Iniciais",
  nurse: "Enfermeiro",
  endemics: "Agente de Combate às Endemias",
  acs: "ACS",
};

export function normalizeProfessionText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[-_]+/g, " ")
    .toLowerCase();
}

export function detectProfession(value: string): ProfessionKey | null {
  const key = normalizeProfessionText(value);

  if (key.includes("agente comunitario") || /(^|\s)acs(\s|$)/.test(key)) return "acs";
  if (key.includes("endemi")) return "endemics";
  if (key.includes("tecnico") && key.includes("enferm")) return "nursing-tech";
  if (key.includes("enfermeir")) return "nurse";
  if (key.includes("farmaceut")) return "pharmacist";
  if (key.includes("medico") || key.includes("plantonista")) return "doctor";
  if (key.includes("guarda civil") || /(^|\s)gcm(\s|$)/.test(key)) return "guard";
  if (key.includes("auxiliar") && key.includes("administrativo")) return "administrative";
  if (key.includes("professor") && (key.includes("infantil") || key.includes("creche"))) return "early-childhood";
  if (key.includes("professor") && key.includes("anos iniciais")) return "teacher";

  return null;
}
