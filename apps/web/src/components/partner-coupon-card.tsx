"use client";

import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";

type PartnerCoupon = {
  code: string | null;
  discount_percent: number;
  created_at: string | null;
};

export function PartnerCouponCard() {
  const [coupon, setCoupon] = useState<PartnerCoupon | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    apiFetch("/api/partner/coupon")
      .then(async (response) => {
        if (!response.ok) throw new Error("Não foi possível carregar seu cupom.");
        return response.json() as Promise<PartnerCoupon>;
      })
      .then((data) => {
        if (active) setCoupon(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Não foi possível carregar seu cupom.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function generateCoupon() {
    setGenerating(true);
    setError("");
    try {
      const response = await apiFetch("/api/partner/coupon", { method: "POST" });
      if (!response.ok) throw new Error("Não foi possível gerar seu cupom agora.");
      setCoupon((await response.json()) as PartnerCoupon);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível gerar seu cupom agora.");
    } finally {
      setGenerating(false);
    }
  }

  async function copyCoupon() {
    if (!coupon?.code) return;
    await navigator.clipboard.writeText(coupon.code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <section className="rounded-xl border border-blue-500/25 bg-blue-500/[0.04] p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300">Vantagem do parceiro</p>
          <h2 className="mt-1 text-lg font-semibold">Meu cupom de desconto</h2>
          <p className="mt-1 max-w-2xl text-sm opacity-65">
            Gere seu cupom pessoal. O código é criado automaticamente a partir do seu nome e concede <strong>10% de desconto</strong> ao cliente.
          </p>
        </div>
        <span className="w-fit rounded-full bg-blue-600 px-3 py-1 text-sm font-semibold text-white">10% OFF</span>
      </div>

      {loading ? (
        <div className="mt-4 rounded-lg border border-black/10 p-4 text-sm opacity-60 dark:border-white/20">Carregando cupom...</div>
      ) : coupon?.code ? (
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-black/10 bg-white/60 p-4 dark:border-white/20 dark:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-xs opacity-55">Seu código</span>
            <div className="mt-1 font-mono text-2xl font-bold tracking-wider">{coupon.code}</div>
            <p className="mt-1 text-xs opacity-55">Cupom pessoal e vinculado à sua conta de parceiro.</p>
          </div>
          <button
            type="button"
            onClick={() => void copyCoupon()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            {copied ? "Copiado" : "Copiar cupom"}
          </button>
        </div>
      ) : (
        <div className="mt-4">
          <button
            type="button"
            disabled={generating}
            onClick={() => void generateCoupon()}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {generating ? "Gerando..." : "Gerar meu cupom de 10%"}
          </button>
          <p className="mt-2 text-xs opacity-55">Exemplo: Luan → LUAN10. Se o código já existir, o sistema cria automaticamente uma variação única.</p>
        </div>
      )}

      {error && <p className="mt-3 text-sm text-red-700 dark:text-red-300">{error}</p>}
    </section>
  );
}
