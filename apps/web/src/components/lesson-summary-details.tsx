import { LessonMarkdown } from "@/components/lesson-markdown";

export type TeachingMethod = "AULA_PRIMEIRO" | "QUESTOES_PRIMEIRO";

export const isQuestionsFirst = (method: string | null | undefined) => method === "QUESTOES_PRIMEIRO";

/**
 * Método APROVADO: o estudo começa pelas questões de provas anteriores, cada
 * uma seguida do comentário. O texto da aula vira um resumo recolhido, para
 * consulta quando o aluno quiser, sem mudar o visual da página.
 */
export function LessonSummaryDetails({ content, title }: { content: string; title: string }) {
  if (!content.trim()) return null;
  return (
    <details style={{ marginTop: 18 }}>
      <summary className="eyebrow" style={{ cursor: "pointer", color: "var(--primary)" }}>
        Resumo da aula para consulta
      </summary>
      <div style={{ marginTop: 12 }}>
        <LessonMarkdown content={content} skipLeadingTitle={title} />
      </div>
    </details>
  );
}
