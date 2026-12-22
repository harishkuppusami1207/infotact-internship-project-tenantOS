
const express = require("express");
const router = express.Router();

// GET tenant branding settings
router.get("/branding", (req, res) => {
  try {
    if (!req.tenant) {
      return res.status(400).json({
        success: false,
        message: "Tenant information not available"
      });
    }

    res.status(200).json({
      success: true,
      message: "Tenant branding fetched successfully",
      data: {
        companyName: req.tenant.companyName,
        subdomain: req.tenant.subdomain,
        branding: {
          primaryColor: req.tenant.branding.primaryColor || null,
          logoUrl: req.tenant.branding.logoUrl || null,
          tagline: req.tenant.branding.tagline || null
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch tenant branding"
    });
  }
});

module.exports = router;
