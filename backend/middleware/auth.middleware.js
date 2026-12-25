
const jwt = require("jsonwebtoken");
const userSchema = require("../models/user.model");

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required"
      });
    }

    const token = authHeader.split(" ")[1];

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "JWT configuration is missing"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Ensure token belongs to the current tenant
    if (
      decoded.tenantId !== req.tenant.id ||
      decoded.subdomain !== req.tenant.subdomain
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied for this tenant"
      });
    }

    const User = req.getModel("User", userSchema);

    const user = await User.findById(decoded.sub);

    if (!user || user.status !== "active") {
      return res.status(401).json({
        success: false,
        message: "User not found or inactive"
      });
    }

    req.user = user;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token"
    });
  }
};

module.exports = authenticate;

