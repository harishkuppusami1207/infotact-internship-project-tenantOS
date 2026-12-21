
const express = require("express");

const router = express.Router();

// Dashboard Overview API
router.get("/overview", async (req, res) => {
  try {
    // Tenant database selected by tenant.middleware.js
    const tenantDb = req.tenantDb;

    if (!tenantDb || !req.tenant) {
      return res.status(400).json({
        success: false,
        message: "Tenant database is not available"
      });
    }

    // Return tenant-specific database information
    res.status(200).json({
      success: true,
      message: "Dashboard data fetched successfully",
      tenant: {
        companyName: req.tenant.companyName,
        subdomain: req.tenant.subdomain,
        databaseName: req.tenant.databaseName
      },
      data: {
        totalEmployees: 0,
        totalProjects: 0,
        pendingTasks: 0
      }
    });

  } catch (error) {
    console.error("Dashboard error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard data"
    });
  }
});

module.exports = router;
