"use client";

import {
  browserLocalPersistence,
  browserSessionPersistence,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
} from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { getFirebaseAuth } from "@/lib/firebase";
import { Logo } from "@/components/logo";
import { AlertCircleIcon, EyeIcon, EyeOffIcon, LockIcon, MailIcon, MessageCircleIcon, ShareIcon } from "@/components/icons";
import { toUserMessage } from "@/lib/errors";

const SUPPORT_WHATSAPP =
  "https://wa.me/5587992017029?text=" + encodeURIComponent("Olá! Preciso de ajuda com o APROVA.");

/** Large translucent "A" behind the card — decorative only. */
function Watermark() {
  return (
    <svg
      viewBox="0 0 192 192"
      aria-hidden="true"
      style={{ position: "absolute", width: 720, height: 720, right: -160, top: -120, opacity: 0.5, transform: "rotate(8deg)" }}
    >
      <path
        d="M96 40 44 152M96 40 148 152"
        fill="none"
        stroke="#ffffff"
        strokeWidth="16"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [shareLabel, setShareLabel] = useState("Compartilhar");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting) return;

    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      const auth = getFirebaseAuth();
      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.replace("/");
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
    <main
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        position: "relative",
        overflow: "hidden",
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

      <div className="panel" style={{ width: "100%", maxWidth: 400, padding: 28, position: "relative" }}>
        <Logo size={34} />

        <h1 style={{ fontSize: 24, fontWeight: 800, margin: "22px 0 4px" }}>Bem-vindo de volta</h1>
        <p style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>Entre para continuar seus estudos.</p>

        <form onSubmit={handleSubmit} aria-busy={submitting} style={{ display: "grid", gap: 14, marginTop: 22 }}>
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

          <button type="submit" className="btn-primary" disabled={submitting} style={{ justifyContent: "center", padding: "12px 14px" }}>
            {submitting ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <div style={{ borderTop: "1px solid var(--line)", marginTop: 22, paddingTop: 16, textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: 12.5, color: "var(--muted)" }}>Ainda não recebeu seu acesso?</p>
          <a
            href={SUPPORT_WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 6, fontSize: 13, fontWeight: 700, color: "var(--primary)", textDecoration: "none" }}
          >
            <MessageCircleIcon size={16} />
            Fale com o suporte
          </a>

          <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "6px 12px", marginTop: 14, fontSize: 11.5 }}>
            <Link href="/termos" target="_blank" style={{ color: "var(--muted)", textDecoration: "underline" }}>Termos de Uso</Link>
            <Link href="/privacidade" target="_blank" style={{ color: "var(--muted)", textDecoration: "underline" }}>Privacidade</Link>
            <Link href="/termos-parceiro" target="_blank" style={{ color: "var(--muted)", textDecoration: "underline" }}>Termos do Parceiro</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
