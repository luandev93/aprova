import type { SVGProps } from "react";
import { BookIcon } from "@/components/icons";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };
type ProfessionIconProps = {
  slug?: string;
  name?: string;
  courseTitle?: string;
  size?: number;
};

type Profession =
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

function Base({ children, size = 24, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

const AdministrativeIcon = (props: IconProps) => (
  <Base {...props}>
    <rect x="3.5" y="4" width="12.5" height="16.5" rx="2" />
    <path d="M7.2 4V2.8h5.1V4" />
    <rect x="6" y="7" width="2.4" height="2.4" rx=".4" />
    <path d="m6.5 8.2.6.6 1.1-1.4M10.3 8.2h3.2" />
    <rect x="6" y="11.2" width="2.4" height="2.4" rx=".4" />
    <path d="m6.5 12.4.6.6 1.1-1.4M10.3 12.4h3.2M6 16h2.4M10.3 17.2h2.2" />
    <path d="m13.5 18.8 5.9-5.9 1.8 1.8-5.9 5.9-2.5.7zM18.6 13.7l1.8 1.8" />
  </Base>
);

const DoctorIcon = (props: IconProps) => (
  <Base {...props}>
    <circle cx="6.2" cy="4.4" r="1" />
    <circle cx="11.1" cy="4.4" r="1" />
    <path d="M5.2 5.2v4.2a3.45 3.45 0 0 0 6.9 0V5.2M8.7 12.9v2.2a4.4 4.4 0 0 0 8.8 0v-1" />
    <circle cx="17.5" cy="12.2" r="1.9" />
    <path d="M18.7 4v5M16.2 6.5h5" />
  </Base>
);

const PharmacistIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="M4 9.3h13.2c0 5.4-2.6 8.2-6.6 8.2S4 14.7 4 9.3Z" />
    <path d="M6 20h9.2M7 17.5l-.8 2.5M14.2 17.5l.8 2.5M14.4 8.9l4.7-5.5M17.1 3.1l2.3 1.9" />
    <path d="M10.6 11.2v4M8.6 13.2h4" />
  </Base>
);

const GuardIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="M5 6.3 7.2 3h9.6L19 6.3M6.3 6.3h11.4M8 7.2v2.1a4 4 0 0 0 8 0V7.2" />
    <path d="M8.2 13.2 5 14.5a3 3 0 0 0-1.8 2.8V21h17.6v-3.7a3 3 0 0 0-1.8-2.8l-3.2-1.3M8.2 13.2 12 17l3.8-3.8M8.5 17.5v3.3M15.5 17.5v3.3" />
    <path d="m12 3.8 1.3.7-.3 1.5-1 .6-1-.6-.3-1.5zM9 18.2h6v2.1H9z" />
  </Base>
);

const EarlyChildhoodIcon = (props: IconProps) => (
  <Base {...props}>
    <circle cx="12" cy="6" r="2.5" />
    <path d="M8.7 13.8v-1.4a3.3 3.3 0 0 1 6.6 0v1.4" />
    <circle cx="5.5" cy="12.6" r="1.8" />
    <circle cx="18.5" cy="12.6" r="1.8" />
    <path d="M2.8 20v-2a2.7 2.7 0 0 1 5.4 0v2M15.8 20v-2a2.7 2.7 0 0 1 5.4 0v2" />
    <rect x="8.3" y="15.2" width="3" height="3" rx=".4" />
    <rect x="11.8" y="15.2" width="3" height="3" rx=".4" />
    <path d="m10.2 20 1.8-1.8 1.8 1.8z" />
  </Base>
);

const NursingTechIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="M8 5.3 9.2 3h5.6L16 5.3M8 5.3h8M9 6v2.3a3 3 0 0 0 6 0V6" />
    <path d="M9 12.1 6.2 13a3.4 3.4 0 0 0-2.2 3.2V21h16v-4.8a3.4 3.4 0 0 0-2.2-3.2l-2.8-.9M9 12.1 12 15l3-2.9" />
    <path d="M16 16v3M14.5 17.5h3M6.5 17.5h2l1-1.4 1.2 2.4 1.1-1h1.2" />
    <path d="M10.7 4.1h2.6M12 2.8v2.6" />
  </Base>
);

const TeacherIcon = (props: IconProps) => (
  <Base {...props}>
    <circle cx="9" cy="6" r="2.5" />
    <path d="M4.8 14.2v-1.1a4.2 4.2 0 0 1 8.4 0v1.1M3.5 14.8 9 16.3l5.5-1.5v5.8L9 22l-5.5-1.4zM9 16.3V22" />
    <path d="m15 13.5 5.5-6.8M18.9 6.3l1.9 1.5" />
    <circle cx="15" cy="13.5" r="1" />
  </Base>
);

const NurseIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="M7.5 5 9 2.8h6L16.5 5M9.8 3.8h4.4M12 2.9v1.8" />
    <path d="M8 5.8v2.4a4 4 0 0 0 8 0V5.8M8.4 13.1 5.2 14.4A3.5 3.5 0 0 0 3 17.6V21h18v-3.4a3.5 3.5 0 0 0-2.2-3.2l-3.2-1.3" />
    <path d="M8.4 13.1c0 3 1.2 4.6 3.6 4.6s3.6-1.6 3.6-4.6M8.4 14.2v2.1a2 2 0 0 0 2 2h.4" />
    <circle cx="14.9" cy="18.3" r="1.5" />
  </Base>
);

const EndemicsIcon = (props: IconProps) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M5.6 5.6 18.4 18.4" />
    <ellipse cx="12" cy="11.1" rx="1.2" ry="2" />
    <path d="M12 9.1V6.8M11.3 6.8 10.2 5.4M12.7 6.8l1.1-1.4M10.9 10.3 7.1 8.6c-.8-.4-1.3.6-.6 1.2l3.6 2.5M13.1 10.3l3.8-1.7c.8-.4 1.3.6.6 1.2l-3.6 2.5M10.9 12.4 8 15M13.1 12.4l3 2.6M11.2 13l-.8 3.5M12.8 13l.8 3.5" />
  </Base>
);

const AcsIcon = (props: IconProps) => (
  <Base {...props}>
    <path d="M3 10.5 12 3l9 7.5M5 9.3V21h14V9.3" />
    <path d="M9.2 8.7c0-1.7 2-2.4 2.8-.9.8-1.5 2.8-.8 2.8.9 0 1.8-2.8 3.5-2.8 3.5s-2.8-1.7-2.8-3.5Z" />
    <path d="M12 8.4v2.2M10.9 9.5h2.2" />
    <circle cx="8" cy="15.3" r="1.3" />
    <circle cx="12" cy="14.5" r="1.5" />
    <circle cx="16" cy="15.3" r="1.3" />
    <path d="M5.9 19.3a2.1 2.1 0 0 1 4.2 0M9.6 19.3a2.4 2.4 0 0 1 4.8 0M13.9 19.3a2.1 2.1 0 0 1 4.2 0" />
  </Base>
);

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[-_]+/g, " ")
    .toLowerCase();
}

function detectProfession(key: string): Profession | null {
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

export function ProfessionIcon({ slug = "", name = "", courseTitle = "", size = 24 }: ProfessionIconProps) {
  const profession = detectProfession(normalize(`${slug} ${name} ${courseTitle}`));

  switch (profession) {
    case "administrative": return <AdministrativeIcon size={size} />;
    case "doctor": return <DoctorIcon size={size} />;
    case "pharmacist": return <PharmacistIcon size={size} />;
    case "guard": return <GuardIcon size={size} />;
    case "early-childhood": return <EarlyChildhoodIcon size={size} />;
    case "nursing-tech": return <NursingTechIcon size={size} />;
    case "teacher": return <TeacherIcon size={size} />;
    case "nurse": return <NurseIcon size={size} />;
    case "endemics": return <EndemicsIcon size={size} />;
    case "acs": return <AcsIcon size={size} />;
    default: return <BookIcon size={size} />;
  }
}
