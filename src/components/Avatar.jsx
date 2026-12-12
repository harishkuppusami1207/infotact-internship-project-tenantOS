const COLORS = ["#6d5dfc", "#f59e0b", "#10b981", "#ef4444", "#0ea5e9", "#a855f7"];

export function initials(name = "") {
  return name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
}

// Round avatar with initials. The colour is picked from the name, so it stays the same.
export default function Avatar({ name = "", size = 32 }) {
  const index = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % COLORS.length;
  return (
    <span className="avatar" style={{ width: size, height: size, background: COLORS[index], fontSize: size * 0.38 }}>
      {initials(name)}
    </span>
  );
}
