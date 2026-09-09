"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookIcon, CheckIcon, ChevronRightIcon, LockIcon } from "@/components/icons";
import { getUserModuleAccess, listAccessUsers, setUserModuleAccess, type AccessModule, type AccessUser } from "@/lib/admin-api";
import { toUserMessage } from "@/lib/errors";

export default function AccessPage() {
  const [users,setUsers]=useState<AccessUser[]>([]); const [selected,setSelected]=useState(""); const [modules,setModules]=useState<AccessModule[]>([]); const [checked,setChecked]=useState<string[]>([]); const [saving,setSaving]=useState(false); const [message,setMessage]=useState("");
  // Clear the previous user's modules the instant the selection changes,
  // adjusted during render (React's documented pattern) instead of an
  // effect, so it lands in the same commit as the selection itself.
  const [renderedSelected,setRenderedSelected]=useState(selected);
  if (selected !== renderedSelected) { setRenderedSelected(selected); setModules([]); setChecked([]); }
  useEffect(()=>{listAccessUsers().then(setUsers).catch(e=>setMessage(toUserMessage(e)))},[]);
  useEffect(()=>{if(!selected)return;getUserModuleAccess(selected).then(m=>{setModules(m);setChecked(m.filter(x=>x.enabled).map(x=>x.id))}).catch(e=>setMessage(toUserMessage(e)))},[selected]);
  async function save(){setSaving(true);setMessage("");try{await setUserModuleAccess(selected,checked);setMessage("Permissões salvas.")}catch(e){setMessage(toUserMessage(e))}finally{setSaving(false)}}
  return <div className="space-y-6"><Link href="/admin" className="text-sm underline">← Admin</Link><div><p className="eyebrow" style={{color:"var(--primary)"}}>Controle de acesso</p><h1 style={{fontSize:28,fontWeight:800,margin:"6px 0"}}>Liberação de módulos</h1><p style={{color:"var(--muted)",fontSize:13}}>Escolha o aluno e libere módulos. Cada módulo já carrega seus cursos automaticamente.</p></div><div className="panel"><label style={{display:"block",fontSize:12,fontWeight:700,marginBottom:7}}>Aluno</label><select value={selected} onChange={e=>setSelected(e.target.value)} style={{width:"100%",maxWidth:620,padding:11,border:"1px solid var(--line)",borderRadius:10,background:"var(--surface)",color:"var(--foreground)"}}><option value="">Selecione um usuário...</option>{users.map(u=><option key={u.id} value={u.id}>{u.email}{u.display_name?` — ${u.display_name}`:""}</option>)}</select>{selected&&<div style={{marginTop:22}}><div className="panel-title"><h2>Módulos disponíveis</h2><span>{checked.length} liberado(s)</span></div>{modules.map(m=><label key={m.id} style={{display:"flex",alignItems:"flex-start",gap:12,padding:16,border:"1px solid var(--line)",borderRadius:14,marginTop:10,cursor:"pointer",background:checked.includes(m.id)?"var(--primary-soft)":"var(--surface)"}}><input type="checkbox" checked={checked.includes(m.id)} onChange={e=>setChecked(v=>e.target.checked?[...v,m.id]:v.filter(id=>id!==m.id))} style={{marginTop:4}}/><div style={{flex:1}}><div style={{display:"flex",alignItems:"center",gap:8}}><BookIcon size={18}/><strong>{m.name}</strong></div><div style={{fontSize:11,color:"var(--muted)",marginTop:5}}>{m.courses.length} curso(s) vinculado(s)</div>{m.courses.map(c=><div key={c.id} style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:"var(--muted)",marginTop:7}}><ChevronRightIcon size={13}/>{c.title}{!c.is_published&&<span>• rascunho</span>}</div>)}</div>{checked.includes(m.id)?<CheckIcon size={19}/>:<LockIcon size={18}/>}</label>)}<button type="button" className="btn-primary" disabled={saving} onClick={save} style={{marginTop:16}}>{saving?"Salvando...":"Salvar permissões"}</button>{message&&<div className="notice" style={{marginTop:12}}>{message}</div>}</div>}</div></div>;
}
