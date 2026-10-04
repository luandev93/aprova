import { AwardIcon } from "@/components/icons";
import { FoxLevelMark } from "@/components/fox-level-mark";
import { moduleLessonProgress } from "@/lib/module-progress";
import type { SubjectProgress } from "@/lib/student-api";

const LEVEL_COUNT = 5;
const LEVEL_STEP = 20;

function clampProgress(value: number) {
  return Math.min(100, Math.max(0, value));
}

function levelFromProgress(progress: number) {
  const clamped = clampProgress(progress);
  if (clamped >= 100) return LEVEL_COUNT;
  return Math.min(LEVEL_COUNT, Math.floor(clamped / LEVEL_STEP) + 1);
}

export function StudyLevelCard({ subjects }: { subjects: SubjectProgress[] }) {
  // Dashboard clears subjects while a different module is loading. Hiding
  // the card in that brief state avoids flashing a false "Nível 1 / 0%"
  // for the newly selected module before its real progress arrives.
  if (subjects.length === 0) return null;

  const rawProgress = moduleLessonProgress(subjects);
  const progress = Math.floor(rawProgress);
  const level = levelFromProgress(rawProgress);
  const nextThreshold = Math.min(level * LEVEL_STEP, 100);
  const pointsToNext = Math.max(0, Math.ceil(nextThreshold - rawProgress));
  const isComplete = rawProgress >= 100;
  const isMaxLevel = level === LEVEL_COUNT;

  return (
    <section className="panel" aria-labelledby="study-level-title">
      <div className="panel-title">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <AwardIcon size={18} style={{ color: "var(--primary)" }} />
          <div>
            <h2 id="study-level-title" style={{ margin: 0 }}>Evolução</h2>
            <span style={{ fontWeight: 400, fontSize: 11, color: "var(--muted)" }}>
              5 níveis · um novo nível a cada 20%
            </span>
          </div>
        </div>
        <span style={{ textAlign: "right" }}>
          <strong style={{ display: "block", fontSize: 16 }}>Nível {level}</strong>
          <span style={{ fontSize: 10 }}>de {LEVEL_COUNT}</span>
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "96px minmax(0,1fr)", gap: 16, alignItems: "center", marginTop: 12 }}>
        <FoxLevelMark level={level} size={96} />

        <div style={{ minWidth: 0 }}>
          <div
            role="progressbar"
            aria-label={`Nível ${level} de ${LEVEL_COUNT}, ${progress}% do módulo concluído`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={rawProgress}
            style={{ display: "grid", gridTemplateColumns: `repeat(${LEVEL_COUNT}, minmax(0, 1fr))`, gap: 6 }}
          >
            {Array.from({ length: LEVEL_COUNT }, (_, index) => {
              const segmentStart = index * LEVEL_STEP;
              const segmentFill = clampProgress(((rawProgress - segmentStart) / LEVEL_STEP) * 100);
              const segmentLevel = index + 1;
              const unlocked = level >= segmentLevel;
              const current = level === segmentLevel;

              return (
                <div key={segmentLevel}>
                  <div
                    title={`Nível ${segmentLevel}: ${segmentStart}%–${Math.min(segmentStart + LEVEL_STEP, 100)}%`}
                    style={{
                      height: 12,
                      borderRadius: 999,
                      background: "var(--primary-soft)",
                      overflow: "hidden",
                      outline: current ? "2px solid color-mix(in srgb, var(--primary) 30%, transparent)" : "none",
                      outlineOffset: 2,
                      opacity: unlocked ? 1 : 0.7,
                    }}
                  >
                    <div
                      style={{
                        width: `${segmentFill}%`,
                        height: "100%",
                        borderRadius: 999,
                        background: "var(--primary)",
                        transition: "width 220ms ease",
                      }}
                    />
                  </div>
                  <div style={{ marginTop: 7, textAlign: "center" }}>
                    <strong style={{ display: "block", fontSize: 11, color: current ? "var(--primary)" : "var(--foreground)" }}>
                      {segmentLevel}
                    </strong>
                    <span style={{ display: "block", marginTop: 1, fontSize: 9.5, color: "var(--muted)" }}>
                      {Math.min(segmentLevel * LEVEL_STEP, 100)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="notice" style={{ marginTop: 14 }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
              <div>
                <div className="stat-label">Progresso atual</div>
                <strong style={{ fontSize: 22 }}>{progress}%</strong>
              </div>
              <div style={{ textAlign: "right", fontSize: 11.5, lineHeight: 1.45, color: "var(--muted)" }}>
                {isComplete
                  ? "Módulo concluído."
                  : isMaxLevel
                    ? `${Math.ceil(100 - rawProgress)} p.p. para concluir o módulo.`
                    : `${pointsToNext} p.p. para o Nível ${level + 1}.`}
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="stat-help" style={{ margin: "10px 0 0" }}>
        A raposa evolui junto com o mesmo progresso ponderado por matéria exibido ao lado, sem criar uma segunda regra de avanço.
      </p>
    </section>
  );
}
