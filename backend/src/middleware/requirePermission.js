import { hasPermission } from "../utils/permissions.js";

export default function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        code: "UNAUTHORIZED",
        message: "Authentication required."
      });
    }

    if (!hasPermission(req.auth.role, permission)) {
      return res.status(403).json({
        success: false,
        code: "FORBIDDEN",
        message: "You do not have permission to perform this action."
      });
    }

    next();
  };
}
