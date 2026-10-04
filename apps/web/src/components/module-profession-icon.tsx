import type { SVGProps } from "react";
import { BookIcon } from "@/components/icons";

type Props = SVGProps<SVGSVGElement> & { moduleName: string; size?: number };

function Base({ children, size = 24, ...props }: Omit<Props, "moduleName"> & { children: React.ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {children}
    </svg>
  );
}

function PharmacyIcon(props: Omit<Props, "moduleName">) {
  return <Base {...props}>
    <path d="M6 7h12M7 7c0 5 2.3 8 5 8s5-3 5-8" />
    <path d="M12 15v6M9 21h6" />
    <path d="M14.5 3.5c-3 0-4 1.5-4 3 0 1.3 1 2.1 2 2.8 1.2.8 2.2 1.5 2.2 2.8 0 1.5-1.3 2.5-3 2.7" />
  </Base>;
}

function AdministrativeIcon(props: Omit<Props, "moduleName">) {
  return <Base {...props}>
    <rect x="4" y="6" width="16" height="14" rx="2" />
    <path d="M9 6V4h6v2M8 11h8M8 15h5" />
  </Base>;
}

function EndemicsIcon(props: Omit<Props, "moduleName">) {
  return <Base {...props}>
    <ellipse cx="12" cy="12" rx="2.5" ry="5" />
    <path d="M10 8 6 5M14 8l4-3M9.5 11 4 9M14.5 11 20 9M9.5 14 5 17M14.5 14l4.5 3M12 7V3M12 17v4" />
    <path d="M9 7c-2.5-1-4.5 0-5.5 2M15 7c2.5-1 4.5 0 5.5 2" />
  </Base>;
}

function GuardIcon(props: Omit<Props, "moduleName">) {
  return <Base {...props}>
    <path d="M12 3 5 6v5c0 4.5 2.8 8 7 10 4.2-2 7-5.5 7-10V6l-7-3Z" />
    <path d="m9.5 12 1.7 1.7 3.5-4" />
  </Base>;
}

function MedicalIcon(props: Omit<Props, "moduleName">) {
  return <Base {...props}>
    <path d="M8 4v6a4 4 0 0 0 8 0V4M6 4h4M14 4h4" />
    <path d="M12 14v2a4 4 0 0 0 8 0v-1" />
    <circle cx="20" cy="13" r="1.8" />
  </Base>;
}

function TeacherIcon(props: Omit<Props, "moduleName">) {
  return <Base {...props}>
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5Z" />
    <path d="M4 5.5v16M9 8h6M12 5v6" />
  </Base>;
}

function TransitIcon(props: Omit<Props, "moduleName">) {
  return <Base {...props}>
    <path d="M9 3h6l3 18H6L9 3Z" />
    <path d="M7.5 14h9M8.5 9h7M5 21h14" />
  </Base>;
}

export function ModuleProfessionIcon({ moduleName, size = 24, ...props }: Props) {
  const normalized = moduleName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  if (normalized.includes("farmaceut")) return <PharmacyIcon size={size} {...props} />;
  if (normalized.includes("auxiliar administrativo") || normalized.includes("administrativo")) return <AdministrativeIcon size={size} {...props} />;
  if (normalized.includes("endemia") || normalized.includes("ace")) return <EndemicsIcon size={size} {...props} />;
  if (normalized.includes("guarda") || normalized.includes("gcm")) return <GuardIcon size={size} {...props} />;
  if (normalized.includes("medic")) return <MedicalIcon size={size} {...props} />;
  if (normalized.includes("professor") || normalized.includes("educacao infantil")) return <TeacherIcon size={size} {...props} />;
  if (normalized.includes("transito")) return <TransitIcon size={size} {...props} />;

  return <BookIcon size={size} {...props} />;
}
