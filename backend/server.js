
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const extractSubdomain= require("./middleware/subdomain.middleware")
const authRoutes = require("./routes/auth.routes")
const dashboardRoutes = require("./routes/dashboard.routes")

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(extractSubdomain);

//routes
app.use("/api/auth",authRoutes)
app.use("/api/dashboard",dashboardRoutes)

// Test route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "TenantOS Backend is running!",
    hostname: req.hostname,
    subdomain: req.subdomain
  });
});

// Server port
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
  console.log(`TenantOS server running on port ${PORT}`);
});
