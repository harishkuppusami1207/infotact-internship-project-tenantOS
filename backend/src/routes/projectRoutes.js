import { Router } from "express";
import resolveTenant from "../middleware/resolveTenant.js";
import authenticate from "../middleware/authenticate.js";
import { getTenantModels } from "../db/tenantConnection.js";

const router = Router();

// GET /api/projects
router.get("/", resolveTenant, authenticate, async (req, res, next) => {
  try {
    const { Project } = getTenantModels(req.tenant.databaseName);
    const projects = await Project.find().sort({ dueDate: 1 }).lean();

    res.json({
      success: true,
      projects: projects.map((p) => ({
        id: p._id,
        name: p.name,
        status: p.status,
        progress: p.progress,
        owner: p.owner,
        dueDate: p.dueDate,
      })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
