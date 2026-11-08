export function AnswerBalanceBar({
  correct,
  wrong,
  total,
}: {
  correct: number;
  wrong: number;
  total: number;
}) {
  const answered = correct + wrong;
  const safeAnswered = Math.max(1, answered);
  const correctWidth = Math.min(50, (correct / safeAnswered) * 50);
  const wrongWidth = Math.min(50, (wrong / safeAnswered) * 50);

  return (
    <div
      role="img"
      aria-label={
        answered === 0
          ? "Nenhuma questão respondida"
          : wrong + " erros e " + correct + " acertos em " + total + " questões disponíveis"
      }
    >
      <div
        style={{
          position: "relative",
          height: 9,
          overflow: "hidden",
          borderRadius: 5,
          background: "var(--primary-soft)",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 50 - wrongWidth + "%",
            width: wrongWidth + "%",
            background: "var(--danger)",
            transition: "width 180ms ease, left 180ms ease",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: "50%",
            width: correctWidth + "%",
            background: "var(--primary)",
            transition: "width 180ms ease",
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: "50%",
            width: 1,
            background: "var(--surface)",
          }}
        />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5, fontSize: 10 }}>
        <span style={{ color: "var(--danger)", fontWeight: 700 }}>← {wrong} erro(s)</span>
        <span style={{ color: "var(--primary)", fontWeight: 700 }}>{correct} acerto(s) →</span>
      </div>
    </div>
  );
}
