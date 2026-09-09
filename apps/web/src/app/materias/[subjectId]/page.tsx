"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { LoadingScreen } from "@/components/loading-screen";
import { CheckIcon } from "@/components/icons";
import { QuestionCarousel } from "@/components/question-carousel";
import { apiFetch } from "@/lib/api";
import { completeLesson, submitStudyAnswer, type StudyQuestion } from "@/lib/student-api";
import { toUserMessage } from "@/lib/errors";

type Lesson={id:string;title:string;position:number;content_markdown:string;questions:StudyQuestion[]}; type Subject={id:string;course_id:string;title:string;lessons:Lesson[]};
function Markdown({text}:{text:string}){return <div style={{display:"grid",gap:12,fontSize:14,lineHeight:1.75}}>{text.split(/\n{2,}/).map((b,i)=>b.trim()?<p key={i} style={{margin:0,whiteSpace:"pre-wrap"}}>{b.trim()}</p>:null)}</div>}
export default function SubjectStudyPage({params}:PageProps<"/materias/[subjectId]">){const{subjectId}=use(params);const{user,loading}=useAuth();const[subject,setSubject]=useState<Subject|null>(null);const[error,setError]=useState("");const[done,setDone]=useState<Record<string,boolean>>({});useEffect(()=>{if(!user)return;apiFetch(`/api/student/subjects/${subjectId}`).then(async r=>{if(!r.ok)throw new Error(`request failed: ${r.status}`);return r.json() as Promise<Subject>}).then(setSubject).catch(e=>setError(toUserMessage(e)))},[subjectId,user]);if(loading)return <LoadingScreen />;if(!user)return <p className="p-8">Entre para estudar.</p>;return <AppShell user={user}><Link href="/materias" style={{fontSize:12,textDecoration:"underline"}}>← Matérias</Link>{error?<div className="notice" style={{marginTop:18}}>{error}</div>:!subject?<p style={{marginTop:20}}>Carregando matéria...</p>:<><p className="eyebrow" style={{color:"var(--primary)",marginTop:18}}>Matéria</p><h1 style={{fontSize:30,fontWeight:900,margin:"5px 0"}}>{subject.title}</h1><div style={{display:"grid",gap:18,marginTop:20}}>{subject.lessons.map((lesson,i)=><article key={lesson.id} className="panel"><div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"flex-start"}}><div><div className="eyebrow" style={{color:"var(--primary)"}}>Aula {i+1}</div><h2 style={{fontSize:20,fontWeight:800,margin:"5px 0"}}>{lesson.title}</h2></div><button type="button" className={done[lesson.id]?"btn-secondary":"btn-primary"} disabled={!!done[lesson.id]} onClick={async()=>{await completeLesson(lesson.id);setDone(x=>({...x,[lesson.id]:true}))}}><CheckIcon size={16}/>{done[lesson.id]?"Concluída":"Concluir aula"}</button></div><div style={{marginTop:16}}><Markdown text={lesson.content_markdown}/></div><QuestionCarousel questions={lesson.questions} onAnswer={(q, pos) => submitStudyAnswer(subject.course_id, q.id, pos)}/></article>)}</div></>}</AppShell>}
