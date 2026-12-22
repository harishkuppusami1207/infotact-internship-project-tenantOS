import jwt from "jsonwebtoken";
import { getTenantModels } from "../db/tenantConnection.js";

// Must run AFTER resolveTenant, because it compares the token's tenant
// with the tenant of the subdomain the request came in on.
export default async function authenticate(req, res, next) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ success: false, code: "NO_TOKEN", message: "Please log in." });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch (err) {
    const code = err.name === "TokenExpiredError" ? "TOKEN_EXPIRED" : "INVALID_TOKEN";
    return res.status(401).json({ success: false, code, message: "Your session is not valid. Please log in again." });
  }

  // A token from company A must never work on company B
  if (!req.tenant || payload.tenant !== req.tenant.subdomain) {
    return res.status(403).json({
      success: false,
      code: "TENANT_MISMATCH",
      message: "This token does not belong to this company.",
    });
  }

  // Read the user each time, so disabling, deleting or demoting takes effect at once
  try {
    const { User } = getTenantModels(req.tenant.databaseName);
    const user = await User.findById(payload.sub).select("role status name").lean();
    if (!user || user.status !== "active") {
      return res.status(401).json({ success: false, code: "INVALID_TOKEN", message: "This account is no longer active." });
    }
    req.auth = { userId: payload.sub, role: user.role, name: user.name, tenant: payload.tenant };
    next();
  } catch (err) {
    next(err);
  }
}
