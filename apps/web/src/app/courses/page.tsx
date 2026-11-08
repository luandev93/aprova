"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { LoadingScreen } from "@/components/loading-screen";
import { BookIcon, ChevronRightIcon } from "@/components/icons";
import { getCourses, type Course } from "@/lib/student-api";
import { toUserMessage } from "@/lib/errors";

export default function CoursesPage(){const {user,loading}=useAuth();const[courses,setCourses]=useState<Course[]>([]);const[error,setError]=useState("");useEffect(()=>{if(user)getCourses().then(c=>setCourses(c??[])).catch(e=>setError(toUserMessage(e)))},[user]);if(loading)return <LoadingScreen />;if(!user)return <p className="p-8">Entre para acessar seus cursos.</p>;return <AppShell user={user as User}><div><p className="eyebrow" style={{color:"var(--primary)"}}>Área de estudo</p><h1 style={{fontSize:28,fontWeight:800,margin:"6px 0"}}>Meus cursos</h1><p style={{fontSize:13,color:"var(--muted)"}}>Apenas módulos liberados para sua conta aparecem aqui.</p></div>{error&&<div className="notice" style={{marginTop:16}}>{error}</div>}{courses.length===0?<div className="panel" style={{marginTop:20}}>Nenhum curso liberado ainda.</div>:<div className="course-grid" style={{marginTop:20}}>{courses.map(c=><Link key={c.id} href={c.slug === "harrison-22e-medicina" ? "/harrison-22e" : `/courses/${c.id}`} className="course-card"><div className="course-icon"><BookIcon size={22}/></div><h3>{c.title}</h3><p>{c.description||"Teoria, questões e acompanhamento do progresso."}</p><div style={{display:"flex",alignItems:"center",gap:5,marginTop:14,fontSize:12,fontWeight:700,color:"var(--primary)"}}>Continuar estudando <ChevronRightIcon size={15}/></div></Link>)}</div>}</AppShell>}
