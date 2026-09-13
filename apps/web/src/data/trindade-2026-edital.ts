import { magisterioRoles } from "./trindade-2026-magisterio";
import { medioRoles } from "./trindade-2026-medio";
import { superiorRoles } from "./trindade-2026-superior";
import type { ContestRole, ContestRoleBase } from "./trindade-2026-types";

export type { ContestRole } from "./trindade-2026-types";

export const TRINDADE_2026_OFFICIAL_PAGE = "https://igeduc.selecao.net.br/informacoes/188/";

export const trindade2026Facts = {
  notice: "Edital nº 001/2026 — Município de Trindade (PE)",
  organizer: "Instituto IGEDUC",
  vacancies: 353,
  roles: 43,
  registration: "10/09/2026 a 19/10/2026",
  objectiveExamDates: "05/12/2026 e 06/12/2026",
  questions: "50 questões, 5 alternativas",
  minimumScore: "50 pontos e nota diferente de zero em todas as disciplinas",
  validity: "2 anos após a homologação, prorrogável uma vez por igual período",
} as const;

function decorateRole(role: ContestRoleBase): ContestRole {
  const isMagisterio = role.group === "Magistério";
  const isSuperior = role.group.startsWith("Superior");
  const isGuard = role.name === "GUARDA CIVIL MUNICIPAL";
  const isTransit = role.name === "AGENTE DE TRÂNSITO";
  const isACS = role.name === "AGENTE COMUNITÁRIO DE SAÚDE";
  const isACE = role.name === "AGENTE DE COMBATE ÀS ENDEMIAS";
  const isNursing = role.name.startsWith("ENFERMEIRO") || role.name === "TÉCNICO DE ENFERMAGEM";

  const specialStages = ["Prova objetiva"];
  if (isSuperior || isMagisterio) specialStages.push("Avaliação de títulos e experiência");
  if (isACS) specialStages.push("Comprovação de residência", "Curso de formação inicial de 40h (EAD)");
  if (isACE) specialStages.push("Curso de formação inicial de 40h (EAD)");
  if (isGuard || isTransit) specialStages.push("Teste de aptidão física", "Avaliação psicológica", "Análise de exames de saúde", "Investigação social", "Curso de formação de 200h");

  const notes: string[] = [];
  if (isACS) notes.push("O candidato deve residir na área da comunidade em que irá atuar desde a data de publicação do edital.");
  if (isNursing) notes.push("O quadro de remuneração prevê assistência financeira complementar da União para garantia do piso nacional, conforme o edital.");
  if (isGuard) notes.push("Exige CNH, no mínimo, nas categorias A e B.");
  if (isTransit) notes.push("Exige CNH categoria AB.");

  return {
    ...role,
    fee: role.group === "Médio e Técnico" || role.group === "Agente Comunitário de Saúde" ? (isGuard || isTransit ? "R$ 150,00" : "R$ 125,00") : "R$ 150,00",
    exam: isGuard ? "Sábado, tarde — início às 14h" : isTransit || isSuperior ? "Domingo, tarde — início às 14h" : "Domingo, manhã — início às 8h",
    specialStages,
    notes,
  };
}

export const trindade2026Roles: ContestRole[] = [...magisterioRoles, ...superiorRoles, ...medioRoles]
  .map(decorateRole)
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
