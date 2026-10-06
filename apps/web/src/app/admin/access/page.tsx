"use client";

import { AppForm } from "@/components/app-form";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BookIcon, CheckIcon, ChevronRightIcon, LockIcon, UserPlusIcon } from "@/components/icons";
import {
  createAccessUser,
  getUserModuleAccess,
  listAccessUsers,
  setUserModuleAccess,
  type AccessModule,
  type AccessUser,
} from "@/lib/admin-api";
import { ApiError, toUserMessage } from "@/lib/errors";

function randomPassword() {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export default function AccessPage() {
  const [users, setUsers] = useState<AccessUser[]>([]);
  const [selected, setSelected] = useState("");
  const [modules, setModules] = useState<AccessModule[]>([]);
  const [checked, setChecked] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [creating, setCreating] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [createError, setCreateError] = useState("");
  const [showNewUser, setShowNewUser] = useState(false);

  // Clear the previous user's modules the instant the selection changes,
  // adjusted during render (React's documented pattern) instead of an
  // effect, so it lands in the same commit as the selection itself.
  const [renderedSelected, setRenderedSelected] = useState(selected);
  if (selected !== renderedSelected) {
    setRenderedSelected(selected);
    setModules([]);
    setChecked([]);
  }

  function reloadUsers() {
    return listAccessUsers().then(setUsers).catch((e) => setMessage(toUserMessage(e)));
  }

  useEffect(() => {
    reloadUsers();
  }, []);

  useEffect(() => {
    if (!selected) return;
    getUserModuleAccess(selected)
      .then((mods) => {
        setModules(mods);
        setChecked(mods.filter((m) => m.enabled).map((m) => m.id));
      })
      .catch((e) => setMessage(toUserMessage(e)));
  }, [selected]);

  async function save() {
    setSaving(true);
    setMessage("");
    try {
      await setUserModuleAccess(selected, checked);
      setMessage("Permissões salvas.");
    } catch (e) {
      setMessage(toUserMessage(e));
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateUser(event: React.FormEvent) {
    event.preventDefault();
    setCreateError("");
    setCreating(true);
    try {
      const user = await createAccessUser({
        email: newEmail.trim(),
        password: newPassword,
        display_name: newName.trim() || undefined,
      });
      await reloadUsers();
      setSelected(user.id);
      setNewEmail("");
      setNewName("");
      setNewPassword("");
      setShowNewUser(false);
    } catch (e) {
      // This form is only reachable by the single hardcoded admin account
      // (backend adminOnly check), not students — showing the backend's
      // actual reason (Firebase permission/quota/password-policy error)
      // beats the generic message toUserMessage gives everyone else, and
      // saves a trip to Cloud Run logs to see why user creation failed.
      setCreateError(e instanceof ApiError ? e.message : toUserMessage(e));
    } finally {
      setCreating(false);
    }
  }

  const selectedUser = users.find((u) => u.id === selected);

  return (
    <div style={{ display: "grid", gap: 14, maxWidth: 640 }}>
      <Link href="/admin" className="text-sm underline">
        ← Admin
      </Link>

      <div>
        <p className="eyebrow" style={{ color: "var(--primary)" }}>
          Controle de acesso
        </p>
        <h1 style={{ fontSize: 22, fontWeight: 800, margin: "4px 0" }}>Liberação de módulos</h1>
        <p style={{ color: "var(--muted)", fontSize: 12.5, margin: 0 }}>
          Escolha o aluno e libere módulos. Cada módulo já carrega seus cursos automaticamente.
        </p>
      </div>

      <section className="panel" style={{ padding: 14 }}>
        <button
          type="button"
          onClick={() => setShowNewUser((v) => !v)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            width: "100%",
            background: "none",
            border: "none",
            padding: 0,
            fontSize: 13,
            fontWeight: 700,
            color: "var(--foreground)",
          }}
        >
          <UserPlusIcon size={16} />
          Novo usuário
          <span style={{ marginLeft: "auto", color: "var(--muted)" }}>{showNewUser ? "−" : "+"}</span>
        </button>

        {showNewUser && (
          <AppForm onSubmit={handleCreateUser} style={{ display: "grid", gap: 8, marginTop: 12 }}>
            <label style={{ display: "grid", gap: 4, fontSize: 11 }}>
              <span>E-mail</span>
              <input
                required
                type="email"
                autoComplete="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                style={{ padding: "8px 10px", border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", color: "var(--foreground)", fontSize: 13 }}
              />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: 11 }}>
              <span>Nome (opcional)</span>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                style={{ padding: "8px 10px", border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", color: "var(--foreground)", fontSize: 13 }}
              />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: 11 }}>
              <span>Senha temporária</span>
              <div style={{ display: "flex", gap: 6 }}>
                <input
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  style={{ flex: 1, padding: "8px 10px", border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", color: "var(--foreground)", fontSize: 13 }}
                />
                <button type="button" className="btn-secondary" style={{ padding: "8px 10px", fontSize: 12 }} onClick={() => setNewPassword(randomPassword())}>
                  Gerar
                </button>
              </div>
              <span style={{ color: "var(--muted)", fontSize: 10.5 }}>
                Copie e envie ao aluno — não fica visível de novo depois de criar.
              </span>
            </label>
            {createError && <div className="notice" style={{ borderColor: "var(--danger)", fontSize: 12 }}>{createError}</div>}
            <button type="submit" className="btn-primary" disabled={creating} style={{ fontSize: 13, padding: "9px 12px" }}>
              {creating ? "Criando..." : "Criar usuário"}
            </button>
          </AppForm>
        )}
      </section>

      <section className="panel" style={{ padding: 14 }}>
        <label style={{ display: "block", fontSize: 11, fontWeight: 700, marginBottom: 6 }}>Aluno</label>
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          style={{ width: "100%", padding: "9px 10px", border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", color: "var(--foreground)", fontSize: 13 }}
        >
          <option value="">Selecione um usuário...</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.email}
              {u.display_name ? ` — ${u.display_name}` : ""}
            </option>
          ))}
        </select>

        {selectedUser && (
          <div style={{ marginTop: 16 }}>
            <div className="panel-title" style={{ marginBottom: 10 }}>
              <h2 style={{ fontSize: 13 }}>Módulos disponíveis</h2>
              <span style={{ fontSize: 11 }}>{checked.length} liberado(s)</span>
            </div>

            {modules.length === 0 && <p style={{ fontSize: 12, color: "var(--muted)" }}>Nenhum módulo cadastrado ainda.</p>}

            <div style={{ display: "grid", gap: 8 }}>
              {modules.map((m) => {
                const isChecked = checked.includes(m.id);
                return (
                  <label
                    key={m.id}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 10,
                      padding: "10px 12px",
                      border: "1px solid var(--line)",
                      borderRadius: 10,
                      cursor: "pointer",
                      background: isChecked ? "var(--primary-soft)" : "var(--surface)",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      style={{ marginTop: 3 }}
                      onChange={(e) =>
                        setChecked((v) => (e.target.checked ? [...v, m.id] : v.filter((id) => id !== m.id)))
                      }
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600 }}>
                        <BookIcon size={14} />
                        {m.name}
                      </div>
                      <div style={{ fontSize: 10.5, color: "var(--muted)", marginTop: 3 }}>
                        {m.courses.length} curso(s) vinculado(s)
                      </div>
                      {m.courses.map((c) => (
                        <div
                          key={c.id}
                          style={{ fontSize: 11, color: "var(--muted)", marginTop: 4, display: "flex", alignItems: "center", gap: 4 }}
                        >
                          <ChevronRightIcon size={11} />
                          {c.title}
                          {!c.is_published && <span> · rascunho</span>}
                        </div>
                      ))}
                    </div>
                    {isChecked ? <CheckIcon size={19} /> : <LockIcon size={18} />}
                  </label>
                );
              })}
            </div>

            <button
              type="button"
              className="btn-primary"
              disabled={saving}
              onClick={save}
              style={{ marginTop: 16, fontSize: 13, padding: "9px 14px" }}
            >
              {saving ? "Salvando..." : "Salvar permissões"}
            </button>
            {message && <div className="notice" style={{ marginTop: 10, fontSize: 12 }}>{message}</div>}
          </div>
        )}
      </section>
    </div>
  );
}

