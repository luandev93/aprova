"use client";

import { AppForm } from "@/components/app-form";
import {
  browserLocalPersistence,
  browserSessionPersistence,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { apiFetch } from "@/lib/api";
import { getFirebaseAuth } from "@/lib/firebase";
import { Logo } from "@/components/logo";
import { AlertCircleIcon, EyeIcon, EyeOffIcon, HeadsetSupportIcon, LockIcon, MailIcon, ShareIcon } from "@/components/icons";
import { FoxLoginWatermark } from "@/components/fox-line-art";
import { toUserMessage } from "@/lib/errors";
import { sendSupportMessage } from "@/lib/public-api";

const SUPPORT_EMAIL = "contato@oaprovado.com.br";
const SUPPORT_EMAIL_HREF = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Suporte APROVA")}`;

function Watermark() {
  return (
    <FoxLoginWatermark
      style={{
        position: "absolute",
        width: 660,
        height: 660,
        right: -70,
        top: 20,
        color: "#8bbbf6",
        opacity: 0.52,
      }}
    />
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [legalAccepted, setLegalAccepted] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [shareLabel, setShareLabel] = useState("Compartilhar");
  const [supportMessage, setSupportMessage] = useState("");
  const [supportSending, setSupportSending] = useState(false);
  const [supportError, setSupportError] = useState<string | null>(null);
  const [supportStatus, setSupportStatus] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting) return;
    if (!legalAccepted) {
      setError("Aceite os Termos de Uso e a Política de Privacidade para entrar.");
      return;
    }

    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      const auth = getFirebaseAuth();
      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
      await signInWithEmailAndPassword(auth, email.trim(), password);

      // O gate jurídico permanece temporariamente desativado. Registramos o
      // aceite em melhor esforço, sem voltar a bloquear o login se o usuário
      // ainda estiver sendo sincronizado no backend.
      try {
        await apiFetch("/api/legal/accept-platform", { method: "POST" });
      } catch (acceptError) {
        console.warn("Não foi possível registrar o aceite neste login:", acceptError);
      }

      const requested = new URLSearchParams(window.location.search).get("next");
      const destination = requested && requested.startsWith("/") && !requested.startsWith("//") ? requested : "/";
      router.replace(destination);
    } catch {
      setError("E-mail ou senha incorretos. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleForgotPassword() {
    if (!email.trim()) {
      setError('Digite seu e-mail acima e toque em "Esqueci minha senha" de novo.');
      return;
    }
    setError(null);
    setInfo(null);
    try {
      await sendPasswordResetEmail(getFirebaseAuth(), email.trim());
      setInfo("Enviamos um link de redefinição de senha para o seu e-mail.");
    } catch (e) {
      setError(toUserMessage(e));
    }
  }

  async function handleSupportSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (supportSending) return;

    const contactEmail = email.trim();
    const message = supportMessage.trim();
    setSupportError(null);
    setSupportStatus(null);

    if (!contactEmail) {
      setSupportError("Digite seu e-mail no campo acima para podermos responder.");
      return;
    }
    if (message.length < 10) {
      setSupportError("Escreva uma mensagem com pelo menos 10 caracteres.");
      return;
    }

    setSupportSending(true);
    try {
      await sendSupportMessage({ email: contactEmail, message });
      setSupportMessage("");
      setSupportStatus("Mensagem enviada. O suporte responderá pelo e-mail informado.");
    } catch (e) {
      setSupportError(e instanceof Error ? e.message : "Não foi possível enviar a mensagem agora.");
    } finally {
      setSupportSending(false);
    }
  }

  async function handleShare() {
    const url = window.location.origin;
    const shareData = { title: "APROVA", text: "Estude para concursos com o APROVA.", url };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // dismissed the native share sheet — not an error
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareLabel("Link copiado!");
    } catch {
      setShareLabel("Não foi possível copiar");
    } finally {
      setTimeout(() => setShareLabel("Compartilhar"), 2200);
    }
  }

  return (
    <main id="main-content" tabIndex={-1}
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        position: "relative",
        overflowX: "hidden",
        overflowY: "auto",
        minHeight: "100dvh",
        background: "radial-gradient(circle at 80% 0%, #dbe9fb, #eef4fc 55%, #e3edfa)",
      }}
    >
      <Watermark />

      <button
        type="button"
        onClick={handleShare}
        className="icon-action"
        style={{ position: "absolute", top: 18, right: 18, background: "var(--surface)" }}
      >
        <ShareIcon size={16} />
        <span>{shareLabel}</span>
      </button>

      <div className="panel" style={{ width: "100%", maxWidth: 400, padding: 28, position: "relative", marginBlock: 18 }}>
        <Logo size={34} />

        <h1 style={{ fontSize: 24, fontWeight: 800, margin: "22px 0 4px" }}>Bem-vindo de volta</h1>
        <p style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>Entre para continuar seus estudos.</p>

        <AppForm onSubmit={handleSubmit} aria-busy={submitting} style={{ display: "grid", gap: 14, marginTop: 22 }}>
          <label style={{ display: "grid", gap: 6, fontSize: 12, fontWeight: 700 }}>
            E-mail
            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
              <MailIcon size={17} className="input-icon" />
              <input
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="input-with-icon"
              />
            </div>
          </label>

          <label style={{ display: "grid", gap: 6, fontSize: 12, fontWeight: 700 }}>
            Senha
            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
              <LockIcon size={17} className="input-icon" />
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="input-with-icon"
                style={{ paddingRight: 40 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                style={{
                  position: "absolute",
                  right: 10,
                  border: 0,
                  background: "none",
                  color: "var(--muted)",
                  display: "flex",
                  padding: 4,
                }}
              >
                {showPassword ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
              </button>
            </div>
          </label>

          {error && (
            <div role="alert" className="notice" style={{ borderColor: "var(--danger)", display: "flex", gap: 8, alignItems: "flex-start" }}>
              <AlertCircleIcon size={16} style={{ flex: "none", marginTop: 1, color: "var(--danger)" }} />
              {error}
            </div>
          )}
          {info && <div className="notice">{info}</div>}

          <label style={{ display: "flex", alignItems: "flex-start", gap: 7, fontSize: 11.5, lineHeight: 1.4, color: "var(--muted)" }}>
            <input
              type="checkbox"
              required
              checked={legalAccepted}
              onChange={(e) => setLegalAccepted(e.target.checked)}
              style={{ marginTop: 2, flex: "none" }}
            />
            <span>
              Li e aceito os{" "}
              <a href="/termos-de-uso" target="_blank" rel="noreferrer" style={{ color: "var(--primary)", fontWeight: 700 }}>
                Termos de Uso
              </a>{" "}
              e declaro ciência da{" "}
              <a href="/privacidade" target="_blank" rel="noreferrer" style={{ color: "var(--primary)", fontWeight: 700 }}>
                Política de Privacidade
              </a>.
            </span>
          </label>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--muted)" }}>
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              Manter conectado
            </label>
            <button
              type="button"
              onClick={handleForgotPassword}
              style={{ border: 0, background: "none", color: "var(--primary)", fontWeight: 600, padding: 0 }}
            >
              Esqueci minha senha
            </button>
          </div>

          <button type="submit" className="btn-primary" disabled={submitting || !legalAccepted} style={{ justifyContent: "center", padding: "12px 14px" }}>
            {submitting ? "Entrando..." : "Entrar"}
          </button>
        </AppForm>

        <div style={{ borderTop: "1px solid var(--line)", marginTop: 22, paddingTop: 14 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "48px minmax(0,1fr)",
              alignItems: "center",
              gap: 10,
              padding: "8px 10px",
              border: "1px solid var(--line)",
              borderRadius: 10,
              background: "color-mix(in srgb, var(--primary-soft) 72%, var(--surface))",
            }}
          >
            <span style={{ display: "grid", placeItems: "center", width: 48, height: 48, color: "var(--primary)" }}>
              <HeadsetSupportIcon size={39} />
            </span>
            <span style={{ minWidth: 0, textAlign: "left" }}>
              <span style={{ display: "block", fontSize: 10.5, fontWeight: 600, color: "var(--muted)" }}>Fale com o suporte</span>
              <a href={SUPPORT_EMAIL_HREF} style={{ display: "block", marginTop: 2, fontSize: 12.5, fontWeight: 800, color: "var(--primary)", textDecoration: "none", overflowWrap: "anywhere" }}>
                {SUPPORT_EMAIL}
              </a>
            </span>
          </div>

          <AppForm onSubmit={handleSupportSubmit} aria-busy={supportSending} style={{ display: "grid", gap: 8, marginTop: 10 }}>
            <label style={{ display: "grid", gap: 5, fontSize: 11.5, fontWeight: 700 }}>
              Mensagem rápida
              <textarea className="resize-none"
                value={supportMessage}
                onChange={(event) => setSupportMessage(event.target.value)}
                maxLength={500}
                rows={3}
                placeholder="Como podemos ajudar?"
                style={{
                  width: "100%",
                  resize: "vertical",
                  minHeight: 76,
                  padding: "10px 11px",
                  borderRadius: 10,
                  border: "1px solid var(--line)",
                  background: "var(--surface)",
                  color: "var(--text)",
                  font: "inherit",
                  fontSize: 12.5,
                  lineHeight: 1.45,
                }}
              />
            </label>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <span style={{ fontSize: 10.5, color: "var(--muted)" }}>{supportMessage.length}/500</span>
              <button type="submit" className="btn-secondary" disabled={supportSending || supportMessage.trim().length < 10} style={{ minHeight: 36, paddingInline: 14 }}>
                {supportSending ? "Enviando..." : "Enviar ao suporte"}
              </button>
            </div>
            {supportError && <div role="alert" className="notice" style={{ borderColor: "var(--danger)", fontSize: 11.5 }}>{supportError}</div>}
            {supportStatus && <div role="status" className="notice" style={{ fontSize: 11.5 }}>{supportStatus}</div>}
            <p style={{ margin: 0, fontSize: 10.5, lineHeight: 1.45, color: "var(--muted)" }}>
              Usaremos o e-mail digitado acima apenas para responder ao seu atendimento.
            </p>
          </AppForm>
        </div>
      </div>
    </main>
  );
}
