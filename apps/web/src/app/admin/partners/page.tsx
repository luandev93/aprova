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

type PartnerForm = {
  name: string;
  phone: string;
  login: string;
  password: string;
  pix_key: string;
};

const emptyForm: PartnerForm = {
  name: "",
  phone: "",
  login: "",
  password: "",
  pix_key: "",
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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadPartners = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await apiFetch("/api/admin/partners");
      if (!response.ok) throw new Error(await responseMessage(response, "Não foi possível carregar os parceiros."));
      setPartners((await response.json()) as Partner[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível carregar os parceiros.");
    } finally {
      setLoading(false);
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

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Programa de Parceiros</p>
        <h2 className="mt-1 text-2xl font-semibold">Parceiros</h2>
        <p className="mt-1 text-sm opacity-70">Cadastre e edite as credenciais e os dados básicos de cada parceiro.</p>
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
            <span>Chave PIX <span className="opacity-50">(opcional)</span></span>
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
                  <p className="text-sm opacity-70">{partner.phone}{partner.pix_key ? ` · PIX: ${partner.pix_key}` : ""}</p>
                </div>
                <button type="button" onClick={() => startEdit(partner)} className="shrink-0 rounded-lg border border-black/10 px-3 py-2 text-sm font-medium dark:border-white/20">Editar</button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
