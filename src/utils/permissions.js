// Mirror of backend/src/utils/permissions.js. It only decides which buttons to show;
// the server enforces the real rules, so hiding a button is never the security.
const ALL = ["admin", "manager", "viewer"];
const PERMISSIONS = {
  "dashboard.view": ALL,
  "employees.view": ALL,
  "employees.viewDetails": ["admin", "manager"],
  "employees.manage": ["admin"],
  "roles.assign": ["admin"],
  "settings.manage": ["admin"],
  "projects.view": ALL,
  "projects.manage": ["admin", "manager"],
  "tasks.view": ALL,
  "tasks.assign": ["admin", "manager"],
};
export const can = (role, action) => (PERMISSIONS[action] || []).includes(role);

// Which dashboard layout each role gets (admin: DORA style, manager: ClearTrack style, viewer: Insights style)
export const LAYOUT_BY_ROLE = { admin: "light", manager: "dark", viewer: "rail" };