export const cap = (s = "") => s.charAt(0).toUpperCase() + s.slice(1);
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" }) : "-");
export const fmtShort = (d) => (d ? new Date(d).toLocaleDateString(undefined, { day: "2-digit", month: "short" }) : "-");
export const fmtDateTime = (d) => new Date(d).toLocaleString(undefined, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
export const toInputDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");

export const TASK_STATUS = { todo: "To do", in_progress: "In progress", done: "Completed" };
export const PROJECT_STATUS = { planning: "Planning", active: "On progress", completed: "Completed", on_hold: "On hold" };

const DAY = 864e5;

// Tasks due per week: 2 weeks back to 5 weeks ahead (8 points)
export function weeklyWorkload(tasks, now = new Date()) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - start.getDay() - 14); // Sunday two weeks ago
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const from = new Date(start.getTime() + i * 7 * DAY);
    return { from, label: fmtShort(from), value: 0 };
  });
  tasks.forEach((t) => {
    if (!t.dueDate) return;
    const idx = Math.floor((new Date(t.dueDate) - start) / (7 * DAY));
    if (idx >= 0 && idx < weeks.length) weeks[idx].value += 1;
  });
  return weeks;
}

export function taskFacts(tasks, now = new Date()) {
  const open = tasks.filter((t) => t.status !== "done");
  const dueSoon = open.filter((t) => t.dueDate && new Date(t.dueDate) - now <= 7 * DAY && new Date(t.dueDate) >= now).length;
  const overdue = open.filter((t) => t.dueDate && new Date(t.dueDate) < now).length;
  return { dueSoon, overdue };
}