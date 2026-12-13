import { Router } from "express";
import resolveTenant from "../middleware/resolveTenant.js";
import authenticate from "../middleware/authenticate.js";
import { getTenantModels } from "../db/tenantConnection.js";

const router = Router();

// GET /api/dashboard
router.get("/", resolveTenant, authenticate, async (req, res, next) => {
  try {
    const { User, Project, Task, Activity } = getTenantModels(req.tenant.databaseName);

    const [me, team, projects, taskGroups, upcomingTasks, activities] = await Promise.all([
      User.findById(req.auth.userId).select("name email role").lean(),
      User.find({ status: "active" }).select("name role").sort({ name: 1 }).lean(),
      Project.find().sort({ dueDate: 1 }).lean(),
      Task.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Task.find({ status: { $ne: "done" } }).sort({ dueDate: 1 }).limit(5).lean(),
      Activity.find().sort({ createdAt: -1 }).limit(6).lean(),
    ]);

    // Make sure all three statuses are present, even when the count is 0
    const counts = { todo: 0, in_progress: 0, done: 0 };
    taskGroups.forEach((g) => {
      if (g._id in counts) counts[g._id] = g.count;
    });

    res.json({
      success: true,
      company: { companyName: req.tenant.companyName, subdomain: req.tenant.subdomain },
      user: me ? { name: me.name, email: me.email, role: me.role } : null,
      stats: {
        teamMembers: team.length,
        projects: projects.length,
        openTasks: counts.todo + counts.in_progress,
        completedTasks: counts.done,
      },
      team: team.map((u) => ({ id: u._id, name: u.name, role: u.role })),
      tasksByStatus: Object.entries(counts).map(([status, count]) => ({ status, count })),
      projects: projects.map((p) => ({
        id: p._id,
        name: p.name,
        status: p.status,
        progress: p.progress,
        owner: p.owner,
        dueDate: p.dueDate,
      })),
      upcomingTasks: upcomingTasks.map((t) => ({
        id: t._id,
        title: t.title,
        status: t.status,
        priority: t.priority,
        assignee: t.assignee,
        dueDate: t.dueDate,
      })),
      recentActivity: activities.map((a) => ({
        id: a._id,
        message: a.message,
        userName: a.userName,
        createdAt: a.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
