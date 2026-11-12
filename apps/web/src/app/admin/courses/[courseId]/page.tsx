"use client";

import { AppForm } from "@/components/app-form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";

import {
  type AccessModule,
  type Course,
  type Subject,
  createSubject,
  deleteCourse,
  getCourse,
  getCourseModule,
  listModules,
  listSubjects,
  setCourseModule,
  updateCourse,
} from "@/lib/admin-api";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { LoadingScreen } from "@/components/loading-screen";
import { toUserMessage, UserFacingError } from "@/lib/errors";

export default function CourseDetailPage({ params }: PageProps<"/admin/courses/[courseId]">) {
  const { courseId } = use(params);
  const router = useRouter();

  const [course, setCourse] = useState<Course | null>(null);
  const [subjects, setSubjects] = useState<Subject[] | null>(null);
  const [modules, setModules] = useState<AccessModule[]>([]);
  const [moduleId, setModuleId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [subjectTitle, setSubjectTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function reload() {
    Promise.all([getCourse(courseId), listSubjects(courseId), listModules(), getCourseModule(courseId)])
      .then(([courseResult, subjectsResult, modulesResult, moduleResult]) => {
        setCourse(courseResult);
        setSubjects(subjectsResult ?? []);
        setModules(modulesResult ?? []);
        setModuleId(moduleResult.module_id ?? "");
      })
      .catch((err) => setError(toUserMessage(err)));
  }

  useEffect(reload, [courseId]);

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (!course) return;
    setSaving(true);
    setError(null);
    try {
      if (!moduleId) {
        throw new UserFacingError("Selecione um módulo antes de salvar o curso.");
      }
      // Bind the selected active module before publishing: new courses have
      // no module yet and the database rejects publication without one.
      await setCourseModule(courseId, moduleId);
      await updateCourse(courseId, {
        title: course.title,
        slug: course.slug,
        description: course.description,
        is_published: course.is_published,
      });
      reload();
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setError(null);
    try {
      await deleteCourse(courseId);
      router.push("/admin/courses");
    } catch (err) {
      setError(toUserMessage(err));
    }
  }

  async function handleAddSubject(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await createSubject(courseId, { title: subjectTitle, position: (subjects?.length ?? 0) + 1 });
      setSubjectTitle("");
      reload();
    } catch (err) {
      setError(toUserMessage(err));
    }
  }

  if (!course) {
    return <LoadingScreen inline />;
  }

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/courses" className="text-sm underline">
          ← Cursos
        </Link>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <AppForm onSubmit={handleSave} className="max-w-md space-y-3">
        <h2 className="text-base font-semibold">Editar curso</h2>
        <input
          value={course.title}
          onChange={(e) => setCourse({ ...course, title: e.target.value })}
          className="w-full rounded border border-black/10 px-2 py-1 dark:border-white/20"
          placeholder="Título"
        />
        <input
          value={course.slug}
          onChange={(e) => setCourse({ ...course, slug: e.target.value })}
          className="w-full rounded border border-black/10 px-2 py-1 dark:border-white/20"
          placeholder="Slug"
        />
        <textarea
          value={course.description}
          onChange={(e) => setCourse({ ...course, description: e.target.value })}
          className="resize-none w-full rounded border border-black/10 px-2 py-1 dark:border-white/20"
          placeholder="Descrição"
        />

        <div className="space-y-1">
          <label htmlFor="course-module" className="block text-sm font-medium">
            Módulo
          </label>
          <select
            id="course-module"
            value={moduleId}
            onChange={(e) => setModuleId(e.target.value)}
            className="resize-none w-full rounded border border-black/10 bg-transparent px-2 py-1 dark:border-white/20"
          >
            <option value="">Selecione o módulo</option>
            {modules.map((module) => (
              <option key={module.id} value={module.id}>
                {module.name}
              </option>
            ))}
          </select>
          <p className="text-xs opacity-60">
            O aluno recebe acesso ao curso quando este módulo for liberado para ele.
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={course.is_published}
            onChange={(e) => setCourse({ ...course, is_published: e.target.checked })}
          />
          Publicado
        </label>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded bg-foreground px-3 py-1 text-background disabled:opacity-40"
          >
            {saving ? "Salvando..." : "Salvar"}
          </button>
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            className="rounded border border-red-600 px-3 py-1 text-red-600"
          >
            Excluir curso
          </button>
        </div>
      </AppForm>

      <ConfirmDialog
        open={confirmingDelete}
        title="Excluir curso"
        description={`Tem certeza que deseja excluir "${course.title}"? Essa ação não pode ser desfeita e remove todas as disciplinas e questões vinculadas a este curso.`}
        confirmLabel="Excluir curso"
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={() => {
          setConfirmingDelete(false);
          handleDelete();
        }}
      />

      <div className="space-y-3">
        <h2 className="text-base font-semibold">Disciplinas</h2>

        <AppForm onSubmit={handleAddSubject} className="flex items-end gap-2">
          <input
            required
            value={subjectTitle}
            onChange={(e) => setSubjectTitle(e.target.value)}
            placeholder="Nova disciplina"
            className="rounded border border-black/10 px-2 py-1 dark:border-white/20"
          />
          <button type="submit" className="rounded bg-foreground px-3 py-1 text-background">
            Adicionar
          </button>
        </AppForm>

        <ul className="divide-y divide-black/10 dark:divide-white/20">
          {subjects?.map((subject) => (
            <li key={subject.id} className="py-2">
              <Link href={`/admin/courses/${courseId}/subjects/${subject.id}`} className="underline">
                {subject.title}
              </Link>
            </li>
          ))}
          {subjects?.length === 0 && (
            <li className="py-2 text-sm opacity-70">Nenhuma disciplina ainda.</li>
          )}
        </ul>
      </div>
    </div>
  );
}

