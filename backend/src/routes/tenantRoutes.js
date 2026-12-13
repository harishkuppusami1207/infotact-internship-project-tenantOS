import { Router } from "express";
import resolveTenant from "../middleware/resolveTenant.js";

const router = Router();

// GET /api/tenant/resolve
router.get("/resolve", resolveTenant, (req, res) => {
  // Send only what the browser needs. Never send dbUri or databaseName.
  res.json({
    success: true,
    tenant: {
      companyName: req.tenant.companyName,
      subdomain: req.tenant.subdomain,
    },
  });
});

export default router;
