"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import {
  BookIcon,
  CheckIcon,
  ChevronRightIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  UserPlusIcon,
} from "@/components/icons";
import {
  createAccessUser,
  deleteAccessUser,
  getUserModuleAccess,
  listAccessUsers,
  setAccessUserStatus,
  setUserModuleAccess,
  updateAccessUser,
  type AccessModule,
  type AccessUser,
} from "@/lib/admin-api";
import { ApiError, toUserMessage } from "@/lib/errors";
import { isAdminEmail } from "@/lib/admin-email";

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
  const [confirmModules, setConfirmModules] = useState(false);
  const [modulesLoadedFor, setModulesLoadedFor] = useState("");
  const [message, setMessage] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(true);

  const [creating, setCreating] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [createError, setCreateError] = useState("");
  const [showNewUser, setShowNewUser] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editEmail, setEditEmail] = useState("");
  const [editName, setEditName] = useState("");
  const [editError, setEditError] = useState("");
  const [updating, setUpdating] = useState(false);

  const [statusTarget, setStatusTarget] = useState<AccessUser | null>(null);
  const [statusBusy, setStatusBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AccessUser | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const [renderedSelected, setRenderedSelected] = useState(selected);
  if (selected !== renderedSelected) {
    setRenderedSelected(selected);
    setModules([]);
    setModulesLoadedFor("");
    setConfirmModules(false);
    setChecked([]);
    setEditing(false);
    setEditError("");
  }

  async function reloadUsers() {
    try {
      const result = await listAccessUsers();
      setUsers(result);
      setMessage("");
      return result;
    } catch (error) {
      setMessage(toUserMessage(error));
      return [];
    } finally {
      setLoadingUsers(false);
    }
  }

  useEffect(() => {
    let active = true;
    listAccessUsers()
      .then((result) => {
        if (!active) return;
        setUsers(result);
        setMessage("");
      })
      .catch((error) => {
        if (active) setMessage(toUserMessage(error));
      })
      .finally(() => {
        if (active) setLoadingUsers(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    let active = true;
    getUserModuleAccess(selected)
      .then((result) => {
        if (!active) return;
        setModules(result);
        setModulesLoadedFor(selected);
        setChecked(result.filter((module) => module.enabled).map((module) => module.id));
      })
      .catch((error) => {
        if (active) setMessage(toUserMessage(error));
      });
    return () => {
      active = false;
    };
  }, [selected]);

  async function saveModules() {
    if (saving || modulesLoadedFor !== selected) return;
    setSaving(true);
    setMessage("");
    try {
      await setUserModuleAccess(selected, checked, modules.filter((module) => module.enabled).map((module) => module.id));
      setModules((current) => current.map((module) => ({ ...module, enabled: checked.includes(module.id) })));
      setConfirmModules(false);
      setMessage("Permissões salvas. O progresso e o histórico foram preservados.");
    } catch (error) {
      setConfirmModules(false);
      setMessage(toUserMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateUser(event: React.FormEvent) {
    event.preventDefault();
    setCreateError("");
    if (!newEmail.trim()) {
      setCreateError("Informe o e-mail do aluno.");
      return;
    }
    if (newPassword.length < 6) {
      setCreateError("A senha temporária deve ter pelo menos 6 caracteres.");
      return;
    }

    setCreating(true);
    try {
      const user = await createAccessUser({
        email: newEmail.trim(),
        password: newPassword,
        display_name: newName.trim() || undefined,
      });
      const refreshed = await reloadUsers();
      setSelected(refreshed.some((item) => item.id === user.id) ? user.id : "");
      setNewEmail("");
      setNewName("");
      setNewPassword("");
      setShowPassword(false);
      setShowNewUser(false);
      setMessage("Usuário criado com sucesso.");
    } catch (error) {
      setCreateError(error instanceof ApiError ? error.message : toUserMessage(error));
    } finally {
      setCreating(false);
    }
  }

  const selectedUser = users.find((user) => user.id === selected);
  const protectedAccount = isAdminEmail(selectedUser?.email);

  function beginEdit() {
    if (!selectedUser || protectedAccount) return;
    setEditEmail(selectedUser.email);
    setEditName(selectedUser.display_name);
    setEditError("");
    setEditing(true);
  }

  async function handleEdit(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedUser || protectedAccount) return;
    setEditError("");
    if (!editEmail.trim()) {
      setEditError("Informe o e-mail do aluno.");
      return;
    }

    setUpdating(true);
    try {
      const updated = await updateAccessUser(selectedUser.id, {
        email: editEmail.trim(),
        display_name: editName.trim(),
      });
      setUsers((current) => current.map((user) => (user.id === updated.id ? updated : user)));
      setEditing(false);
      setMessage("Cadastro atualizado.");
    } catch (error) {
      setEditError(error instanceof ApiError ? error.message : toUserMessage(error));
    } finally {
      setUpdating(false);
    }
  }

  async function confirmStatusChange() {
    if (!statusTarget) return;
    setStatusBusy(true);
    setMessage("");
    try {
      const updated = await setAccessUserStatus(statusTarget.id, !statusTarget.is_active);
      setUsers((current) => current.map((user) => (user.id === updated.id ? updated : user)));
      setStatusTarget(null);
      setMessage(updated.is_active ? "Acesso reativado." : "Acesso desativado. O histórico foi preservado.");
    } catch (error) {
      setMessage(toUserMessage(error));
    } finally {
      setStatusBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    setMessage("");
    try {
      await deleteAccessUser(deleteTarget.id);
      setUsers((current) => current.filter((user) => user.id !== deleteTarget.id));
      if (selected === deleteTarget.id) {
        setSelected("");
        setModules([]);
        setModulesLoadedFor("");
        setConfirmModules(false);
        setChecked([]);
      }
      setDeleteTarget(null);
      setMessage("Cadastro e histórico excluídos definitivamente.");
    } catch (error) {
      setMessage(toUserMessage(error));
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div className="access-page">
      <Link href="/admin" className="admin-back-link">← Admin</Link>

      <header className="access-header">
        <div>
          <p className="eyebrow" style={{ color: "var(--primary)" }}>Controle de acesso</p>
          <h1>Liberação de módulos</h1>
          <p>Cadastre, edite e controle o acesso dos alunos sem perder o histórico.</p>
        </div>
        <span className="access-user-count">{users.length} usuário(s)</span>
      </header>

      <section className="panel access-panel">
        <button
          type="button"
          className="access-disclosure"
          aria-expanded={showNewUser}
          onClick={() => setShowNewUser((value) => !value)}
        >
          <UserPlusIcon size={16} />
          Novo usuário
          <span aria-hidden="true">{showNewUser ? "−" : "+"}</span>
        </button>

        {showNewUser && (
          <form className="access-form" onSubmit={handleCreateUser} noValidate>
            <label>
              <span>E-mail</span>
              <input type="email" autoComplete="email" value={newEmail} onChange={(event) => setNewEmail(event.target.value)} />
            </label>
            <label>
              <span>Nome (opcional)</span>
              <input value={newName} onChange={(event) => setNewName(event.target.value)} />
            </label>
            <label>
              <span>Senha temporária</span>
              <div className="access-password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                />
                <button
                  type="button"
                  className="access-password-toggle"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                </button>
                <button type="button" className="btn-secondary" onClick={() => setNewPassword(randomPassword())}>Gerar</button>
              </div>
              <small>Copie e envie ao aluno. A senha não fica visível depois da criação.</small>
            </label>
            {createError && <div className="notice access-error" role="alert">{createError}</div>}
            <button type="submit" className="btn-primary" disabled={creating}>
              {creating ? "Criando..." : "Criar usuário"}
            </button>
          </form>
        )}
      </section>

      <section className="panel access-panel">
        <label className="access-user-picker">
          <span>Aluno</span>
          <select value={selected} onChange={(event) => setSelected(event.target.value)} disabled={loadingUsers || saving}>
            <option value="">{loadingUsers ? "Carregando usuários..." : "Selecione um usuário..."}</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.is_active ? "" : "[DESATIVADO] "}{user.email}{user.display_name ? ` — ${user.display_name}` : ""}
              </option>
            ))}
          </select>
        </label>

        {selectedUser && (
          <div className="access-selected">
            <div className="access-identity">
              <div>
                <strong>{selectedUser.display_name || "Nome não informado"}</strong>
                <span>{selectedUser.email}</span>
              </div>
              <span className={selectedUser.is_active ? "access-status is-active" : "access-status is-disabled"}>
                {selectedUser.is_active ? "Acesso ativo" : "Acesso desativado"}
              </span>
            </div>

            {protectedAccount ? (
              <div className="notice">Esta é a conta administrativa protegida. Seus dados e acesso não podem ser alterados nesta tela.</div>
            ) : (
              <div className="access-account-actions">
                <button type="button" className="btn-secondary" onClick={beginEdit}>Editar cadastro</button>
                <button type="button" className={selectedUser.is_active ? "btn-warning" : "btn-secondary"} onClick={() => setStatusTarget(selectedUser)}>
                  {selectedUser.is_active ? "Desativar acesso" : "Reativar acesso"}
                </button>
                <button type="button" className="btn-danger-ghost" onClick={() => setDeleteTarget(selectedUser)}>Excluir definitivamente</button>
              </div>
            )}

            {editing && !protectedAccount && (
              <form className="access-form access-edit-form" onSubmit={handleEdit} noValidate>
                <h2>Editar cadastro</h2>
                <label>
                  <span>E-mail</span>
                  <input type="email" autoComplete="email" value={editEmail} onChange={(event) => setEditEmail(event.target.value)} />
                </label>
                <label>
                  <span>Nome</span>
                  <input value={editName} onChange={(event) => setEditName(event.target.value)} />
                </label>
                {editError && <div className="notice access-error" role="alert">{editError}</div>}
                <div className="access-form-actions">
                  <button type="button" className="btn-secondary" onClick={() => setEditing(false)} disabled={updating}>Cancelar</button>
                  <button type="submit" className="btn-primary" disabled={updating}>{updating ? "Salvando..." : "Salvar alterações"}</button>
                </div>
              </form>
            )}

            <div className="panel-title access-modules-title">
              <h2>Módulos disponíveis</h2>
              <span>{checked.length} liberado(s)</span>
            </div>

            {modules.length === 0 && <p className="access-empty">Nenhum módulo cadastrado ainda.</p>}

            <div className="access-module-list">
              {modules.map((module) => {
                const isChecked = checked.includes(module.id);
                return (
                  <label key={module.id} className={isChecked ? "access-module is-checked" : "access-module"}>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      disabled={!selectedUser.is_active || saving}
                      onChange={(event) =>
                        setChecked((current) =>
                          event.target.checked ? [...current, module.id] : current.filter((id) => id !== module.id),
                        )
                      }
                    />
                    <div>
                      <strong><BookIcon size={14} /> {module.name}</strong>
                      <span>Estado salvo: {module.enabled ? "liberado" : "sem acesso"}{isChecked !== module.enabled ? " · alteração não salva" : ""}</span>
                      {module.slug === "harrison-22e" && <small>Liberação administrativa, sem compra ou assinatura. Revogar preserva o progresso.</small>}
                      {!module.is_active && <small>Módulo inativo: a permissão só permitirá leitura após a ativação e publicação.</small>}
                      <span>{module.courses.length} curso(s) vinculado(s)</span>
                      {module.courses.map((course) => (
                        <small key={course.id}><ChevronRightIcon size={11} /> {course.title}{!course.is_published && " · rascunho"}</small>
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
              disabled={saving || !selectedUser.is_active || modulesLoadedFor !== selected || !modules.some((module) => module.enabled !== checked.includes(module.id))}
              onClick={() => setConfirmModules(true)}
            >
              {saving ? "Salvando..." : "Salvar permissões"}
            </button>
          </div>
        )}

        {message && <div className="notice access-message" role="status">{message}</div>}
      </section>

      <ConfirmDialog
        open={confirmModules}
        title="Salvar permissões de módulos?"
        description={`${selectedUser?.email ?? ""}: ${modules.filter((module) => module.enabled !== checked.includes(module.id)).map((module) => `${checked.includes(module.id) ? "liberar" : "revogar"} ${module.name}`).join("; ")}. Progresso e histórico serão preservados. O Harrison's 22E não exige compra ou assinatura.`}
        confirmLabel={saving ? "Salvando..." : "Salvar permissões"}
        intent="warning"
        busy={saving}
        onConfirm={() => void saveModules()}
        onCancel={() => setConfirmModules(false)}
      />

      <ConfirmDialog
        open={statusTarget !== null}
        title={statusTarget?.is_active ? "Desativar acesso?" : "Reativar acesso?"}
        description={
          statusTarget?.is_active
            ? `${statusTarget.email} não poderá entrar n’O APROVADO. Cadastro, pagamento e histórico serão preservados.`
            : `${statusTarget?.email ?? ""} poderá entrar novamente e continuará do ponto em que parou.`
        }
        confirmLabel={statusBusy ? "Salvando..." : statusTarget?.is_active ? "Desativar acesso" : "Reativar acesso"}
        intent="warning"
        busy={statusBusy}
        onConfirm={() => void confirmStatusChange()}
        onCancel={() => setStatusTarget(null)}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Excluir cadastro definitivamente?"
        description={`A conta de ${deleteTarget?.email ?? ""} será apagada do Firebase junto com módulos, respostas, progresso e histórico. Esta ação não pode ser desfeita.`}
        confirmLabel={deleteBusy ? "Excluindo..." : "Excluir definitivamente"}
        confirmationText={deleteTarget?.email}
        confirmationLabel={deleteTarget ? `Digite o e-mail ${deleteTarget.email} para confirmar` : undefined}
        busy={deleteBusy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
