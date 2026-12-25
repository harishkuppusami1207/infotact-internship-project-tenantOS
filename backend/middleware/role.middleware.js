
const ROLE_PERMISSIONS = {
  Admin: [
    "projects:read",
    "projects:write",
    "users:manage"
  ],

  Manager: [
    "projects:read",
    "projects:write"
  ],

  Viewer: [
    "projects:read"
  ]
};

const authorize = (requiredPermission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    const userPermissions = ROLE_PERMISSIONS[req.user.role] || [];

    if (!userPermissions.includes(requiredPermission)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource"
      });
    }

    next();
  };
};

module.exports = { authorize, ROLE_PERMISSIONS };

