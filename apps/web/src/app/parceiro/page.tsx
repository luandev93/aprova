"use client";

import { useEffect, useState } from "react";
import type { User } from "firebase/auth";

import { AppShell } from "@/components/app-shell";
import { LoadingScreen } from "@/components/loading-screen";
import { useAuth } from "@/components/auth-provider";
import { apiFetch } from "@/lib/api";

type Referral = {
  id: string;
  referred_name: string;
  referred_phone: string | null;
  status: "PENDENTE" | "DEFERIDO";
  created_at: string;
  deferred_at: string | null;
};

type Dashboard = {
  partner: {
    id: string;
    name: string;
    phone: string;
    login: string;
    pix_key: string | null;
    status: string;
  };
  pending: Referral[];
  deferred: Referral[];
};

type CatalogItem = {
  id: string;
  name: string;
  slug: string;
};

function ReferralList({ items, empty }: { items: Referral[]; empty: string }) {
  if (items.length === 0) {
    return <div className="rounded-xl border border-dashed border-black/15 p-5 text-sm opacity-60 dark:border-white/20">{empty}</div>;
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <article key={item.id} className="rounded-xl border border-black/10 p-4 dark:border-white/20">
          <strong className="block text-sm">{item.referred_name}</strong>
          {item.referred_phone && <span className="mt-1 block text-xs opacity-60">{item.referred_phone}</span>}
          <span className="mt-2 block text-xs opacity-50">
            Indicado em {new Date(item.created_at).toLocaleDateString("pt-BR")}
          </span>
        </article>
      ))}
    </div>
  );
}

export default function PartnerPage() {
  const { user, loading: authLoading } = useAuth();
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;

    let active = true;

    Promise.all([
      apiFetch("/api/partner/referrals"),
      apiFetch("/api/partner/catalog"),
    ])
      .then(async ([referralsResponse, catalogResponse]) => {
        if (!referralsResponse.ok) {
          if (referralsResponse.status === 403) throw new Error("Sua conta não está habilitada como Parceiro APROVA.");
          throw new Error("Não foi possível carregar suas indicações.");
        }
        if (!catalogResponse.ok) {
          throw new Error("Não foi possível carregar o catálogo disponível.");
        }

        const [dashboardData, catalogData] = await Promise.all([
          referralsResponse.json() as Promise<Dashboard>,
          catalogResponse.json() as Promise<CatalogItem[]>,
        ]);

        return { dashboardData, catalogData };
      })
      .then(({ dashboardData, catalogData }) => {
        if (!active) return;
        setDashboard(dashboardData);
        setCatalog(catalogData);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Não foi possível carregar a área de parceiro.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  if (authLoading) return <LoadingScreen />;
  if (!user) return <p className="p-8">Entre para acessar sua área de parceiro.</p>;

  return (
    <AppShell user={user as User}>
      <div className="space-y-7">
        <div>
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Parceiro APROVA</p>
          <h1 className="mt-1 text-2xl font-semibold">Minha área</h1>
          <p className="mt-1 text-sm opacity-60">{dashboard ? dashboard.partner.name : "Consulte os cargos disponíveis e acompanhe suas indicações."}</p>
        </div>

        {loading && <div className="rounded-xl border border-black/10 p-5 text-sm opacity-60 dark:border-white/20">Carregando...</div>}
        {error && <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-700 dark:text-red-300">{error}</div>}

        {dashboard && (
          <>
            <section className="space-y-3">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">Catálogo</h2>
                  <p className="text-xs opacity-60">Cargos disponíveis a pronta entrega. Consulta apenas.</p>
                </div>
                <span className="rounded-full bg-blue-500/10 px-3 py-1 text-sm font-semibold text-blue-700 dark:text-blue-300">{catalog.length}</span>
              </div>

              {catalog.length === 0 ? (
                <div className="rounded-xl border border-dashed border-black/15 p-5 text-sm opacity-60 dark:border-white/20">Nenhum cargo disponível a pronta entrega neste momento.</div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {catalog.map((item) => (
                    <article key={item.id} className="rounded-xl border border-black/10 p-4 dark:border-white/20">
                      <span className="inline-flex rounded-full bg-green-500/10 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-green-700 dark:text-green-300">Disponível agora</span>
                      <h3 className="mt-3 font-semibold">{item.name}</h3>
                      <p className="mt-1 text-xs opacity-55">Pronto para oferta imediata.</p>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <div className="grid gap-6 lg:grid-cols-2">
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">Pendentes</h2>
                    <p className="text-xs opacity-60">Indicações que ainda aguardam deferimento.</p>
                  </div>
                  <span className="rounded-full bg-amber-500/10 px-3 py-1 text-sm font-semibold text-amber-700 dark:text-amber-300">{dashboard.pending.length}</span>
                </div>
                <ReferralList items={dashboard.pending} empty="Nenhuma indicação pendente." />
              </section>

              <section className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">Deferidos</h2>
                    <p className="text-xs opacity-60">Indicações já confirmadas pelo APROVA.</p>
                  </div>
                  <span className="rounded-full bg-green-500/10 px-3 py-1 text-sm font-semibold text-green-700 dark:text-green-300">{dashboard.deferred.length}</span>
                </div>
                <ReferralList items={dashboard.deferred} empty="Nenhuma indicação deferida ainda." />
              </section>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
