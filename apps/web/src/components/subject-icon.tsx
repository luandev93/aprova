import {
  BookIcon,
  CommunityHealthIcon,
  ComputerCodeIcon,
  LanguageIcon,
  LegalScaleIcon,
  NursingIcon,
  PublicHealthIcon,
} from "@/components/icons";

type SubjectIconProps = {
  title: string;
  size?: number;
};

export function SubjectIcon({ title, size = 22 }: SubjectIconProps) {
  const normalized = title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  if (normalized.includes("portugues")) return <LanguageIcon size={size} />;
  if (normalized.includes("informatica")) return <ComputerCodeIcon size={size} />;
  if (normalized.includes("saude publica")) return <PublicHealthIcon size={size} />;
  if (normalized.includes("legislacao")) return <LegalScaleIcon size={size} />;
  if (normalized.includes("enfermagem") || normalized.includes("enfermeiro")) {
    return <NursingIcon size={size} />;
  }
  if (normalized.includes("agente comunitario") || normalized.includes("acs")) {
    return <CommunityHealthIcon size={size} />;
  }
  return <BookIcon size={size} />;
}
