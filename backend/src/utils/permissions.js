// Single source of truth for roles. frontend/src/utils/permissions.js mirrors it.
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
