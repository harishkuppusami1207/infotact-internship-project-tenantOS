import { Router } from "express";
import bcrypt from "bcryptjs";
import resolveTenant from "../middleware/resolveTenant.js";
import authenticate from "../middleware/authenticate.js";
import requirePermission from "../middleware/requirePermission.js";
import { getTenantModels } from "../db/tenantConnection.js";
import { can } from "../utils/permissions.js";
import { logActivity } from "../utils/activity.js";
import { wrap, fail, pick } from "../utils/http.js";

const router = Router();
router.use(resolveTenant, authenticate);
const users = (req) => getTenantModels(req.tenant.databaseName).User;

// Never includes passwordHash. Viewers get only name and role.
const view = (u, detailed) => ({
  id: u._id, name: u.name, role: u.role,
  ...(detailed && { email: u.email, status: u.status, joinedAt: u.createdAt }),
});
const forbidden = (res) => fail(res, 403, "FORBIDDEN", "You do not have permission for this action.");
const invalid = (res, message) => fail(res, 400, "INVALID_INPUT", message);

router.get("/", requirePermission("employees.view"), wrap(async (req, res) => {
  const list = await users(req).find().sort({ name: 1 }).lean();
  res.json({ success: true, employees: list.map((u) => view(u, can(req.auth.role, "employees.viewDetails"))) });
}));

router.post("/", requirePermission("employees.manage"), wrap(async (req, res) => {
  const { name, email, password, role = "viewer" } = pick(req.body, ["name", "email", "password", "role"]);
  if (role !== "viewer" && !can(req.auth.role, "roles.assign")) return forbidden(res);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "")) return invalid(res, "Enter a valid email.");
  if (typeof password !== "string" || password.length < 8 || password.length > 72) {
    return invalid(res, "Password must be 8 to 72 characters.");
  }
  await users(req).init(); // makes sure the unique email index exists
  const user = await users(req).create({ name, email, role, passwordHash: await bcrypt.hash(password, 10) });
  await logActivity(req, `Added employee ${user.name}`);
  res.status(201).json({ success: true, employee: view(user, true) });
}));

router.patch("/:id", requirePermission("employees.manage"), wrap(async (req, res) => {
  const user = await users(req).findById(req.params.id);
  if (!user) return fail(res, 404, "NOT_FOUND", "Employee not found.");
  const changes = pick(req.body, ["name", "role", "status"]);
  const changesAccess = ["role", "status"].some((k) => changes[k] !== undefined && changes[k] !== user[k]);
  if (!can(req.auth.role, "roles.assign") &&
      (user.role !== "viewer" || (changes.role && changes.role !== "viewer"))) return forbidden(res);
  if (String(user._id) === req.auth.userId && changesAccess) {
    return invalid(res, "You cannot change your own role or status.");
  }
  user.set(changes);
  await user.save();
  await logActivity(req, `Updated employee ${user.name}`);
  res.json({ success: true, employee: view(user, true) });
}));

router.delete("/:id", requirePermission("employees.delete"), wrap(async (req, res) => {
  if (req.params.id === req.auth.userId) return invalid(res, "You cannot delete your own account.");
  const user = await users(req).findByIdAndDelete(req.params.id);
  if (!user) return fail(res, 404, "NOT_FOUND", "Employee not found.");
  await logActivity(req, `Removed employee ${user.name}`);
  res.json({ success: true });
}));

export default router;
