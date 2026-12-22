"use client";

import { useState } from "react";
import { ShareIcon } from "@/components/icons";
import type { MockExamResult as MockExamResultData } from "@/lib/student-api";

export function MockExamResult({ result }: { result: MockExamResultData }) {
  const percent = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0;
  const [shareMessage, setShareMessage] = useState("");

  async function shareResult() {
    const subjectLines = result.by_subject.map((subject) => {
      const subjectPercent = subject.total > 0 ? Math.round((subject.correct / subject.total) * 100) : 0;
      return `• ${subject.subject_title}: ${subject.correct}/${subject.total} (${subjectPercent}%)`;
    });
    const text = [
      `Meu resultado n’O APROVADO: ${percent}% de aproveitamento.`,
      `${result.correct} acertos, ${result.wrong} erros e ${result.unanswered} não respondidas em ${result.total} questões.`,
      ...subjectLines,
    ].join("\n");

    try {
      if (navigator.share) {
        await navigator.share({ title: "Resultado do simulado — O APROVADO", text });
        setShareMessage("Resultado compartilhado.");
      } else {
        await navigator.clipboard.writeText(text);
        setShareMessage("Resultado copiado. Agora é só colar onde desejar.");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(text);
        setShareMessage("Resultado copiado. Agora é só colar onde desejar.");
      } catch {
        setShareMessage("Não foi possível compartilhar neste navegador.");
      }
    }
  }

  return (
    <div className="panel" style={{ marginTop: 16 }}>
      <div className="panel-title">
        <h2>Resultado do simulado</h2>
        <span>{result.total} questões</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 12, fontSize: 13 }}>
        <div>
          <div className="stat-help">Corretas</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: "var(--success)" }}>{result.correct}</div>
        </div>
        <div>
          <div className="stat-help">Erradas</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: "var(--danger)" }}>{result.wrong}</div>
        </div>
        <div>
          <div className="stat-help">Não respondidas</div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{result.unanswered}</div>
        </div>
        <div>
          <div className="stat-help">Aproveitamento</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: "var(--primary)" }}>{percent}%</div>
        </div>
      </div>

      <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <button type="button" className="btn-primary" onClick={() => void shareResult()}>
          <ShareIcon size={16} />
          Compartilhar resultado
        </button>
        {shareMessage && <span className="stat-help" role="status">{shareMessage}</span>}
      </div>

      {result.by_subject.length > 0 && (
        <div style={{ marginTop: 18 }}>
          <div className="panel-title" style={{ marginBottom: 8 }}>
            <h2 style={{ fontSize: 14 }}>Por disciplina</h2>
          </div>
          <div style={{ display: "grid", gap: 10 }}>
            {result.by_subject.map((s) => {
              const subjectPercent = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
              return (
                <div key={s.subject_id}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                    <span>{s.subject_title}</span>
                    <span className="stat-help">
                      {s.correct}/{s.total} ({subjectPercent}%)
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${subjectPercent}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
