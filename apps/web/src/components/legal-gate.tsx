"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { apiFetch } from "@/lib/api";

type LegalDocumentStatus = {
  type: "TERMS_USER" | "TERMS_PARTNER" | "PRIVACY_POLICY";
  version: string;
  title: string;
  url: string;
  required: boolean;
  accepted: boolean;
  accepted_at: string | null;
};

type LegalStatus = {
  is_partner: boolean;
  all_accepted: boolean;
  documents: LegalDocumentStatus[];
};

const publicLegalPaths = ["/login", "/termos", "/termos-parceiro", "/privacidade"];

export function LegalGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();
  const [status, setStatus] = useState<LegalStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const bypass = publicLegalPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));

  useEffect(() => {
    if (!user) {
      setStatus(null);
      setChecked({});
      return;
    }

    let active = true;
    setLoading(true);
    setError("");
    apiFetch("/api/legal/status")
      .then(async (response) => {
        if (!response.ok) throw new Error(`legal status unavailable: ${response.status}`);
        return response.json() as Promise<LegalStatus>;
      })
      .then((data) => {
        if (!active) return;
        setStatus(data);
        setChecked({});
      })
      .catch((err) => {
        // Keep the feature fail-open while the migration is not yet applied.
        // Production enforcement only becomes effective after the backend and
        // legal_acceptances migration are deployed together.
        console.error("Legal acceptance status unavailable:", err);
        if (active) setStatus(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const pending = useMemo(
    () => status?.documents.filter((document) => document.required && !document.accepted) ?? [],
    [status],
  );

  const canAccept = pending.length > 0 && pending.every((document) => checked[document.type]);

  async function acceptPending() {
    if (!canAccept || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const response = await apiFetch("/api/legal/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ document_types: pending.map((document) => document.type) }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error ?? "Não foi possível registrar o aceite.");
      }
      const updated = (await response.json()) as LegalStatus;
      setStatus(updated);
      setChecked({});
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível registrar o aceite.");
    } finally {
      setSubmitting(false);
    }
  }

  if (bypass || authLoading || !user || loading || !status || status.all_accepted) return <>{children}</>;

  return (
    <div className="min-h-dvh bg-[var(--background)] px-4 py-8 text-[var(--foreground)] sm:px-6">
      <div className="mx-auto max-w-2xl rounded-2xl border border-black/10 bg-[var(--surface)] p-5 shadow-sm dark:border-white/15 sm:p-7">
        <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">APROVA • primeiro acesso</p>
        <h1 className="mt-2 text-2xl font-bold">Termos e privacidade</h1>
        <p className="mt-2 text-sm leading-6 opacity-70">
          Antes de continuar, leia e aceite os documentos aplicáveis à sua conta. O aceite é registrado por versão.
        </p>

        <div className="mt-5 space-y-3">
          {status.documents.map((document) => (
            <div key={document.type} className="rounded-xl border border-black/10 p-4 dark:border-white/15">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <strong className="block text-sm">{document.title}</strong>
                  <span className="mt-1 block text-xs opacity-55">Versão {document.version}</span>
                </div>
                <Link
                  href={document.url}
                  target="_blank"
                  className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-300"
                >
                  Ler documento ↗
                </Link>
              </div>

              {document.accepted ? (
                <p className="mt-3 text-xs font-medium text-green-700 dark:text-green-300">Documento já aceito.</p>
              ) : (
                <label className="mt-3 flex cursor-pointer items-start gap-2 text-sm leading-6">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={Boolean(checked[document.type])}
                    onChange={(event) => setChecked((current) => ({ ...current, [document.type]: event.target.checked }))}
                  />
                  <span>
                    Li e aceito <strong>{document.title}</strong>, versão {document.version}.
                  </span>
                </label>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-blue-500/20 bg-blue-500/[0.04] p-4 text-xs leading-5 opacity-80">
          O aceite destes documentos não autoriza automaticamente o envio de publicidade por WhatsApp, e-mail ou outros canais. Consentimentos promocionais opcionais devem ser tratados separadamente.
        </div>

        {error && <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/[0.05] p-3 text-sm text-red-700 dark:text-red-300">{error}</div>}

        <button
          type="button"
          disabled={!canAccept || submitting}
          onClick={() => void acceptPending()}
          className="mt-5 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45"
        >
          {submitting ? "Registrando aceite..." : "Aceitar e continuar"}
        </button>
      </div>
    </div>
  );
}
