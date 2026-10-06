"use client";

import Link from "next/link";
import { useRef } from "react";
import { MenuIcon } from "@/components/icons";

export function PublicNavigation({ home = false }: { home?: boolean }) {
  const disclosure = useRef<HTMLDetailsElement>(null);
  const links = [
    ...(home ? [{ href: "#pmpe", label: "PMPE" }, { href: "#cargos", label: "Cargos" }, { href: "#plataforma", label: "A plataforma" }] : []),
    { href: "/preparatorios", label: "Preparatórios" },
    { href: "/demonstracao", label: "Demonstração" },
    { href: "/ajuda", label: "Ajuda" },
  ];
  return <nav className="public-navigation" aria-label="Navegação pública">
    <div className="public-navigation__desktop">{links.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}</div>
    <details className="public-navigation__mobile" ref={disclosure}>
      <summary><MenuIcon size={18} /><span>Menu</span></summary>
      <div className="public-navigation__links">{links.map((link) => <Link key={link.href} href={link.href} onClick={() => { if (disclosure.current) disclosure.current.open = false; }}>{link.label}</Link>)}</div>
    </details>
    <Link href="/login" className="public-navigation__login">Entrar</Link>
  </nav>;
}
