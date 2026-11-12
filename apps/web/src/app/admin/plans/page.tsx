"use client";

import { useRef, useState } from "react";
import {
  type ModuleOffer,
  type Plan,
  createPlan,
  deletePlan,
  listModuleOffers,
  listPlans,
  setModuleOffer,
  updatePlan,
} from "@/lib/admin-api";
import { useResource } from "@/lib/use-resource";
import { ResourceState } from "@/components/resource-state";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { toUserMessage } from "@/lib/errors";

const formatBRL = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function PlansPage() {
  const resource = useResource("admin-plans", listPlans);
  const offersResource = useResource("admin-module-offers", listModuleOffers);
  const plans = resource.data ?? [];
  const offers = offersResource.data ?? [];
  const [editing, setEditing] = useState<Plan | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [invalidField, setInvalidField] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [offerPlans, setOfferPlans] = useState<Record<string, string>>({});
  const [offerActive, setOfferActive] = useState<Record<string, boolean>>({});
  const busyRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [confirming, setConfirming] = useState<Plan | null>(null);

  function clearForm() { setEditing(null); setName(""); setSlug(""); setPrice(""); setInvalidField(""); }
  function edit(plan: Plan) {
    setEditing(plan); setName(plan.name); setSlug(plan.slug); setPrice((plan.price_cents / 100).toFixed(2).replace(".", ","));
    setError(null); setInvalidField(""); setNotice("");
    document.getElementById("plan-name")?.focus();
    formRef.current?.scrollIntoView({ block: "center", behavior: "instant" });
  }
  async function mutate(operation: () => Promise<unknown>, message: string) {
    if (busyRef.current) return;
    busyRef.current = true; setBusy(true); setError(null); setNotice("");
    try {
      await operation();
      setNotice(message);
      resource.retry();
      offersResource.retry();
    }
    catch (err) { setError(toUserMessage(err)); }
    finally { busyRef.current = false; setBusy(false); }
  }
  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (busyRef.current) return;
    const normalized = price.trim().replace(",", ".");
    const cents = Math.round(Number(normalized) * 100);
    const field = !name.trim() ? "name" : !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? "slug" : !/^\d+(?:\.\d{1,2})?$/.test(normalized) || !Number.isSafeInteger(cents) || cents > 2147483647 ? "price" : "";
    if (field) {
      setInvalidField(field);
      setError(field === "name" ? "Informe o nome do plano." : field === "slug" ? "Use letras minúsculas, números e hífens no identificador." : "Informe um preço válido, como 150,00, sem separador de milhares.");
      document.getElementById(`plan-${field}`)?.focus(); return;
    }
    setInvalidField("");
    await mutate(async () => {
      const body = { name: name.trim(), slug, price_cents: cents, is_active: editing?.is_active ?? true };
      if (editing) await updatePlan(editing.id, body); else await createPlan(body);
      clearForm();
      document.getElementById("plan-name")?.focus();
    }, editing ? "Plano atualizado." : "Plano criado.");
  }

  const selectedPlan = (offer: ModuleOffer) => offerPlans[offer.module_id] ?? offer.plan_id ?? "";
  const selectedActive = (offer: ModuleOffer) => offerActive[offer.module_id] ?? offer.offer_active ?? true;

  async function saveOffer(offer: ModuleOffer) {
    const planId = selectedPlan(offer);
    if (!planId) {
      setError(`Selecione um plano para ${offer.module_name}.`);
      return;
    }
    await mutate(
      () => setModuleOffer(offer.module_id, { plan_id: planId, is_active: selectedActive(offer) }),
      `Oferta de ${offer.module_name} atualizada.`,
    );
  }

  return <div className="admin-plans">
    <div className="panel-title"><h2>Planos e preços</h2><span>{plans.length} cadastrados</span></div>
    <p className="stat-help">Cadastre os preços e, abaixo, escolha qual plano é a oferta oficial de cada preparatório. O checkout usa somente essa associação definida no servidor.</p>
    <form ref={formRef} onSubmit={handleSave} noValidate aria-busy={busy} className="panel admin-plan-form">
      <h3>{editing ? `Editar ${editing.name}` : "Novo plano"}</h3>
      <div className="admin-plan-fields">
        <div><label htmlFor="plan-name">Nome</label><input id="plan-name" value={name} onChange={(e) => setName(e.target.value)} required disabled={busy} aria-invalid={invalidField === "name"} aria-describedby={invalidField === "name" ? "plan-error" : undefined} /></div>
        <div><label htmlFor="plan-slug">Identificador</label><input id="plan-slug" value={slug} onChange={(e) => setSlug(e.target.value)} required disabled={busy} aria-invalid={invalidField === "slug"} aria-describedby={invalidField === "slug" ? "plan-error" : "plan-slug-help"} /><small id="plan-slug-help">Ex.: auxiliar-administrativo</small></div>
        <div><label htmlFor="plan-price">Preço (R$)</label><input id="plan-price" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} required disabled={busy} aria-invalid={invalidField === "price"} aria-describedby={invalidField === "price" ? "plan-error" : "plan-price-help"} /><small id="plan-price-help">Ex.: 150,00</small></div>
      </div>
      {error && <p id="plan-error" role="alert" className="form-error">{error}</p>}
      <div className="page-heading__actions"><button type="submit" disabled={busy} className="btn-primary">{busy ? "Salvando…" : editing ? "Salvar alterações" : "Criar plano"}</button>{editing && <button type="button" disabled={busy} onClick={() => { clearForm(); setError(null); document.getElementById("plan-name")?.focus(); }} className="btn-secondary">Cancelar edição</button>}</div>
    </form>
    <p className="save-status" role="status">{notice}</p>
    {resource.loading ? <ResourceState loading title="Carregando planos" /> : resource.error ? <ResourceState title="Não foi possível carregar os planos" description={toUserMessage(resource.error)} onRetry={resource.retry} /> : plans.length === 0 ? <ResourceState title="Nenhum plano cadastrado" description="Use o formulário acima para criar o primeiro." /> : <div className="table-scroll" tabIndex={0} role="region" aria-label="Planos e preços; role horizontalmente em telas pequenas">
      <table className="admin-plan-table"><caption className="sr-only">Planos cadastrados, preços e ações</caption><thead><tr><th scope="col">Plano</th><th scope="col">Preço</th><th scope="col">Status</th><th scope="col">Ações</th></tr></thead><tbody>{plans.map((plan) => <tr key={plan.id}><th scope="row">{plan.name}<small>{plan.slug}</small></th><td>{formatBRL(plan.price_cents)}</td><td><span className="status-badge">{plan.is_active ? "Ativo" : "Inativo"}</span></td><td><div className="admin-plan-actions"><button type="button" disabled={busy || resource.loading} className="btn-secondary" onClick={() => edit(plan)} aria-label={`Editar ${plan.name}`}>Editar</button><button type="button" disabled={busy} className="btn-secondary" onClick={() => mutate(() => updatePlan(plan.id, { name: plan.name, slug: plan.slug, price_cents: plan.price_cents, is_active: !plan.is_active }), plan.is_active ? "Plano desativado." : "Plano ativado.")}>{plan.is_active ? "Desativar" : "Ativar"}</button><button type="button" disabled={busy} className="admin-plan-delete" onClick={() => setConfirming(plan)} aria-label={`Excluir ${plan.name}`}>Excluir</button></div></td></tr>)}</tbody></table>
    </div>}

    <div className="panel-title"><h3>Oferta por preparatório</h3><span>{offers.length} módulos</span></div>
    <p className="stat-help">O aluno informa apenas o preparatório. O servidor usa o plano selecionado aqui para determinar o preço; um plano inativo ou uma oferta desativada bloqueia a compra.</p>
    {offersResource.loading ? <ResourceState loading title="Carregando ofertas" /> : offersResource.error ? <ResourceState title="Não foi possível carregar as ofertas" description={toUserMessage(offersResource.error)} onRetry={offersResource.retry} /> : offers.length === 0 ? <ResourceState title="Nenhum preparatório disponível" description="Os módulos aparecerão aqui quando o schema comercial estiver disponível." /> : <div className="table-scroll" tabIndex={0} role="region" aria-label="Ofertas por preparatório; role horizontalmente em telas pequenas">
      <table className="admin-plan-table"><caption className="sr-only">Plano e preço associados a cada preparatório</caption><thead><tr><th scope="col">Preparatório</th><th scope="col">Plano / preço</th><th scope="col">Oferta</th><th scope="col">Ação</th></tr></thead><tbody>{offers.map((offer) => <tr key={offer.module_id}><th scope="row">{offer.module_name}<small>{offer.module_slug}{!offer.module_active ? " · módulo inativo" : ""}</small></th><td><select value={selectedPlan(offer)} disabled={busy} onChange={(event) => setOfferPlans((current) => ({ ...current, [offer.module_id]: event.target.value }))} aria-label={`Plano da oferta de ${offer.module_name}`}><option value="">Selecione um plano</option>{plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name} — {formatBRL(plan.price_cents)}{plan.is_active ? "" : " (inativo)"}</option>)}</select></td><td><label><input type="checkbox" checked={selectedActive(offer)} disabled={busy} onChange={(event) => setOfferActive((current) => ({ ...current, [offer.module_id]: event.target.checked }))} /> Ativa</label></td><td><button type="button" className="btn-primary" disabled={busy || !selectedPlan(offer)} onClick={() => void saveOffer(offer)}>Salvar oferta</button></td></tr>)}</tbody></table>
    </div>}

    <ConfirmDialog open={confirming !== null} title="Excluir plano" description={`Excluir o plano “${confirming?.name ?? ""}”? Essa ação não pode ser desfeita.`} confirmLabel="Excluir plano" onCancel={() => setConfirming(null)} onConfirm={() => { const plan = confirming; setConfirming(null); if (plan) void mutate(() => deletePlan(plan.id), "Plano excluído."); }} />
  </div>;
}
