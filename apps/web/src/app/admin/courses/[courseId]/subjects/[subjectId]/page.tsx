"use client";

import { AppForm } from "@/components/app-form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";

import {
  type Question,
  type Subject,
  createQuestion,
  deleteQuestion,
  deleteSubject,
  getSubject,
  listQuestions,
  updateQuestion,
  updateSubject,
} from "@/lib/admin-api";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { QuestionForm } from "@/components/question-form";
import { LoadingScreen } from "@/components/loading-screen";
import { toUserMessage } from "@/lib/errors";

export default function SubjectDetailPage({
  params,
}: PageProps<"/admin/courses/[courseId]/subjects/[subjectId]">) {
  const { courseId, subjectId } = use(params);
  const router = useRouter();

  const [subject, setSubject] = useState<Subject | null>(null);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showNewQuestion, setShowNewQuestion] = useState(false);
  const [editingID, setEditingID] = useState<string | null>(null);
  const [confirmingDeleteSubject, setConfirmingDeleteSubject] = useState(false);
  const [confirmingDeleteQuestionId, setConfirmingDeleteQuestionId] = useState<string | null>(null);

  function reload() {
    getSubject(courseId, subjectId).then(setSubject).catch((err) => setError(toUserMessage(err)));
    listQuestions(courseId, subjectId).then(setQuestions).catch((err) => setError(toUserMessage(err)));
  }

  useEffect(reload, [courseId, subjectId]);

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (!subject) return;
    setError(null);
    try {
      await updateSubject(courseId, subjectId, { title: subject.title, position: subject.position });
      reload();
    } catch (err) {
      setError(toUserMessage(err));
    }
  }

  async function handleDeleteSubject() {
    setError(null);
    try {
      await deleteSubject(courseId, subjectId);
      router.push(`/admin/courses/${courseId}`);
    } catch (err) {
      setError(toUserMessage(err));
    }
  }

  if (!subject) {
    return <LoadingScreen inline />;
  }

  return (
    <div className="space-y-8">
      <div>
        <Link href={`/admin/courses/${courseId}`} className="text-sm underline">
          ← Curso
        </Link>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <AppForm onSubmit={handleSave} className="max-w-md space-y-2">
        <h2 className="text-base font-semibold">Editar disciplina</h2>
        <input
          value={subject.title}
          onChange={(e) => setSubject({ ...subject, title: e.target.value })}
          className="w-full rounded border border-black/10 px-2 py-1 dark:border-white/20"
        />
        <div className="flex gap-2">
          <button type="submit" className="rounded bg-foreground px-3 py-1 text-background">
            Salvar
          </button>
          <button
            type="button"
            onClick={() => setConfirmingDeleteSubject(true)}
            className="rounded border border-red-600 px-3 py-1 text-red-600"
          >
            Excluir disciplina
          </button>
        </div>
      </AppForm>

      <ConfirmDialog
        open={confirmingDeleteSubject}
        title="Excluir disciplina"
        description={`Tem certeza que deseja excluir "${subject.title}"? Essa ação não pode ser desfeita e remove todas as questões desta disciplina.`}
        confirmLabel="Excluir disciplina"
        onCancel={() => setConfirmingDeleteSubject(false)}
        onConfirm={() => {
          setConfirmingDeleteSubject(false);
          handleDeleteSubject();
        }}
      />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Questões</h2>
          <button onClick={() => setShowNewQuestion((v) => !v)} className="text-sm underline">
            {showNewQuestion ? "cancelar" : "+ nova questão"}
          </button>
        </div>

        {showNewQuestion && (
          <QuestionForm
            submitLabel="Criar questão"
            onSubmit={async (input) => {
              await createQuestion(courseId, subjectId, input);
              setShowNewQuestion(false);
              reload();
            }}
          />
        )}

        <ul className="space-y-3">
          {questions?.map((question) => (
            <li key={question.id} className="rounded border border-black/10 p-3 dark:border-white/20">
              {editingID === question.id ? (
                <QuestionForm
                  submitLabel="Salvar questão"
                  initialStatement={question.statement}
                  initialExplanation={question.explanation}
                  initialOptions={question.options}
                  onSubmit={async (input) => {
                    await updateQuestion(courseId, subjectId, question.id, input);
                    setEditingID(null);
                    reload();
                  }}
                />
              ) : (
                <div className="space-y-2">
                  <p>{question.statement}</p>
                  <ul className="list-inside list-disc text-sm opacity-80">
                    {question.options.map((option, i) => (
                      <li key={i}>
                        {option.body} {option.is_correct && "✓"}
                      </li>
                    ))}
                  </ul>
                  <div className="flex gap-3 text-xs">
                    <button onClick={() => setEditingID(question.id)} className="underline">
                      editar
                    </button>
                    <button
                      onClick={() => setConfirmingDeleteQuestionId(question.id)}
                      className="text-red-600 underline"
                    >
                      excluir
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
          {questions?.length === 0 && <li className="text-sm opacity-70">Nenhuma questão ainda.</li>}
        </ul>
      </div>

      <ConfirmDialog
        open={confirmingDeleteQuestionId !== null}
        title="Excluir questão"
        description="Tem certeza que deseja excluir esta questão? Essa ação não pode ser desfeita."
        confirmLabel="Excluir questão"
        onCancel={() => setConfirmingDeleteQuestionId(null)}
        onConfirm={async () => {
          const questionId = confirmingDeleteQuestionId;
          setConfirmingDeleteQuestionId(null);
          if (!questionId) return;
          await deleteQuestion(courseId, subjectId, questionId);
          reload();
        }}
      />
    </div>
  );
}

