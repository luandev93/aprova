"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getFirebaseAuth } from "@/lib/firebase";
import { apiFetch } from "@/lib/api";
import { getPublicOffer, type PublicOffer } from "@/lib/public-api";

const brl = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const dateBR = (value: string) => new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));

export function PreparationPurchase({ courseSlug, contactURL, salesStatus = "open" }: { courseSlug: string; contactURL: string; salesStatus?: "open" | "closed" }) {
  const router = useRouter();
  const [offer, setOffer] = useState<PublicOffer | null | undefined>(undefined);
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const requestIDRef = useRef<string | null>(null);
  useEffect(() => { if (salesStatus === "closed") return; let active = true; getPublicOffer(courseSlug).then((value) => { if (active) setOffer(value); }).catch(() => { if (active) setOffer(null); }); return () => { active = false; }; }, [courseSlug, salesStatus]);

  async function purchase() {
    if (salesStatus !== "open" || !offer || !accepted || busy) return;
    if (!getFirebaseAuth().currentUser) { router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`); return; }
    if (!requestIDRef.current) requestIDRef.current = crypto.randomUUID();
    setBusy(true); setError("");
    try {
      const orderRes = await apiFetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ request_id: requestIDRef.current, module_id: offer.module_id, accept_legal: true, purchase_terms_version: offer.purchase_terms_version, privacy_policy_version: offer.privacy_policy_version }) });
      const orderBody = await orderRes.json().catch(() => ({})) as { id?: string; error?: string };
      if (!orderRes.ok || !orderBody.id) {
        if (orderRes.status === 409) setAccepted(false);
        throw new Error(orderBody.error ?? "Não foi possível criar o pedido.");
      }
      const checkoutRes = await apiFetch(`/api/orders/${orderBody.id}/checkout`, { method: "POST" });
      const checkoutBody = await checkoutRes.json().catch(() => ({})) as { checkout_url?: string; error?: string };
      if (!checkoutRes.ok || !checkoutBody.checkout_url) throw new Error(checkoutBody.error ?? "Não foi possível abrir o pagamento.");
      window.location.assign(checkoutBody.checkout_url);
    } catch (e) { setError(e instanceof Error ? e.message : "Não foi possível iniciar a compra."); setBusy(false); }
  }

  if (salesStatus === "closed") return <aside className="preparation-public__access"><h2>Comercialização encerrada</h2><p>Este preparatório não aceita novas compras. O encerramento da venda não altera o histórico nem os direitos de acesso dos alunos matriculados.</p><Link href="/login" className="preparation-public__button preparation-public__button--primary">Já sou aluno · acessar meus estudos</Link></aside>;
  if (offer === undefined) return <aside className="preparation-public__access"><h2>Consultando oferta…</h2><p>Carregando preço e prazo de acesso.</p></aside>;
  if (!offer) return <aside className="preparation-public__access"><h2>Consulte disponibilidade</h2><p>A compra online deste preparatório ainda não está liberada. O atendimento pode confirmar valor e acesso.</p><a href={contactURL} target="_blank" rel="noopener noreferrer" className="preparation-public__button preparation-public__button--primary">Falar com o atendimento ↗</a><Link href="/demonstracao" className="preparation-public__button">Experimentar a demonstração</Link></aside>;
  return <aside className="preparation-public__access" aria-labelledby="preparation-access-title">
    <h2 id="preparation-access-title">Acesso ao preparatório</h2>
    <p style={{fontSize:28,fontWeight:800,margin:"6px 0"}}>{brl(offer.amount_cents)}</p>
    <p>Prova informada: <strong>{dateBR(offer.exam_date)}</strong><br/>Acesso até: <strong>{dateBR(offer.access_end_date)}</strong>.</p>
    <p style={{fontSize:12}}>Se a prova for oficialmente remarcada, a data final poderá ser recalculada pela regra de 30 dias corridos após a nova data oficial.</p>
    <label style={{display:"flex",gap:9,alignItems:"flex-start",fontSize:13,lineHeight:1.45}}><input type="checkbox" checked={accepted} onChange={(e)=>setAccepted(e.target.checked)} style={{marginTop:3}}/><span>Li e aceito os <Link href="/termos-de-compra" target="_blank">Termos de Compra</Link> (v{offer.purchase_terms_version}) e declaro ciência da <Link href="/privacidade" target="_blank">Política de Privacidade</Link> (v{offer.privacy_policy_version}).</span></label>
    {error && <p role="alert" className="form-error">{error}</p>}
    <button type="button" disabled={!accepted || busy} onClick={purchase} className="preparation-public__button preparation-public__button--primary" style={{width:"100%"}}>{busy ? "Abrindo pagamento…" : "Comprar acesso"}</button>
    <p style={{fontSize:11}}>Pagamento processado pelo Asaas. O acesso só é liberado após confirmação do pagamento.</p>
    <Link href="/demonstracao" className="preparation-public__button">Experimentar a demonstração</Link>
    <Link href="/login" className="preparation-public__student">Já tenho acesso · entrar na minha conta →</Link>
  </aside>;
}
