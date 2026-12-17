const express = require("express");

const router = express.Router();

// Dashboard Overview API
router.get("/overview", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Dashboard data fetched successfully",
    data: {
      totalEmployees: 0,
      totalProjects: 0,
            pendingTasks: 0

    }
  });
});

module.exports = router;