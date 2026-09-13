"use client";

import { useEffect, useState } from "react";
import type { User } from "firebase/auth";

import { AppShell } from "@/components/app-shell";
import { LoadingScreen } from "@/components/loading-screen";
import { PartnerCouponCard } from "@/components/partner-coupon-card";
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

const partnerRules = [
  "Cargos exibidos no catálogo estão disponíveis a pronta entrega.",
  "Se o potencial cliente quiser estudar para um cargo que ainda não esteja no catálogo, informe que o APROVA pode preparar o curso sob encomenda, com disponibilização em até 48 horas após a confirmação do pagamento.",
  "Nunca apresente um cargo ainda não disponível como pronta entrega; nesses casos, destaque claramente o prazo de até 48 horas após a confirmação do pagamento.",
  "Use as informações e materiais oficiais do APROVA como referência da oferta.",
  "Não prometa aprovação, classificação, nomeação ou qualquer resultado em concurso.",
  "Não invente benefícios, descontos, bônus ou condições que não tenham sido autorizados pelo APROVA.",
  "Não altere preço, escopo, prazo ou condições da oferta por conta própria.",
  "A indicação só é considerada deferida quando aparecer como DEFERIDO no painel.",
];

function buildWhatsAppText(role: string) {
  return `Olá! O APROVA está com preparatório disponível para ${role}. O curso é voltado para quem está estudando para concurso público, com conteúdo organizado e questões para estudo. Se tiver interesse, fale comigo que eu te passo as informações de acesso.`;
}

function buildStatusText(role: string) {
  const text = `Preparatório APROVA disponível para ${role}. Conteúdo direcionado para concurso público, com material de estudo e questões. Interessados podem falar comigo para receber as informações de acesso.`;
  return text.slice(0, 500);
}

const customOrderWhatsAppText = "O cargo que você procura ainda não está disponível a pronta entrega no APROVA, mas podemos preparar o preparatório sob encomenda. Após a confirmação do pagamento, o prazo para disponibilização é de até 48 horas. Se quiser, fale comigo para solicitar.";
const customOrderStatusText = "Seu cargo ainda não está disponível no APROVA? Também preparamos sob encomenda. Após a confirmação do pagamento, o preparatório é disponibilizado em até 48h. Fale comigo para solicitar.".slice(0, 500);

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
  const [copied, setCopied] = useState<string | null>(null);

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

  async function copyText(key: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    window.setTimeout(() => setCopied((current) => (current === key ? null : current)), 1800);
  }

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
            <PartnerCouponCard />

            <section className="space-y-3">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">Catálogo</h2>
                  <p className="text-xs opacity-60">Cargos disponíveis a pronta entrega. Consulta apenas.</p>
                </div>
                <span className="rounded-full bg-blue-500/10 px-3 py-1 text-sm font-semibold text-blue-700 dark:text-blue-300">{catalog.length}</span>
              </div>

              <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-4">
                <strong className="text-sm text-blue-800 dark:text-blue-200">Cargo não disponível no momento?</strong>
                <p className="mt-1 text-sm leading-6 opacity-80">
                  O potencial cliente também pode solicitar outro cargo. Nesses casos, informe que o preparatório será disponibilizado em <strong>até 48 horas após a confirmação do pagamento</strong>.
                </p>
              </div>

              {catalog.length === 0 ? (
                <div className="rounded-xl border border-dashed border-black/15 p-5 text-sm opacity-60 dark:border-white/20">Nenhum cargo disponível a pronta entrega neste momento. Outros cargos podem ser preparados sob encomenda em até 48 horas após a confirmação do pagamento.</div>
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

            <section className="space-y-3">
              <div>
                <h2 className="text-lg font-semibold">Regras do programa</h2>
                <p className="text-xs opacity-60">Orientações básicas para divulgação e indicação.</p>
              </div>
              <div className="rounded-xl border border-black/10 p-5 dark:border-white/20">
                <ol className="space-y-3 text-sm">
                  {partnerRules.map((rule, index) => (
                    <li key={rule} className="flex gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-xs font-semibold text-blue-700 dark:text-blue-300">{index + 1}</span>
                      <span className="pt-0.5 opacity-80">{rule}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            <section className="space-y-3">
              <div>
                <h2 className="text-lg font-semibold">Material de divulgação</h2>
                <p className="text-xs opacity-60">Material oficial por cargo, pronto para copiar e colar.</p>
              </div>

              <article className="rounded-xl border-2 border-blue-500/25 bg-blue-500/[0.03] p-4">
                <div>
                  <span className="inline-flex rounded-full bg-blue-500/10 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300">Cargo sob encomenda</span>
                  <h3 className="mt-2 font-semibold">Quando o cargo ainda não estiver disponível</h3>
                  <p className="mt-1 text-xs opacity-60">Use estes textos para informar corretamente o prazo de até 48h após a confirmação do pagamento.</p>
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <strong className="text-sm">WhatsApp</strong>
                      <span className="text-[11px] opacity-50">Mensagem pronta</span>
                    </div>
                    <p className="mt-2 whitespace-pre-line rounded-lg bg-black/[0.03] p-3 text-sm leading-6 dark:bg-white/[0.04]">{customOrderWhatsAppText}</p>
                    <button
                      type="button"
                      onClick={() => void copyText("custom-whatsapp", customOrderWhatsAppText)}
                      className="mt-3 w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      {copied === "custom-whatsapp" ? "Copiado" : "Copiar para WhatsApp"}
                    </button>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <strong className="text-sm">Status</strong>
                      <span className="text-[11px] opacity-50">{customOrderStatusText.length}/500 caracteres</span>
                    </div>
                    <p className="mt-2 whitespace-pre-line rounded-lg bg-black/[0.03] p-3 text-sm leading-6 dark:bg-white/[0.04]">{customOrderStatusText}</p>
                    <button
                      type="button"
                      onClick={() => void copyText("custom-status", customOrderStatusText)}
                      className="mt-3 w-full rounded-lg border border-blue-600 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-500/5 dark:text-blue-300"
                    >
                      {copied === "custom-status" ? "Copiado" : "Copiar para Status"}
                    </button>
                  </div>
                </div>
              </article>

              {catalog.length === 0 ? (
                <div className="rounded-xl border border-dashed border-black/15 p-5 text-sm opacity-60 dark:border-white/20">Os materiais específicos por cargo aparecerão quando houver cargo disponível no catálogo.</div>
              ) : (
                <div className="space-y-4">
                  {catalog.map((item) => {
                    const whatsappText = buildWhatsAppText(item.name);
                    const statusText = buildStatusText(item.name);
                    const whatsappKey = `${item.id}-whatsapp`;
                    const statusKey = `${item.id}-status`;

                    return (
                      <article key={item.id} className="rounded-xl border border-black/10 p-4 dark:border-white/20">
                        <h3 className="font-semibold">{item.name}</h3>
                        <div className="mt-4 grid gap-4 lg:grid-cols-2">
                          <div>
                            <div className="flex items-center justify-between gap-3">
                              <strong className="text-sm">WhatsApp</strong>
                              <span className="text-[11px] opacity-50">Mensagem pronta</span>
                            </div>
                            <p className="mt-2 whitespace-pre-line rounded-lg bg-black/[0.03] p-3 text-sm leading-6 dark:bg-white/[0.04]">{whatsappText}</p>
                            <button
                              type="button"
                              onClick={() => void copyText(whatsappKey, whatsappText)}
                              className="mt-3 w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                            >
                              {copied === whatsappKey ? "Copiado" : "Copiar para WhatsApp"}
                            </button>
                          </div>

                          <div>
                            <div className="flex items-center justify-between gap-3">
                              <strong className="text-sm">Status</strong>
                              <span className="text-[11px] opacity-50">{statusText.length}/500 caracteres</span>
                            </div>
                            <p className="mt-2 whitespace-pre-line rounded-lg bg-black/[0.03] p-3 text-sm leading-6 dark:bg-white/[0.04]">{statusText}</p>
                            <button
                              type="button"
                              onClick={() => void copyText(statusKey, statusText)}
                              className="mt-3 w-full rounded-lg border border-blue-600 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-500/5 dark:text-blue-300"
                            >
                              {copied === statusKey ? "Copiado" : "Copiar para Status"}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
