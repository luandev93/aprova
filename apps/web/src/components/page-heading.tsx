import Link from "next/link";
import type { ReactNode } from "react";

export function PageHeading({ title, description, eyebrow = "Área de estudo", actions }: {
  title: string; description: string; eyebrow?: string; actions?: ReactNode;
}) {
  return <header className="page-heading">
    <div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>
    <div className="page-heading__actions">{actions}<Link href="/ajuda" className="btn-secondary">Como usar</Link></div>
  </header>;
}
