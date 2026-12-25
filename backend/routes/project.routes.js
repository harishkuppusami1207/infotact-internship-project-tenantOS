
const express = require("express");

const router = express.Router();

const authenticate = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");

const { getProjectById } = require("../controllers/project.controller");

// Get individual project (Admin, Manager, Viewer)
router.get(
  "/:id",
  authenticate,
  authorize("projects:read"),
  getProjectById
);

module.exports = router;
