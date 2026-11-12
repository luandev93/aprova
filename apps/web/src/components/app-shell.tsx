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
import { isAdminEmail } from "@/lib/admin-email";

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
    // The server can't know the client's clock, so `now` starts null and is
    // set here — a deliberate second render, not the derived-state pattern
    // this lint rule otherwise catches, and the only way to avoid a
    // hydration mismatch on a value the server can't produce.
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
  const isAdmin = isAdminEmail(user.email);
  const [harrisonAccess, setHarrisonAccess] = useState(false);

  useEffect(() => {
    let live = true;
    let pending = false;
    async function refreshAccess() {
      if (pending) return;
      pending = true;
      try {
        const response = await apiFetch("/api/student/modules", { cache: "no-store" });
        const modules = response.ok ? await response.json() as { slug: string; courses: unknown[] }[] : [];
        if (live) setHarrisonAccess(modules.some((module) => module.slug === "harrison-22e" && module.courses.length > 0));
      } catch {
        if (live) setHarrisonAccess(false);
      } finally {
        pending = false;
      }
    }
    void refreshAccess();
    window.addEventListener("focus", refreshAccess);
    const timer = window.setInterval(refreshAccess, 15000);
    return () => {
      live = false;
      window.removeEventListener("focus", refreshAccess);
      window.clearInterval(timer);
    };
  }, [user.uid, pathname]);

  const visibleNav = harrisonAccess
    ? [...nav, { href: "/harrison-22e", label: "Harrison 22E", icon: BookIcon }]
    : nav;

  // The sidebar chip only shows initials by default — fetch the student's
  // uploaded photo (if any) so it actually reflects what they set on
  // /perfil, same as the picture shown there. A 404 (no photo uploaded)
  // is expected and just keeps the initials fallback.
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
    // localStorage doesn't exist during SSR, so the server always renders
    // collapsed=false; reading it here (rather than a lazy useState
    // initializer) is what keeps that first client render matching the
    // server's HTML instead of mismatching on hydration.
    const stored = window.localStorage.getItem("aprova-sidebar-collapsed");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (stored === "true") setCollapsed(true);
  }, []);

  // Close the mobile menu whenever the route changes, adjusted during
  // render (React's documented pattern) instead of an effect, so it lands
  // in the same commit as the navigation.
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
                // eslint-disable-next-line @next/next/no-img-element -- object URL from a fetched blob, not a static/remote asset next/image can optimize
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
              return <Link key={href} href={href} onClick={() => setMobileOpen(false)} aria-current={active ? "page" : undefined} aria-label={label} className={active ? "side-link active" : "side-link"} title={collapsed ? label : undefined}><Icon size={20}/><span>{label}</span></Link>;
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
