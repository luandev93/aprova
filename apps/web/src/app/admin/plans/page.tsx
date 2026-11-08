"use client";

import { useEffect, useState } from "react";

import { type Plan, createPlan, deletePlan, listPlans, updatePlan } from "@/lib/admin-api";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { toUserMessage } from "@/lib/errors";

function formatBRL(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function PlansPage() {
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [price, setPrice] = useState("");
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);

  function reload() {
    listPlans().then(setPlans).catch((err) => setError(toUserMessage(err)));
  }

  useEffect(reload, []);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await createPlan({
        name,
        slug,
        price_cents: Math.round(Number(price) * 100),
        is_active: true,
      });
      setName("");
      setSlug("");
      setPrice("");
      reload();
    } catch (err) {
      setError(toUserMessage(err));
    }
  }

  async function toggleActive(plan: Plan) {
    setError(null);
    try {
      await updatePlan(plan.id, {
        name: plan.name,
        slug: plan.slug,
        price_cents: plan.price_cents,
        is_active: !plan.is_active,
      });
      reload();
    } catch (err) {
      setError(toUserMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-base font-semibold">Planos</h2>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <form onSubmit={handleCreate} className="flex flex-wrap items-end gap-2">
        <div>
          <label className="block text-xs opacity-70">Nome</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded border border-black/10 px-2 py-1 dark:border-white/20"
          />
        </div>
        <div>
          <label className="block text-xs opacity-70">Slug</label>
          <input
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="rounded border border-black/10 px-2 py-1 dark:border-white/20"
          />
        </div>
        <div>
          <label className="block text-xs opacity-70">Preço (R$)</label>
          <input
            required
            type="number"
            step="0.01"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-24 rounded border border-black/10 px-2 py-1 dark:border-white/20"
          />
        </div>
        <button type="submit" className="rounded bg-foreground px-3 py-1 text-background">
          Criar plano
        </button>
      </form>

      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs opacity-70">
            <th className="py-1">Nome</th>
            <th>Slug</th>
            <th>Preço</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-black/10 dark:divide-white/20">
          {plans?.map((plan) => (
            <tr key={plan.id}>
              <td className="py-2">{plan.name}</td>
              <td>{plan.slug}</td>
              <td>{formatBRL(plan.price_cents)}</td>
              <td>{plan.is_active ? "ativo" : "inativo"}</td>
              <td className="space-x-2">
                <button onClick={() => toggleActive(plan)} className="underline">
                  {plan.is_active ? "desativar" : "ativar"}
                </button>
                <button
                  onClick={() => setConfirmingDeleteId(plan.id)}
                  className="text-red-600 underline"
                >
                  excluir
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {plans?.length === 0 && <p className="text-sm opacity-70">Nenhum plano ainda.</p>}

      <ConfirmDialog
        open={confirmingDeleteId !== null}
        title="Excluir plano"
        description={`Tem certeza que deseja excluir o plano "${plans?.find((p) => p.id === confirmingDeleteId)?.name ?? ""}"? Essa ação não pode ser desfeita.`}
        confirmLabel="Excluir plano"
        onCancel={() => setConfirmingDeleteId(null)}
        onConfirm={async () => {
          const planId = confirmingDeleteId;
          setConfirmingDeleteId(null);
          if (!planId) return;
          await deletePlan(planId);
          reload();
        }}
      />
    </div>
  );
}
