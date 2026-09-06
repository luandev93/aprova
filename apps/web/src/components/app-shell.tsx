"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { signOut, type User } from "firebase/auth";
import { usePathname } from "next/navigation";
import { getFirebaseAuth } from "@/lib/firebase";
import { ChartIcon, BookIcon, TargetIcon, UserIcon, SettingsIcon, MenuIcon, LogOutIcon } from "@/components/icons";
import { PWAInstall } from "@/components/pwa-install";

const adminEmail = "luandev93@gmail.com";

const nav = [
  { href: "/", label: "Início", icon: ChartIcon },
  { href: "/courses", label: "Estudar", icon: BookIcon },
  { href: "/metas", label: "Metas", icon: TargetIcon },
  { href: "/perfil", label: "Perfil", icon: UserIcon },
];

function TopClock() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="top-clock" aria-label="Data e hora atual">
      <strong>{now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</strong>
      <span>{now.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" })}</span>
    </div>
  );
}

export function AppShell({ user, children }: { user: User; children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAdmin = (user.email ?? "").toLowerCase() === adminEmail.toLowerCase();

  useEffect(() => {
    const stored = window.localStorage.getItem("aprova-sidebar-collapsed");
    if (stored === "true") setCollapsed(true);
  }, []);

  function toggleSidebar() {
    if (window.matchMedia("(max-width: 650px)").matches) {
      setMobileOpen((value) => !value);
      return;
    }
    setCollapsed((value) => {
      const next = !value;
      window.localStorage.setItem("aprova-sidebar-collapsed", String(next));
      return next;
    });
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <button type="button" className="sidebar-toggle icon-action" onClick={toggleSidebar} aria-label="Abrir ou recolher menu de navegação" title="Menu de navegação">
            <MenuIcon size={18} />
          </button>
          <Link href="/" className="brand" aria-label="APROVA início">
            <span className="brand-mark" aria-hidden="true">A</span>
            <span>APROVA</span>
          </Link>
        </div>

        <TopClock />

        <div className="topbar-actions">
          <PWAInstall />
          {isAdmin && <Link href="/admin" className="icon-action" title="Admin"><SettingsIcon size={18}/><span>Admin</span></Link>}
          <button type="button" className="icon-action" title="Sair" onClick={() => signOut(getFirebaseAuth())}><LogOutIcon size={18}/><span>Sair</span></button>
        </div>
      </header>

      <div className="shell-body">
        <aside className={`sidebar${collapsed ? " collapsed" : ""}${mobileOpen ? " mobile-open" : ""}`}>
          <div className="sidebar-user">
            <div className="avatar avatar-small">{(user.email?.[0] ?? "A").toUpperCase()}</div>
            <div className="sidebar-user-copy"><strong>{user.displayName || "Aluno"}</strong><span>{user.email}</span></div>
          </div>

          <nav className="side-nav" aria-label="Navegação principal">
            {nav.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return <Link key={href} href={href} onClick={() => setMobileOpen(false)} className={active ? "side-link active" : "side-link"} title={collapsed ? label : undefined}><Icon size={20}/><span>{label}</span></Link>;
            })}
          </nav>

          <div className="sidebar-note"><span>Sincronização</span><strong><span className="sync-dot"/> Online</strong><small>Seu progresso acompanha você em qualquer dispositivo.</small></div>
        </aside>

        {mobileOpen && <button type="button" className="sidebar-overlay" aria-label="Fechar menu" onClick={() => setMobileOpen(false)} />}

        <div className="main-column">
          <main className="page-content">{children}</main>
          <footer className="footer"><div><strong>APROVA</strong><span>Estudo que transforma.</span></div><div className="footer-meta"><span>Progresso sincronizado</span><span>•</span><span>PWA instalável</span><span>•</span><span>© {new Date().getFullYear()}</span></div></footer>
        </div>
      </div>
    </div>
  );
}
