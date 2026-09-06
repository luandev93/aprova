"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, type User } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";
import { useTheme } from "@/components/theme-provider";
import { ChartIcon, BookIcon, TargetIcon, UserIcon, SettingsIcon, SunIcon, MoonIcon, MonitorIcon, LogOutIcon } from "@/components/icons";
import { PWAInstall } from "@/components/pwa-install";

const adminEmail = "luandev93@gmail.com";

const nav = [
  { href: "/", label: "Início", icon: ChartIcon },
  { href: "/courses", label: "Estudar", icon: BookIcon },
  { href: "/metas", label: "Metas", icon: TargetIcon },
  { href: "/perfil", label: "Perfil", icon: UserIcon },
];

export function AppShell({ user, children }: { user: User; children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, cycleTheme } = useTheme();
  const isAdmin = (user.email ?? "").toLowerCase() === adminEmail.toLowerCase();
  const ThemeIcon = theme === "dark" ? MoonIcon : theme === "light" ? SunIcon : MonitorIcon;

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link href="/" className="brand" aria-label="APROVA início">
          <span className="brand-mark" aria-hidden="true">A</span>
          <span>APROVA</span>
        </Link>
        <div className="topbar-actions">
          <PWAInstall />
          <button type="button" onClick={cycleTheme} className="icon-action" title={`Tema: ${theme}`} aria-label="Alternar tema">
            <ThemeIcon size={18}/><span>{theme === "system" ? "Auto" : theme === "dark" ? "Escuro" : "Claro"}</span>
          </button>
          {isAdmin && <Link href="/admin" className="icon-action" title="Admin"><SettingsIcon size={18}/><span>Admin</span></Link>}
          <button type="button" className="icon-action" title="Sair" onClick={() => signOut(getFirebaseAuth())}><LogOutIcon size={18}/><span>Sair</span></button>
        </div>
      </header>

      <div className="shell-body">
        <aside className="sidebar">
          <div className="sidebar-user"><div className="avatar avatar-small">{(user.email?.[0] ?? "A").toUpperCase()}</div><div><strong>{user.displayName || "Aluno"}</strong><span>{user.email}</span></div></div>
          <nav className="side-nav" aria-label="Navegação principal">
            {nav.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return <Link key={href} href={href} className={active ? "side-link active" : "side-link"}><Icon size={20}/><span>{label}</span></Link>;
            })}
          </nav>
          <div className="sidebar-note"><span>Sincronização</span><strong><span className="sync-dot"/> Online</strong><small>Seu progresso acompanha você em qualquer dispositivo.</small></div>
        </aside>

        <div className="main-column">
          <main className="page-content">{children}</main>
          <footer className="footer"><div><strong>APROVA</strong><span>Estudo que transforma.</span></div><div className="footer-meta"><span>Progresso sincronizado</span><span>•</span><span>PWA instalável</span><span>•</span><span>© {new Date().getFullYear()}</span></div></footer>
        </div>
      </div>

      <nav className="bottom-nav" aria-label="Navegação mobile">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return <Link key={href} href={href} className={active ? "bottom-link active" : "bottom-link"}><Icon size={19}/><span>{label}</span></Link>;
        })}
      </nav>
    </div>
  );
}
