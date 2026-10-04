import { AwardIcon } from "@/components/icons";
import { FoxLevelMark } from "@/components/fox-level-mark";
import { moduleLessonProgress } from "@/lib/module-progress";
import type { SubjectProgress } from "@/lib/student-api";

const LEVEL_STEP = 20;
const RANKS = ["Explorador", "Aprendiz", "Estrategista", "Especialista", "Elite"] as const;

function clampProgress(value: number) {
  return Math.min(100, Math.max(0, value));
}

function levelFromProgress(progress: number) {
  const clamped = clampProgress(progress);
  if (clamped >= 100) return RANKS.length;
  return Math.min(RANKS.length, Math.floor(clamped / LEVEL_STEP) + 1);
}

export function StudyLevelCard({ subjects }: { subjects: SubjectProgress[] }) {
  // Dashboard clears subjects while a different module is loading. Hiding
  // the card in that brief state avoids flashing a false first rank.
  if (subjects.length === 0) return null;

  const rawProgress = moduleLessonProgress(subjects);
  const level = levelFromProgress(rawProgress);
  const currentRank = RANKS[level - 1];
  const nextRank = level < RANKS.length ? RANKS[level] : null;
  const isComplete = rawProgress >= 100;
  const isMaxRank = level === RANKS.length;

  return (
    <section className="panel" aria-labelledby="study-level-title">
      <div className="panel-title">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <AwardIcon size={18} style={{ color: "var(--primary)" }} />
          <div>
            <h2 id="study-level-title" style={{ margin: 0 }}>Patente de estudo</h2>
            <span style={{ fontWeight: 400, fontSize: 11, color: "var(--muted)" }}>
              Sua raposa evolui conforme você avança no módulo
            </span>
          </div>
        </div>
        <span
          style={{
            padding: "5px 9px",
            borderRadius: 999,
            background: "var(--primary-soft)",
            color: "var(--primary)",
            fontSize: 11,
            fontWeight: 800,
          }}
        >
          {currentRank}
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "96px minmax(0,1fr)", gap: 16, alignItems: "center", marginTop: 12 }}>
        <FoxLevelMark level={level} size={96} />

        <div style={{ minWidth: 0 }}>
          <div
            role="progressbar"
            aria-label={`Patente atual: ${currentRank}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={rawProgress}
            style={{ position: "relative", paddingTop: 4 }}
          >
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: "8%",
                right: "8%",
                top: 20,
                height: 3,
                borderRadius: 999,
                background: "var(--line)",
              }}
            />

            <div style={{ display: "grid", gridTemplateColumns: `repeat(${RANKS.length}, minmax(0,1fr))`, gap: 4, position: "relative" }}>
              {RANKS.map((rank, index) => {
                const rankLevel = index + 1;
                const unlocked = level >= rankLevel;
                const current = level === rankLevel;

                return (
                  <div key={rank} style={{ textAlign: "center", opacity: unlocked ? 1 : 0.38 }}>
                    <div
                      aria-hidden="true"
                      style={{
                        width: current ? 34 : 28,
                        height: current ? 34 : 28,
                        margin: "0 auto",
                        borderRadius: "50%",
                        display: "grid",
                        placeItems: "center",
                        color: unlocked ? "#fff" : "var(--muted)",
                        background: unlocked ? "var(--primary)" : "var(--surface)",
                        border: current ? "3px solid color-mix(in srgb,var(--primary) 28%,white)" : "2px solid var(--line)",
                        boxShadow: current ? "0 0 0 4px color-mix(in srgb,var(--primary) 12%,transparent)" : "none",
                        transition: "transform 180ms ease,opacity 180ms ease,box-shadow 180ms ease",
                        transform: current ? "scale(1.06)" : "none",
                      }}
                    >
                      <AwardIcon size={current ? 17 : 14} />
                    </div>
                    <strong
                      style={{
                        display: "block",
                        marginTop: 8,
                        fontSize: 9.5,
                        lineHeight: 1.15,
                        color: current ? "var(--primary)" : "var(--foreground)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {rank}
                    </strong>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="notice" style={{ marginTop: 14 }}>
            <strong style={{ display: "block", fontSize: 13 }}>{currentRank}</strong>
            <div style={{ marginTop: 3, fontSize: 11.5, lineHeight: 1.45, color: "var(--muted)" }}>
              {isComplete
                ? "Jornada concluída. Você fechou este módulo com a patente máxima."
                : isMaxRank
                  ? "Patente máxima desbloqueada. Agora conclua o restante da jornada."
                  : `Continue avançando para desbloquear ${nextRank}.`}
            </div>
          </div>
        </div>
      </div>

      <p className="stat-help" style={{ margin: "10px 0 0" }}>
        A patente acompanha o progresso real do módulo, mas a interface mostra conquistas em vez de números para manter a experiência mais leve.
      </p>
    </section>
  );
}
