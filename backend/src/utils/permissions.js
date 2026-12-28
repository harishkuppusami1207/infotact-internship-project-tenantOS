const permissions = {
  admin: [
    "projects:read",
    "projects:write",
    "users:manage"
  ],
  manager: [
    "projects:read",
    "projects:write"
  ],
  viewer: [
    "projects:read"
  ]
};

export function hasPermission(role, permission) {
  const normalizedRole = String(role || "").trim().toLowerCase();
  return (permissions[normalizedRole] || []).includes(permission);
}

export default permissions;
