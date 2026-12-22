// Mirror of backend/src/utils/permissions.js. Only decides which buttons show; the server enforces.
const ALL = ["admin", "manager", "viewer"];
const PERMISSIONS = {
  "dashboard.view": ALL,
  "employees.view": ALL,
  "employees.viewDetails": ["admin", "manager"],
  "employees.manage": ["admin", "manager"], // managers: viewer accounts only
  "roles.assign": ["admin"],
  "employees.delete": ["admin"],
  "settings.manage": ["admin"],
  "projects.view": ALL,
  "projects.manage": ["admin", "manager"],
  "tasks.view": ALL,
  "tasks.assign": ["admin", "manager"],
};
export const can = (role, action) => (PERMISSIONS[action] || []).includes(role);
// Which dashboard layout each role gets (admin: DORA style, manager: ClearTrack style, viewer: Insights style)
export const LAYOUT_BY_ROLE = { admin: "light", manager: "dark", viewer: "rail" };