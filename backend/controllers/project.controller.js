
const mongoose = require("mongoose");
const projectSchema = require("../models/project.model");

// Get individual project details
const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID"
      });
    }

    // Get Project model from the current tenant database
    const Project = req.getModel("Project", projectSchema);

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found in this tenant"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project details fetched successfully",
      data: project
    });

  } catch (error) {
    console.error("Get project error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch project details"
    });
  }
};

module.exports = { getProjectById };
