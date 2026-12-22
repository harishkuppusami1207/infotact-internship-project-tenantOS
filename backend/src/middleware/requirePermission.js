import { can } from "../utils/permissions.js";
import { fail } from "../utils/http.js";

// Use after authenticate
export default (action) => (req, res, next) =>
  can(req.auth.role, action) ? next() : fail(res, 403, "FORBIDDEN", "You do not have permission for this action.");
