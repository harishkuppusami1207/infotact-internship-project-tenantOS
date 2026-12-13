const COLORS = { done: "#4f3be8", in_progress: "#c9a6f5", todo: "#1f1f2e" };
const LABELS = { done: "Done", in_progress: "In progress", todo: "To do" };

// Donut made with a CSS conic-gradient. The centre shows how much is done.
export default function TaskDonut({ tasksByStatus }) {
  const count = Object.fromEntries(tasksByStatus.map((t) => [t.status, t.count]));
  const total = (count.done || 0) + (count.in_progress || 0) + (count.todo || 0);

  const donePct = total ? (count.done / total) * 100 : 0;
  const progPct = total ? (count.in_progress / total) * 100 : 0;

  const gradient = total
    ? `conic-gradient(${COLORS.done} 0 ${donePct}%, ${COLORS.in_progress} ${donePct}% ${donePct + progPct}%, ${COLORS.todo} ${donePct + progPct}% 100%)`
    : "#e8e8f0";

  return (
    <div className="donut-wrap">
      <ul className="legend">
        {["done", "in_progress", "todo"].map((s) => (
          <li key={s}>
            <span className="legend-dot" style={{ background: COLORS[s] }} />
            {LABELS[s]} <b>{count[s] || 0}</b>
          </li>
        ))}
      </ul>
      <div className="donut" style={{ background: gradient }}>
        <div className="donut-hole">{Math.round(donePct)}%</div>
      </div>
    </div>
  );
}
