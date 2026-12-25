
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const extractSubdomain = require("./middleware/subdomain.middleware");
const tenantMiddleware = require("./middleware/tenant.middleware");

const authRoutes = require("./routes/auth.routes");
const dashboardRoutes = require("./routes/dashboard.routes")
const tenantRoutes = require("./routes/tenant.routes");
const projectRoutes = require("./routes/project.routes");


const { connectMaster, closeAllConnections } = require("./config/tenantDB");

const app = express();

// Basic middleware
app.use(cors());
app.use(express.json());
app.use(extractSubdomain);

// Health check route (does not require tenant)
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "TenantOS Backend is running!",
    hostname: req.hostname,
    subdomain: req.subdomain
  });
});

// Tenant middleware: resolve company and select its database
app.use("/api/auth", tenantMiddleware, authRoutes);
app.use("/api/dashboard", tenantMiddleware, dashboardRoutes);
app.use("/api/tenant",tenantMiddleware, tenantRoutes); // Tenant routes (branding, etc.)
app.use("/api/projects", tenantMiddleware, projectRoutes); // Project routes


// Start server only after Master DB connects
const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectMaster();

    app.listen(PORT, () => {
      console.log(`TenantOS server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();

// Graceful shutdown
process.on("SIGINT", async () => {
  await closeAllConnections();
  process.exit(0);
});
