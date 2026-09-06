"use client";

import { useEffect, useMemo, useState } from "react";
import { PlayIcon, PauseIcon, RotateIcon, TimerIcon } from "@/components/icons";

const presets = [25, 50, 90];

type StudyTimerProps = {
  examDate?: string | null;
  daysUntilExam?: number | null;
  dailyLessonGoal?: number;
  dailyQuestionGoal?: number;
};

function formatExamDate(examDate?: string | null) {
  if (!examDate) return null;
  const [year, month, day] = examDate.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

export function StudyTimer({
  examDate,
  daysUntilExam,
  dailyLessonGoal = 0,
  dailyQuestionGoal = 0,
}: StudyTimerProps) {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSeconds((value) => {
        if (value <= 1) {
          setRunning(false);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const display = useMemo(() => {
    const mm = Math.floor(seconds / 60).toString().padStart(2, "0");
    const ss = (seconds % 60).toString().padStart(2, "0");
    return `${mm}:${ss}`;
  }, [seconds]);

  const formattedExamDate = formatExamDate(examDate);

  function selectPreset(value: number) {
    setRunning(false);
    setMinutes(value);
    setSeconds(value * 60);
  }

  function reset() {
    setRunning(false);
    setSeconds(minutes * 60);
  }

  return (
    <section className="panel" aria-label="Temporizador de estudo">
      <div className="panel-title">
        <h2>Foco para a prova</h2>
        <span>
          {formattedExamDate
            ? `prova em ${formattedExamDate}${daysUntilExam != null ? ` • ${daysUntilExam} dias` : ""}`
            : "temporizador de estudo"}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 38, fontWeight: 800, letterSpacing: ".03em" }}>{display}</div>
          <div className="stat-help">Use um bloco de foco por vez e acompanhe a meta calculada até a prova.</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="btn-primary" onClick={() => setRunning((value) => !value)}>
            {running ? <PauseIcon size={17} /> : <PlayIcon size={17} />}
            {running ? "Pausar" : "Iniciar"}
          </button>
          <button type="button" className="btn-secondary" onClick={reset} title="Reiniciar" aria-label="Reiniciar temporizador">
            <RotateIcon size={17} />
          </button>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
        {presets.map((preset) => (
          <button
            key={preset}
            type="button"
            className="btn-secondary"
            onClick={() => selectPreset(preset)}
            style={{ borderColor: minutes === preset ? "var(--primary)" : "var(--line)", background: minutes === preset ? "var(--primary-soft)" : "var(--surface)" }}
          >
            <TimerIcon size={15} /> {preset} min
          </button>
        ))}
      </div>
      {formattedExamDate && (
        <div className="notice" style={{ marginTop: 14 }}>
          <strong>Meta diária até a prova:</strong> {dailyLessonGoal} aula(s) e {dailyQuestionGoal} questão(ões).
        </div>
      )}
    </section>
  );
}
