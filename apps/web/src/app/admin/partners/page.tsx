"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";

type Partner = {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  login: string;
  pix_key: string | null;
  status: "ATIVO" | "SUSPENSO" | "ENCERRADO";
  created_at: string;
  updated_at: string;
};

type Referral = {
  id: string;
  referred_name: string;
  referred_phone: string | null;
  status: "PENDENTE" | "DEFERIDO";
  created_at: string;
  deferred_at: string | null;
};

type PartnerForm = {
  name: string;
  phone: string;
  login: string;
  password: string;
  pix_key: string;
};

type ReferralForm = {
  referred_name: string;
  referred_phone: string;
};

const emptyForm: PartnerForm = {
  name: "",
  phone: "",
  login: "",
  password: "",
  pix_key: "",
};

const emptyReferralForm: ReferralForm = {
  referred_name: "",
  referred_phone: "",
};

async function responseMessage(response: Response, fallback: string) {
  try {
    const body = (await response.json()) as { error?: string };
    return body.error || fallback;
  } catch {
    return fallback;
  }
}

export default function AdminPartnersPage() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [form, setForm] = useState<PartnerForm>(emptyForm);
  const [editingID, setEditingID] = useState<string | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [referralForm, setReferralForm] = useState<ReferralForm>(emptyReferralForm);
  const [loading, setLoading] = useState(true);
  const [loadingReferrals, setLoadingReferrals] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingReferral, setSavingReferral] = useState(false);
  const [deferringID, setDeferringID] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [referralError, setReferralError] = useState("");
  const [referralSuccess, setReferralSuccess] = useState("");

  const loadPartners = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await apiFetch("/api/admin/partners");
      if (!response.ok) throw new Error(await responseMessage(response, "Não foi possível carregar os parceiros."));
      const data = (await response.json()) as Partner[];
      setPartners(data);
      setSelectedPartner((current) => {
        if (!current) return null;
        return data.find((partner) => partner.id === current.id) ?? null;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível carregar os parceiros.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadReferrals = useCallback(async (partnerID: string) => {
    setLoadingReferrals(true);
    setReferralError("");
    try {
      const response = await apiFetch(`/api/admin/partners/${partnerID}/referrals`);
      if (!response.ok) throw new Error(await responseMessage(response, "Não foi possível carregar as indicações."));
      setReferrals((await response.json()) as Referral[]);
    } catch (err) {
      setReferralError(err instanceof Error ? err.message : "Não foi possível carregar as indicações.");
    } finally {
      setLoadingReferrals(false);
    }
  }, []);

  useEffect(() => {
    void loadPartners();
  }, [loadPartners]);

  function updateField(field: keyof PartnerForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function startEdit(partner: Partner) {
    setEditingID(partner.id);
    setForm({
      name: partner.name,
      phone: partner.phone,
      login: partner.login,
      password: "",
      pix_key: partner.pix_key ?? "",
    });
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingID(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
  }

  async function openReferrals(partner: Partner) {
    setSelectedPartner(partner);
    setReferralForm(emptyReferralForm);
    setReferralSuccess("");
    await loadReferrals(partner.id);
  }

  function closeReferrals() {
    setSelectedPartner(null);
    setReferrals([]);
    setReferralForm(emptyReferralForm);
    setReferralError("");
    setReferralSuccess("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await apiFetch(editingID ? `/api/admin/partners/${editingID}` : "/api/admin/partners", {
        method: editingID ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!response.ok) {
        throw new Error(await responseMessage(response, editingID ? "Não foi possível atualizar o parceiro." : "Não foi possível cadastrar o parceiro."));
      }

      setSuccess(editingID ? "Parceiro atualizado." : "Parceiro cadastrado.");
      setEditingID(null);
      setForm(emptyForm);
      await loadPartners();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar o parceiro.");
    } finally {
      setSaving(false);
    }
  }

  async function createReferral(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedPartner || savingReferral) return;

    setSavingReferral(true);
    setReferralError("");
    setReferralSuccess("");
    try {
      const response = await apiFetch(`/api/admin/partners/${selectedPartner.id}/referrals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(referralForm),
      });
      if (!response.ok) throw new Error(await responseMessage(response, "Não foi possível registrar a indicação."));
      setReferralForm(emptyReferralForm);
      setReferralSuccess("Indicação registrada como PENDENTE.");
      await loadReferrals(selectedPartner.id);
    } catch (err) {
      setReferralError(err instanceof Error ? err.message : "Não foi possível registrar a indicação.");
    } finally {
      setSavingReferral(false);
    }
  }

  async function deferReferral(referral: Referral) {
    if (!selectedPartner || deferringID) return;
    setDeferringID(referral.id);
    setReferralError("");
    setReferralSuccess("");
    try {
      const response = await apiFetch(`/api/admin/partners/${selectedPartner.id}/referrals/${referral.id}/defer`, {
        method: "POST",
      });
      if (!response.ok) throw new Error(await responseMessage(response, "Não foi possível deferir a indicação."));
      setReferralSuccess(`${referral.referred_name} foi marcado como DEFERIDO.`);
      await loadReferrals(selectedPartner.id);
    } catch (err) {
      setReferralError(err instanceof Error ? err.message : "Não foi possível deferir a indicação.");
    } finally {
      setDeferringID(null);
    }
  }

  const pendingReferrals = referrals.filter((item) => item.status === "PENDENTE");
  const deferredReferrals = referrals.filter((item) => item.status === "DEFERIDO");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Programa de Parceiros</p>
        <h2 className="mt-1 text-2xl font-semibold">Parceiros</h2>
        <p className="mt-1 text-sm opacity-70">Cadastre parceiros, registre indicações e confirme os deferimentos.</p>
      </div>

      <form onSubmit={submit} className="max-w-3xl space-y-4 rounded-xl border border-black/10 p-5 dark:border-white/20">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold">{editingID ? "Editar parceiro" : "Cadastrar parceiro"}</h3>
            <p className="text-xs opacity-60">A senha é enviada ao Firebase e não é armazenada no banco do APROVA.</p>
          </div>
          {editingID && (
            <button type="button" onClick={cancelEdit} className="rounded-lg border border-black/10 px-3 py-2 text-sm dark:border-white/20">
              Cancelar edição
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span>Nome</span>
            <input className="w-full rounded-lg border border-black/15 bg-transparent px-3 py-2 dark:border-white/20" value={form.name} onChange={(e) => updateField("name", e.target.value)} required />
          </label>
          <label className="space-y-1 text-sm">
            <span>Número de celular</span>
            <input type="tel" className="w-full rounded-lg border border-black/15 bg-transparent px-3 py-2 dark:border-white/20" value={form.phone} onChange={(e) => updateField("phone", e.target.value)} required />
          </label>
          <label className="space-y-1 text-sm">
            <span>Login (e-mail)</span>
            <input type="email" autoComplete="username" className="w-full rounded-lg border border-black/15 bg-transparent px-3 py-2 dark:border-white/20" value={form.login} onChange={(e) => updateField("login", e.target.value)} required />
          </label>
          <label className="space-y-1 text-sm">
            <span>{editingID ? "Nova senha (opcional)" : "Senha"}</span>
            <input type="password" autoComplete="new-password" minLength={6} className="w-full rounded-lg border border-black/15 bg-transparent px-3 py-2 dark:border-white/20" value={form.password} onChange={(e) => updateField("password", e.target.value)} required={!editingID} placeholder={editingID ? "Deixe em branco para manter" : "Mínimo de 6 caracteres"} />
          </label>
          <label className="space-y-1 text-sm sm:col-span-2">
            <span>Chave PIX do parceiro <span className="opacity-50">(opcional, para futuros repasses)</span></span>
            <input className="w-full rounded-lg border border-black/15 bg-transparent px-3 py-2 dark:border-white/20" value={form.pix_key} onChange={(e) => updateField("pix_key", e.target.value)} />
          </label>
        </div>

        {error && <div className="rounded-lg border border-red-500/30 bg-red-500/5 px-3 py-2 text-sm text-red-700 dark:text-red-300">{error}</div>}
        {success && <div className="rounded-lg border border-green-500/30 bg-green-500/5 px-3 py-2 text-sm">{success}</div>}

        <button disabled={saving} className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
          {saving ? "Salvando..." : editingID ? "Salvar alterações" : "Cadastrar parceiro"}
        </button>
      </form>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold">Parceiros cadastrados</h3>
            <p className="text-sm opacity-60">{partners.length} registro(s)</p>
          </div>
          <button type="button" onClick={() => void loadPartners()} className="rounded-lg border border-black/10 px-3 py-2 text-sm dark:border-white/20">Atualizar</button>
        </div>

        {loading ? (
          <div className="rounded-xl border border-black/10 p-5 text-sm opacity-60 dark:border-white/20">Carregando...</div>
        ) : partners.length === 0 ? (
          <div className="rounded-xl border border-dashed border-black/15 p-6 text-sm opacity-60 dark:border-white/20">Nenhum parceiro cadastrado.</div>
        ) : (
          <div className="grid gap-3">
            {partners.map((partner) => (
              <article key={partner.id} className="flex flex-col gap-3 rounded-xl border border-black/10 p-4 dark:border-white/20 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong>{partner.name}</strong>
                    <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-xs font-medium text-blue-700 dark:text-blue-300">{partner.status}</span>
                  </div>
                  <p className="mt-1 truncate text-sm opacity-70">{partner.login}</p>
                  <p className="text-sm opacity-70">{partner.phone}{partner.pix_key ? ` · PIX parceiro: ${partner.pix_key}` : ""}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <button type="button" onClick={() => void openReferrals(partner)} className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white">Indicações</button>
                  <button type="button" onClick={() => startEdit(partner)} className="rounded-lg border border-black/10 px-3 py-2 text-sm font-medium dark:border-white/20">Editar</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selectedPartner && (
        <section className="space-y-4 rounded-xl border border-blue-500/25 bg-blue-500/[0.03] p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300">Indicações do parceiro</p>
              <h3 className="mt-1 text-lg font-semibold">{selectedPartner.name}</h3>
              <p className="mt-1 text-xs opacity-60">Registre a indicação como PENDENTE e confirme o deferimento quando a condição comercial tiver sido validada.</p>
            </div>
            <button type="button" onClick={closeReferrals} className="rounded-lg border border-black/10 px-3 py-2 text-sm dark:border-white/20">Fechar</button>
          </div>

          <form onSubmit={createReferral} className="grid gap-3 rounded-xl border border-black/10 bg-white/40 p-4 dark:border-white/15 dark:bg-black/10 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <label className="space-y-1 text-sm">
              <span>Nome do indicado</span>
              <input required value={referralForm.referred_name} onChange={(e) => setReferralForm((current) => ({ ...current, referred_name: e.target.value }))} className="w-full rounded-lg border border-black/15 bg-transparent px-3 py-2 dark:border-white/20" />
            </label>
            <label className="space-y-1 text-sm">
              <span>Celular <span className="opacity-50">(opcional)</span></span>
              <input type="tel" value={referralForm.referred_phone} onChange={(e) => setReferralForm((current) => ({ ...current, referred_phone: e.target.value }))} className="w-full rounded-lg border border-black/15 bg-transparent px-3 py-2 dark:border-white/20" />
            </label>
            <button disabled={savingReferral} className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
              {savingReferral ? "Registrando..." : "Registrar indicação"}
            </button>
          </form>

          {referralError && <div className="rounded-lg border border-red-500/30 bg-red-500/5 px-3 py-2 text-sm text-red-700 dark:text-red-300">{referralError}</div>}
          {referralSuccess && <div className="rounded-lg border border-green-500/30 bg-green-500/5 px-3 py-2 text-sm">{referralSuccess}</div>}

          {loadingReferrals ? (
            <div className="rounded-xl border border-black/10 p-4 text-sm opacity-60 dark:border-white/20">Carregando indicações...</div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between"><h4 className="font-semibold">Pendentes</h4><span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">{pendingReferrals.length}</span></div>
                {pendingReferrals.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-black/15 p-4 text-sm opacity-55 dark:border-white/20">Nenhuma indicação pendente.</div>
                ) : pendingReferrals.map((referral) => (
                  <article key={referral.id} className="rounded-lg border border-black/10 p-4 dark:border-white/20">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <strong className="text-sm">{referral.referred_name}</strong>
                        {referral.referred_phone && <p className="mt-1 text-xs opacity-60">{referral.referred_phone}</p>}
                        <p className="mt-1 text-xs opacity-45">Registrado em {new Date(referral.created_at).toLocaleDateString("pt-BR")}</p>
                      </div>
                      <button type="button" disabled={deferringID === referral.id} onClick={() => void deferReferral(referral)} className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">
                        {deferringID === referral.id ? "Deferindo..." : "Deferir"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between"><h4 className="font-semibold">Deferidos</h4><span className="rounded-full bg-green-500/10 px-2.5 py-1 text-xs font-semibold text-green-700 dark:text-green-300">{deferredReferrals.length}</span></div>
                {deferredReferrals.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-black/15 p-4 text-sm opacity-55 dark:border-white/20">Nenhuma indicação deferida.</div>
                ) : deferredReferrals.map((referral) => (
                  <article key={referral.id} className="rounded-lg border border-black/10 p-4 dark:border-white/20">
                    <strong className="text-sm">{referral.referred_name}</strong>
                    {referral.referred_phone && <p className="mt-1 text-xs opacity-60">{referral.referred_phone}</p>}
                    <p className="mt-1 text-xs opacity-45">Deferido em {referral.deferred_at ? new Date(referral.deferred_at).toLocaleDateString("pt-BR") : "—"}</p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
