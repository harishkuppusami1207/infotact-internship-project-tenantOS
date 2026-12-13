import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import resolveTenant from "../middleware/resolveTenant.js";
import authenticate from "../middleware/authenticate.js";
import { getTenantModels } from "../db/tenantConnection.js";

const router = Router();

// Used when the email does not exist, so the response time looks the same
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

// POST /api/auth/login
router.post("/login", resolveTenant, async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    // Only plain strings are accepted (blocks {"$ne": ""} style injection)
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({
        success: false,
        code: "INVALID_INPUT",
        message: "Email and password are required.",
      });
    }

    const { User } = getTenantModels(req.tenant.databaseName);
    const user = await User.findOne({ email: email.trim().toLowerCase() });

    const passwordOk = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);

    if (!user || user.status !== "active" || !passwordOk) {
      return res.status(401).json({
        success: false,
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      { role: user.role, tenant: req.tenant.subdomain },
      process.env.JWT_SECRET,
      { subject: String(user._id), expiresIn: process.env.JWT_EXPIRES_IN || "1h", algorithm: "HS256" }
    );

    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      tenant: { companyName: req.tenant.companyName, subdomain: req.tenant.subdomain },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me   (checks a saved token and returns the user)
router.get("/me", resolveTenant, authenticate, async (req, res, next) => {
  try {
    const { User } = getTenantModels(req.tenant.databaseName);
    const user = await User.findById(req.auth.userId).select("name email role status");

    if (!user || user.status !== "active") {
      return res.status(401).json({ success: false, code: "INVALID_TOKEN", message: "User no longer exists." });
    }

    res.json({
      success: true,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
