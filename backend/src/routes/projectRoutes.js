import { Router } from "express";
import mongoose from "mongoose";
import resolveTenant from "../middleware/resolveTenant.js";
import authenticate from "../middleware/authenticate.js";
import requirePermission from "../middleware/requirePermission.js";
import { getTenantModels } from "../db/tenantConnection.js";

const router = Router();

// GET all projects
router.get("/", resolveTenant, authenticate, requirePermission("projects:read"), async (req, res, next) => {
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

// GET individual project
router.get("/:id", resolveTenant, authenticate, requirePermission("projects:read"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const { Project } = getTenantModels(req.tenant.databaseName);
    const project = await Project.findById(req.params.id).lean();

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    res.json({
      success: true,
      project: {
        id: project._id,
        name: project.name,
        status: project.status,
        progress: project.progress,
        owner: project.owner,
        dueDate: project.dueDate,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;

