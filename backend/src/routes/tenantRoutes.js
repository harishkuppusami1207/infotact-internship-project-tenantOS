import { Router } from "express";
import resolveTenant from "../middleware/resolveTenant.js";
import authenticate from "../middleware/authenticate.js";
import Company from "../models/Company.js";
import requirePermission from "../middleware/requirePermission.js";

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

const brandingOf = (companyName, b = {}) => ({
  companyName,
  primaryColor: b.primaryColor || "#2563eb",
  logoUrl: b.logoUrl || "",
  tagline: b.tagline || "",
});

// Public: the login page needs the colour and logo before anyone signs in
router.get("/branding", resolveTenant, (req, res) => {
  res.json({ success: true, branding: brandingOf(req.tenant.companyName, req.tenant.branding) });
});

// Admin only
router.patch("/settings", resolveTenant, authenticate, requirePermission("settings.manage"), async (req, res, next) => {
  try {
    const { primaryColor, tagline } = req.body || {};
    if (!/^#[0-9a-fA-F]{6}$/.test(primaryColor) || typeof tagline !== "string" || tagline.length > 80) {
      return res.status(400).json({ success: false, code: "INVALID_INPUT", message: "Check the colour and tagline." });
    }
    const company = await Company.findOneAndUpdate(
      { _id: req.tenant.id },
      { $set: { "branding.primaryColor": primaryColor, "branding.tagline": tagline } },
      { new: true }
    ).lean();
    res.json({ success: true, branding: brandingOf(company.companyName, company.branding) });
  } catch (err) {
    next(err);
  }
});

export default router;
