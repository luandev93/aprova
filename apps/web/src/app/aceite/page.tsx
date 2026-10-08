"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { Logo } from "@/components/logo";

type LegalStatus = { documents: {document_type:string;version:string;title:string;accepted:boolean}[]; platform_accepted:boolean };
export default function LegalAcceptancePage() {
  const router=useRouter(); const [status,setStatus]=useState<LegalStatus|null>(null); const [accepted,setAccepted]=useState(false); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  useEffect(()=>{apiFetch("/api/legal/status").then(async r=>{if(!r.ok)throw new Error("Não foi possível consultar os documentos legais.");const data=await r.json() as LegalStatus;setStatus(data);if(data.platform_accepted){const next=new URLSearchParams(window.location.search).get("next");router.replace(next&&next.startsWith("/")&&!next.startsWith("//")?next:"/");}}).catch(e=>setError(e instanceof Error?e.message:"Erro ao carregar documentos legais."));},[router]);
  async function confirm(){if(!accepted||busy)return;setBusy(true);setError("");try{const r=await apiFetch("/api/legal/accept-platform",{method:"POST"});if(!r.ok)throw new Error("Não foi possível registrar o aceite.");const next=new URLSearchParams(window.location.search).get("next");router.replace(next&&next.startsWith("/")&&!next.startsWith("//")?next:"/");}catch(e){setError(e instanceof Error?e.message:"Não foi possível registrar o aceite.");setBusy(false);}}
  const termsVersion=status?.documents.find(d=>d.document_type==="platform_terms")?.version;
  const privacyVersion=status?.documents.find(d=>d.document_type==="privacy_policy")?.version;
  return <main id="main-content" style={{minHeight:"100dvh",display:"grid",placeItems:"center",padding:24,background:"var(--background)"}}><section className="panel" style={{maxWidth:560,padding:28}}><Logo size={36}/><h1 style={{marginTop:20}}>Documentos para continuar</h1><p>Antes de acessar as áreas de estudo, confirme que leu os documentos atuais.</p><p><Link href="/termos-de-uso" target="_blank">Termos de Uso{termsVersion?` (v${termsVersion})`:""}</Link> · <Link href="/privacidade" target="_blank">Política de Privacidade{privacyVersion?` (v${privacyVersion})`:""}</Link></p><label style={{display:"flex",gap:9,alignItems:"flex-start",margin:"18px 0"}}><input type="checkbox" checked={accepted} onChange={e=>setAccepted(e.target.checked)}/><span>Li e aceito os Termos de Uso e declaro ciência da Política de Privacidade.</span></label>{error&&<p role="alert" className="form-error">{error}</p>}<button className="btn-primary" type="button" disabled={!accepted||busy||!status} onClick={confirm}>{busy?"Registrando…":"Aceitar e continuar"}</button></section></main>;
}
