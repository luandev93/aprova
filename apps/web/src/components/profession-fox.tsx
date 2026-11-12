import { FoxLevelMark } from "@/components/fox-level-mark";
import { detectProfession } from "@/lib/profession-catalog";
import { PROFESSION_SKINS } from "@/lib/profession-skins";

type Props = {
  professionText?: string;
  level: number;
  size?: number;
};

export function ProfessionFox({ professionText = "", level, size = 96 }: Props) {
  const profession = detectProfession(professionText);
  const skin = profession ? PROFESSION_SKINS[profession] : null;

  if (!skin?.enabled) {
    return <FoxLevelMark level={level} size={size} />;
  }

  return (
    <span
      style={{
        width: size,
        height: size,
        display: "grid",
        placeItems: "center",
        overflow: "hidden",
        borderRadius: "50%",
        background: "var(--primary-soft)",
        border: "1px solid var(--line)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- local mascot binaries are toggled by the manifest */}
      <img
        src={skin.src}
        alt={skin.alt}
        width={size}
        height={size}
        style={{ width: "100%", height: "100%", objectFit: "contain" }}
      />
    </span>
  );
}
