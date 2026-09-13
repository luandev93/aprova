"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { signOut, type User } from "firebase/auth";
import { usePathname } from "next/navigation";
import { getFirebaseAuth } from "@/lib/firebase";
import { apiFetch } from "@/lib/api";
import { BookIcon, ChartIcon, ListIcon, UserIcon, SettingsIcon, MenuIcon, LogOutIcon, TargetIcon } from "@/components/icons";
import { PWAInstall } from "@/components/pwa-install";
import { Logo } from "@/components/logo";

const adminEmail = "luandev93@gmail.com";

const nav = [
  { href: "/perfil", label: "Meu Perfil", icon: UserIcon },
  { href: "/", label: "Página Inicial", icon: ChartIcon },
  { href: "/courses", label: "Cursos", icon: BookIcon },
  { href: "/materias", label: "Matérias", icon: ListIcon },
  { href: "/simulados", label: "Simulados", icon: TargetIcon },
];

function TopClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="top-clock" aria-label="Data e hora atual">
      <strong>{now ? now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "--:--:--"}</strong>
      <span>{now ? now.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" }) : "data local"}</span>
    </div>
  );
}

export function AppShell({ user, children }: { user: User; children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isPartner, setIsPartner] = useState(false);
  const isAdmin = (user.email ?? "").toLowerCase() === adminEmail.toLowerCase();

  useEffect(() => {
    let objectUrl: string | null = null;
    apiFetch("/api/student/avatar")
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (!blob) return;
        objectUrl = URL.createObjectURL(blob);
        setAvatarUrl(objectUrl);
      })
      .catch(() => undefined);
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch("/api/partner/me")
      .then((response) => {
        if (active) setIsPartner(response.ok);
      })
      .catch(() => {
        if (active) setIsPartner(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const stored = window.localStorage.getItem("aprova-sidebar-collapsed");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (stored === "true") setCollapsed(true);
  }, []);

  const [renderedPathname, setRenderedPathname] = useState(pathname);
  if (pathname !== renderedPathname) {
    setRenderedPathname(pathname);
    setMobileOpen(false);
  }

  useEffect(() => {
    if (!mobileOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileOpen]);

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

  const visibleNav = isPartner
    ? [...nav, { href: "/parceiro", label: "Parceiro APROVA", icon: UserIcon }]
    : nav;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <button
            type="button"
            className="sidebar-toggle icon-action"
            onClick={toggleSidebar}
            aria-label="Abrir ou recolher menu de navegação"
            aria-controls="app-sidebar"
            title="Menu de navegação"
          >
            <MenuIcon size={18} />
          </button>
          <Link href="/" aria-label="APROVA início">
            <Logo size={30} />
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
        <aside id="app-sidebar" className={`sidebar${collapsed ? " collapsed" : ""}${mobileOpen ? " mobile-open" : ""}`}>
          <div className="sidebar-user">
            <div className="avatar avatar-small">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatarUrl} alt="" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
              ) : (
                (user.email?.[0] ?? "A").toUpperCase()
              )}
            </div>
            <div className="sidebar-user-copy"><strong>{user.displayName || "Aluno"}</strong><span>{user.email}</span></div>
          </div>

          <nav className="side-nav" aria-label="Navegação principal">
            {visibleNav.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return <Link key={href} href={href} onClick={() => setMobileOpen(false)} className={active ? "side-link active" : "side-link"} title={collapsed ? label : undefined}><Icon size={20}/><span>{label}</span></Link>;
            })}
          </nav>
        </aside>

        {mobileOpen && <button type="button" className="sidebar-overlay" aria-label="Fechar menu" onClick={() => setMobileOpen(false)} />}

        <div className="main-column">
          <main className="page-content" key={pathname} style={{ animation: "rise .2s ease both" }}>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
