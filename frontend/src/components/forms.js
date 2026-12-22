import { PROJECT_STATUS, TASK_STATUS, cap } from "../utils/format";

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const people = (names) => opts([["", "Unassigned"], ...names.map((n) => [n, n])]);
const simple = (list) => opts(list.map((v) => [v, cap(v)]));

export const projectFields = (names) => [
  { name: "name", label: "Name", required: true },
  { name: "status", label: "Status", options: opts(Object.entries(PROJECT_STATUS)) },
  { name: "progress", label: "Progress %", type: "number", min: 0, max: 100 },
  { name: "owner", label: "Project manager", options: people(names) },
  { name: "dueDate", label: "Due date", type: "date" },
];

export const taskFields = (names) => [
  { name: "title", label: "Title", required: true },
  { name: "priority", label: "Priority", options: simple(["low", "medium", "high"]) },
  { name: "assignee", label: "Assignee", options: people(names) },
  { name: "dueDate", label: "Due date", type: "date" },
];

export const taskStatusOptions = opts(Object.entries(TASK_STATUS));

export const employeeFields = ({ isNew, canAssignRole }) => [
  { name: "name", label: "Name", required: true },
  ...(isNew ? [
    { name: "email", label: "Email", type: "email", required: true },
    { name: "password", label: "Temporary password", type: "password", minLength: 8, required: true },
  ] : []),
  ...(canAssignRole ? [{ name: "role", label: "Role", options: simple(["viewer", "manager", "admin"]) }] : []),
  ...(isNew ? [] : [{ name: "status", label: "Status", options: simple(["active", "disabled"]) }]),
];
