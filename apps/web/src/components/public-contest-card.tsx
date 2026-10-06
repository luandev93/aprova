import Link from "next/link";
import { ChevronRightIcon } from "@/components/icons";

/** PMPE and upcoming contests share one photographic banner and interaction. */
export function PublicContestCard({ href, title, description, image, eyebrow, note, actionLabel }: {
  href: string; title: string; description: string; image: "soldado" | "medico" | "hu-brasil";
  eyebrow?: string; note?: string; actionLabel?: string;
}) {
  return <Link href={href} className={`public-home__track public-home__track--${image}`}>
    <div>{eyebrow && <span className="public-home__track-eyebrow">{eyebrow}</span>}<h3>{title}</h3><p>{description}</p>{note && <small className="public-home__track-note">{note}</small>}{actionLabel && <span className="public-home__track-action">{actionLabel}</span>}</div>
    <span className="public-home__track-arrow" aria-hidden="true"><ChevronRightIcon size={22}/></span>
  </Link>;
}
