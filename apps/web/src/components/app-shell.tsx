"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
  { href: "/aula-ptbr", label: "Gramática Essencial", icon: BookIcon },
  { href: "/courses", label: "Cursos", icon: BookIcon },
  { href: "/materias", label: "Matérias", icon: ListIcon },
  { href: "/simulados", label: "Simulados", icon: TargetIcon },
  { href: "/ajuda", label: "Como usar", icon: BookIcon },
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
  const sidebarRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const isAdmin = isAdminEmail(user.email);
  const [harrisonAccess, setHarrisonAccess] = useState<{ uid: string; allowed: boolean } | null>(null);

  useEffect(() => {
    let live = true;
    let pending = false;
    let controller: AbortController | null = null;
    async function refreshAccess() {
      if (pending) return;
      pending = true;
      const current = new AbortController();
      controller = current;
      const timeout = window.setTimeout(() => {
        current.abort();
        if (live && controller === current) {
          pending = false;
          setHarrisonAccess({ uid: user.uid, allowed: false });
        }
      }, 10000);
      try {
        const response = await apiFetch("/api/student/modules", { cache: "no-store", signal: current.signal });
        const modules = response.ok ? await response.json() as { slug: string; courses: unknown[] }[] : [];
        if (live && controller === current && !current.signal.aborted) {
          setHarrisonAccess({ uid: user.uid, allowed: modules.some((module) => module.slug === "harrison-22e" && module.courses.length > 0) });
        }
      } catch {
        if (live && controller === current) setHarrisonAccess({ uid: user.uid, allowed: false });
      } finally {
        window.clearTimeout(timeout);
        if (controller === current) pending = false;
      }
    }
    void refreshAccess();
    window.addEventListener("focus", refreshAccess);
    const timer = window.setInterval(refreshAccess, 15000);
    return () => {
      live = false;
      controller?.abort();
      window.removeEventListener("focus", refreshAccess);
      window.clearInterval(timer);
    };
  }, [user.uid, pathname]);

  // Administrators always see the module entry (it opens the admin preview);
  // students only see it once the Harrison's 22E module is available to them.
  // The entry sits right above "Gramática Essencial" instead of at the end.
  const harrisonNavVisible = isAdmin || (harrisonAccess?.uid === user.uid && harrisonAccess.allowed);
  const visibleNav = harrisonNavVisible
    ? (() => {
        const items = [...nav];
        const gramatica = items.findIndex((item) => item.href === "/aula-ptbr");
        items.splice(gramatica === -1 ? items.length : gramatica, 0, {
          href: "/harrison-22e",
          label: "Harrison's 22E",
          icon: BookIcon,
        });
        return items;
      })()
    : nav;

  // The sidebar mirrors the profile photo/avatar. It listens for the local
  // update event emitted by /perfil so a newly selected fox avatar appears
  // immediately without forcing navigation or a page reload.
  useEffect(() => {
    let objectUrl: string | null = null;
    let active = true;

    async function loadAvatar() {
      try {
        const res = await apiFetch("/api/student/avatar");
        if (!active) return;
        if (!res.ok) {
          if (objectUrl) URL.revokeObjectURL(objectUrl);
          objectUrl = null;
          setAvatarUrl(null);
          return;
        }
        const blob = await res.blob();
        if (!active) return;
        const nextUrl = URL.createObjectURL(blob);
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        objectUrl = nextUrl;
        setAvatarUrl(nextUrl);
      } catch {
        // Avatar is optional; keep initials if the request fails.
      }
    }

    const reloadAvatar = () => {
      void loadAvatar();
    };

    void loadAvatar();
    window.addEventListener("aprova-avatar-updated", reloadAvatar);
    return () => {
      active = false;
      window.removeEventListener("aprova-avatar-updated", reloadAvatar);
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

    const sidebar = sidebarRef.current;
    const main = document.querySelector<HTMLElement>(".main-column");
    const topbar = document.querySelector<HTMLElement>(".topbar");
    const previousOverflow = document.body.style.overflow;
    const wasMainInert = main?.inert ?? false;
    const wasTopbarInert = topbar?.inert ?? false;
    if (main) main.inert = true;
    if (topbar) topbar.inert = true;
    document.body.style.overflow = "hidden";
    const focusable = () => Array.from(sidebar?.querySelectorAll<HTMLElement>('a[href],button:not(:disabled)') ?? []);
    focusable()[0]?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") { event.preventDefault(); setMobileOpen(false); }
      if (event.key !== "Tab") return;
      const items = focusable();
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
    function onResize() {
      if (!window.matchMedia("(max-width: 650px)").matches) setMobileOpen(false);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    const menuButton = menuRef.current;
    return () => {
      document.body.style.overflow = previousOverflow;
      if (main) main.inert = wasMainInert;
      if (topbar) topbar.inert = wasTopbarInert;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      menuButton?.focus();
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
            ref={menuRef}
            type="button"
            aria-expanded={mobileOpen || !collapsed}
            className="sidebar-toggle icon-action"
            onClick={toggleSidebar}
            aria-label="Abrir ou recolher menu de navegação"
            aria-controls="app-sidebar"
            title="Menu de navegação"
          >
            <MenuIcon size={18} />
          </button>
          <Link href="/" aria-label="O APROVADO — página inicial">
            <Logo size={30} />
          </Link>
        </div>

        <TopClock />

        <div className="topbar-actions">
          <PWAInstall />
          {isAdmin && <Link href="/admin" className="icon-action" title="Admin" aria-label="Administração"><SettingsIcon size={18}/><span>Admin</span></Link>}
          <button type="button" className="icon-action" title="Sair" aria-label="Sair da conta" onClick={() => signOut(getFirebaseAuth())}><LogOutIcon size={18}/><span>Sair</span></button>
        </div>
      </header>

      <div className="shell-body">
        <aside ref={sidebarRef} role={mobileOpen ? "dialog" : undefined} aria-modal={mobileOpen || undefined} aria-label="Menu de navegação" id="app-sidebar" className={`sidebar${collapsed ? " collapsed" : ""}${mobileOpen ? " mobile-open" : ""}`}>
          {mobileOpen && <button type="button" className="btn-secondary" onClick={() => setMobileOpen(false)}>Fechar menu</button>}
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
            {visibleNav.map(({ href: route, label, icon: Icon }) => {
              const href = route === "/harrison-22e" && isAdmin ? "/admin/harrison-22e" : route;
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return <Link key={href} href={href} onClick={() => setMobileOpen(false)} aria-current={active ? "page" : undefined} aria-label={label} className={active ? "side-link active" : "side-link"} title={collapsed ? label : undefined}><Icon size={20}/><span>{label}</span></Link>;
            })}
          </nav>
        </aside>

        {mobileOpen && <button type="button" className="sidebar-overlay" aria-label="Fechar menu" onClick={() => setMobileOpen(false)} />}

        <div className="main-column">
          <main id="main-content" tabIndex={-1} className="page-content" key={pathname} style={{ animation: "rise .2s ease both" }}>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
