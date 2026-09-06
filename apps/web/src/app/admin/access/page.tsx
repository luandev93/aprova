"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  type AccessModule,
  type AccessUser,
  getUserModuleAccess,
  listAccessUsers,
  setUserModuleAccess,
} from "@/lib/admin-api";

export default function AccessPage() {
  const [users, setUsers] = useState<AccessUser[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [modules, setModules] = useState<AccessModule[]>([]);
  const [selectedModuleIds, setSelectedModuleIds] = useState<string[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingModules, setLoadingModules] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listAccessUsers()
      .then((result) => {
        setUsers(result);
        if (result.length > 0) setSelectedUserId(result[0].id);
      })
      .catch((err) => setError(String(err)))
      .finally(() => setLoadingUsers(false));
  }, []);

  useEffect(() => {
    if (!selectedUserId) {
      setModules([]);
      setSelectedModuleIds([]);
      return;
    }

    setLoadingModules(true);
    setMessage(null);
    setError(null);
    getUserModuleAccess(selectedUserId)
      .then((result) => {
        setModules(result);
        setSelectedModuleIds(result.filter((module) => module.enabled).map((module) => module.id));
      })
      .catch((err) => setError(String(err)))
      .finally(() => setLoadingModules(false));
  }, [selectedUserId]);

  function toggleModule(moduleId: string) {
    setSelectedModuleIds((current) =>
      current.includes(moduleId)
        ? current.filter((id) => id !== moduleId)
        : [...current, moduleId],
    );
  }

  async function save() {
    if (!selectedUserId) return;
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      await setUserModuleAccess(selectedUserId, selectedModuleIds);
      setMessage("Permissões salvas.");
    } catch (err) {
      setError(String(err));
    } finally {
      setSaving(false);
    }
  }

  const selectedUser = users.find((user) => user.id === selectedUserId);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8">
      <div className="space-y-1">
        <Link href="/admin" className="text-sm underline">
          ← Admin
        </Link>
        <h2 className="text-xl font-semibold">Acesso dos alunos</h2>
        <p className="text-sm opacity-70">
          Escolha o usuário e marque os módulos liberados. Cada módulo já controla os cursos que pertencem a ele.
        </p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {message && <p className="text-sm text-green-700">{message}</p>}

      <section className="space-y-3">
        <label htmlFor="user" className="block text-sm font-medium">
          Usuário
        </label>
        {loadingUsers ? (
          <p className="text-sm opacity-70">Carregando usuários...</p>
        ) : users.length === 0 ? (
          <p className="text-sm opacity-70">
            Nenhum usuário registrado ainda. O usuário aparece aqui após entrar na plataforma.
          </p>
        ) : (
          <select
            id="user"
            value={selectedUserId}
            onChange={(event) => setSelectedUserId(event.target.value)}
            className="w-full rounded border border-black/10 bg-transparent px-3 py-2 dark:border-white/20"
          >
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.email}{user.display_name ? ` — ${user.display_name}` : ""}
              </option>
            ))}
          </select>
        )}
      </section>

      {selectedUser && (
        <section className="space-y-4">
          <div>
            <h3 className="text-base font-semibold">Módulos liberados</h3>
            <p className="text-sm opacity-70">{selectedUser.email}</p>
          </div>

          {loadingModules ? (
            <p className="text-sm opacity-70">Carregando módulos...</p>
          ) : modules.length === 0 ? (
            <p className="text-sm opacity-70">Nenhum módulo cadastrado.</p>
          ) : (
            <div className="space-y-3">
              {modules.map((module) => (
                <label
                  key={module.id}
                  className="flex items-start gap-3 rounded border border-black/10 p-4 dark:border-white/20"
                >
                  <input
                    type="checkbox"
                    checked={selectedModuleIds.includes(module.id)}
                    onChange={() => toggleModule(module.id)}
                    className="mt-1"
                  />
                  <span className="space-y-1">
                    <span className="block font-medium">{module.name}</span>
                    {module.courses.length > 0 ? (
                      <span className="block text-sm opacity-70">
                        {module.courses.length === 1 ? "Curso vinculado: " : "Cursos vinculados: "}
                        {module.courses.map((course) => course.title).join(" • ")}
                      </span>
                    ) : (
                      <span className="block text-sm opacity-70">Nenhum curso vinculado.</span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={save}
            disabled={saving || loadingModules || !selectedUserId}
            className="rounded bg-foreground px-4 py-2 text-sm text-background disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? "Salvando..." : "Salvar permissões"}
          </button>
        </section>
      )}
    </div>
  );
}
