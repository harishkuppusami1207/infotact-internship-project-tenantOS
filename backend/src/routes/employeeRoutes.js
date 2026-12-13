import { Router } from "express";
import resolveTenant from "../middleware/resolveTenant.js";
import authenticate from "../middleware/authenticate.js";
import { getTenantModels } from "../db/tenantConnection.js";

const router = Router();

// GET /api/employees   (the company's own users; never includes password hashes)
router.get("/", resolveTenant, authenticate, async (req, res, next) => {
  try {
    const { User } = getTenantModels(req.tenant.databaseName);
    const users = await User.find().select("name email role status createdAt").sort({ name: 1 }).lean();

    res.json({
      success: true,
      employees: users.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        status: u.status,
        joinedAt: u.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
