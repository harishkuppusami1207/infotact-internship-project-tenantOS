import { Router } from "express";
import resolveTenant from "../middleware/resolveTenant.js";
import authenticate from "../middleware/authenticate.js";
import requirePermission from "../middleware/requirePermission.js";
import { getTenantModels } from "../db/tenantConnection.js";
import { logActivity } from "../utils/activity.js";
import { wrap, fail, pick } from "../utils/http.js";

export default function crudRouter({ model, key, label, title, fields, view, manage }) {
  const router = Router();
  router.use(resolveTenant, authenticate);
  const Model = (req) => getTenantModels(req.tenant.databaseName)[model];
  const out = ({ _id, __v, ...rest }) => ({ id: _id, ...rest });
  const missing = (res) => fail(res, 404, "NOT_FOUND", `${model} not found.`);

  router.get("/", requirePermission(view), wrap(async (req, res) => {
    const list = await Model(req).find().sort({ dueDate: 1 }).lean();
    res.json({ success: true, [key]: list.map(out) });
  }));

  router.post("/", requirePermission(manage), wrap(async (req, res) => {
    const doc = await Model(req).create(pick(req.body, fields));
    await logActivity(req, `Created ${label} "${doc[title]}"`);
    res.status(201).json({ success: true, [label]: out(doc.toObject()) });
  }));

  router.patch("/:id", requirePermission(manage), wrap(async (req, res) => {
    const doc = await Model(req).findById(req.params.id);
    if (!doc) return missing(res);
    doc.set(pick(req.body, fields));
    await doc.save();
    await logActivity(req, `Updated ${label} "${doc[title]}"`);
    res.json({ success: true, [label]: out(doc.toObject()) });
  }));

  router.delete("/:id", requirePermission(manage), wrap(async (req, res) => {
    const doc = await Model(req).findByIdAndDelete(req.params.id);
    if (!doc) return missing(res);
    await logActivity(req, `Deleted ${label} "${doc[title]}"`);
    res.json({ success: true });
  }));

  return router;
}
