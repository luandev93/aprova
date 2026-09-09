"use client";

import { useEffect, useMemo, useState } from "react";
import { TargetIcon } from "@/components/icons";

type ExamCountdownProps = {
  examDate: string | null | undefined;
  dailyLessonGoal?: number;
  dailyQuestionGoal?: number;
};

function targetFromDate(value: string | null | undefined) {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day, 0, 0, 0);
}

function splitRemaining(milliseconds: number) {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export function ExamCountdown({
  examDate,
  dailyLessonGoal = 0,
  dailyQuestionGoal = 0,
}: ExamCountdownProps) {
  const target = useMemo(() => targetFromDate(examDate), [examDate]);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!target) return;
    // The server can't know the client's clock, so `now` starts null and is
    // set here — the only way to avoid a hydration mismatch on a value the
    // server can't produce (same pattern as AppShell's TopClock).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [target]);

  const formattedDate = target
    ? new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }).format(target)
    : null;
  const remaining = now == null ? null : splitRemaining((target?.getTime() ?? now) - now);
  const reached = Boolean(target && now != null && target.getTime() <= now);
  const units = [
    ["dias", remaining?.days],
    ["horas", remaining?.hours],
    ["min", remaining?.minutes],
    ["seg", remaining?.seconds],
  ] as const;
  const accessibleRemaining = remaining
    ? remaining.days + " dias, " +
      remaining.hours + " horas, " +
      remaining.minutes + " minutos e " +
      remaining.seconds + " segundos para a prova"
    : "Calculando o tempo restante para a prova";

  return (
    <section className="panel" aria-label="Contagem regressiva para a prova">
      <div className="panel-title">
        <h2>Contagem regressiva</h2>
        <span>{formattedDate ? "prova em " + formattedDate : "data não cadastrada"}</span>
      </div>

      {!target ? (
        <div className="notice">Cadastre a data da prova para ativar a contagem regressiva.</div>
      ) : reached ? (
        <div className="notice"><strong>A data da prova chegou.</strong></div>
      ) : (
        <>
          <div
            role="timer"
            aria-live="off"
            aria-label={accessibleRemaining}
            style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 10 }}
          >
            {units.map(([label, value]) => (
              <div key={label} className="notice" style={{ textAlign: "center", padding: 14 }}>
                <strong style={{ display: "block", fontSize: 28, lineHeight: 1.1, fontVariantNumeric: "tabular-nums" }}>
                  {value == null ? "—" : String(value).padStart(2, "0")}
                </strong>
                <span className="stat-help">{label}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14 }}>
            <TargetIcon size={17} />
            <span className="stat-help">
              Meta diária: {dailyLessonGoal} aula(s) e {dailyQuestionGoal} questão(ões).
            </span>
          </div>
        </>
      )}
    </section>
  );
}
