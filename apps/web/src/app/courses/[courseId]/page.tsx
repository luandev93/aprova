"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { LoadingScreen } from "@/components/loading-screen";
import { CheckIcon } from "@/components/icons";
import { QuestionCarousel } from "@/components/question-carousel";
import { StudyTimer } from "@/components/study-timer";
import { completeLesson, getStudyCourse, submitStudyAnswer, type StudyCourse } from "@/lib/student-api";
import { toUserMessage } from "@/lib/errors";

function MarkdownContent({ content }: { content: string }) {
  return <div style={{ display: "grid", gap: 14, fontSize: 14, lineHeight: 1.75 }}>{content.split(/\n{2,}/).map((block, index) => { const t = block.trim(); if (!t) return null; if (t.startsWith("# ")) return <h3 key={index} style={{ fontSize: 21, fontWeight: 800 }}>{t.slice(2)}</h3>; if (t.startsWith("## ")) return <h4 key={index} style={{ fontSize: 17, fontWeight: 800 }}>{t.slice(3)}</h4>; if (t.split("\n").every(line => line.trim().startsWith("- "))) return <ul key={index} style={{ paddingLeft: 20 }}>{t.split("\n").map((line, i) => <li key={i}>{line.trim().slice(2)}</li>)}</ul>; return <p key={index} style={{ margin: 0, whiteSpace: "pre-wrap" }}>{t}</p>; })}</div>;
}

function Lesson({ courseId, lesson, number }: { courseId: string; lesson: StudyCourse["subjects"][number]["lessons"][number]; number: number }) {
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  async function done() { setSaving(true); try { await completeLesson(lesson.id); setCompleted(true); } finally { setSaving(false); } }
  return <article className="panel" style={{ padding: 22 }}><div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}><div><div className="eyebrow" style={{ color: "var(--primary)" }}>Aula {number}</div><h3 style={{ fontSize: 21, fontWeight: 800, margin: "6px 0 0" }}>{lesson.title}</h3></div><button type="button" className={completed ? "btn-secondary" : "btn-primary"} onClick={done} disabled={saving || completed}><CheckIcon size={16}/>{completed ? "Concluída" : saving ? "Salvando..." : "Concluir aula"}</button></div><div style={{ marginTop: 20 }}><MarkdownContent content={lesson.content_markdown}/></div><QuestionCarousel questions={lesson.questions} onAnswer={(q, pos) => submitStudyAnswer(courseId, q.id, pos)}/></article>;
}

export default function CourseStudyPage({ params }: PageProps<"/courses/[courseId]">) {
  const { courseId } = use(params);
  const { user, loading } = useAuth();
  const [course, setCourse] = useState<StudyCourse | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { if (user) getStudyCourse(courseId).then(setCourse).catch(e => setError(toUserMessage(e))); }, [courseId, user]);
  if (loading) return <LoadingScreen />;
  if (!user) return <p className="p-8">Entre para estudar.</p>;
  if (error) return <AppShell user={user}><div className="notice">{error}</div></AppShell>;
  if (!course) return <AppShell user={user}><p>Carregando curso...</p></AppShell>;
  return <AppShell user={user}><div><Link href="/courses" style={{ fontSize: 12, textDecoration: "underline" }}>← Meus cursos</Link><p className="eyebrow" style={{ color: "var(--primary)", marginTop: 18 }}>Sala de estudo</p><h1 style={{ fontSize: 32, fontWeight: 900, margin: "5px 0" }}>{course.title}</h1><p style={{ fontSize: 13, color: "var(--muted)", maxWidth: 820 }}>{course.description}</p></div><div style={{ marginTop: 20 }}><StudyTimer /></div><div style={{ display: "grid", gap: 20, marginTop: 24 }}>{course.subjects.map(subject => <section key={subject.id}><div style={{ marginBottom: 12 }}><span className="eyebrow" style={{ color: "var(--primary)" }}>Disciplina {subject.position}</span><h2 style={{ fontSize: 21, fontWeight: 800, margin: "4px 0" }}>{subject.title}</h2></div><div style={{ display: "grid", gap: 16 }}>{subject.lessons.map((lesson, i) => <Lesson key={lesson.id} courseId={courseId} lesson={lesson} number={i + 1}/>)}</div></section>)}</div></AppShell>;
}
