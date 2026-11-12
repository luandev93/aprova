import type { ProfessionKey } from "@/lib/profession-catalog";

type ProfessionSkin = {
  src: string;
  enabled: boolean;
  alt: string;
};

/**
 * Canonical slots for the approved profession mascots.
 *
 * `enabled` must only become true in the same commit that versions the
 * corresponding binary asset. This prevents a missing image from replacing
 * the lightweight vector fallback in production.
 */
export const PROFESSION_SKINS: Record<ProfessionKey, ProfessionSkin> = {
  administrative: {
    src: "/mascot/professions/auxiliar-administrativo.webp",
    enabled: false,
    alt: "Raposa Auxiliar Administrativo",
  },
  doctor: {
    src: "/mascot/professions/medico-plantonista.webp",
    enabled: false,
    alt: "Raposa Médico Plantonista",
  },
  pharmacist: {
    src: "/mascot/professions/farmaceutico.webp",
    enabled: false,
    alt: "Raposa Farmacêutico",
  },
  guard: {
    src: "/mascot/professions/guarda-civil-municipal.webp",
    enabled: false,
    alt: "Raposa Guarda Civil Municipal",
  },
  "early-childhood": {
    src: "/mascot/professions/professor-ensino-infantil.webp",
    enabled: false,
    alt: "Raposa Professor do Ensino Infantil",
  },
  "nursing-tech": {
    src: "/mascot/professions/tecnico-enfermagem.webp",
    enabled: false,
    alt: "Raposa Técnico de Enfermagem",
  },
  teacher: {
    src: "/mascot/professions/professor-anos-iniciais.webp",
    enabled: false,
    alt: "Raposa Professor I dos Anos Iniciais",
  },
  nurse: {
    src: "/mascot/professions/enfermeiro.webp",
    enabled: false,
    alt: "Raposa Enfermeiro",
  },
  endemics: {
    src: "/mascot/professions/agente-endemias.webp",
    enabled: false,
    alt: "Raposa Agente de Combate às Endemias",
  },
  acs: {
    src: "/mascot/professions/acs.webp",
    enabled: false,
    alt: "Raposa ACS",
  },
};
