import express from "express";
import cors from "cors";
import tenantRoutes from "./routes/tenantRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";

const app = express();
const BASE = process.env.BASE_DOMAIN || "localhost";

// Allow the React app on any company subdomain (any port)
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true); // curl, Postman
      try {
        const host = new URL(origin).hostname;
        if (host === BASE || host.endsWith(`.${BASE}`)) return callback(null, true);
      } catch {}
      callback(new Error("Not allowed by CORS"));
    },
  })
);

app.use(express.json({ limit: "10kb" }));

// Health check: works on any host, no tenant needed
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/tenant", tenantRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);

// Unknown routes
app.use((req, res) => {
  res.status(404).json({ success: false, code: "ROUTE_NOT_FOUND", message: "Route not found." });
});

// Errors
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, code: "INVALID_JSON", message: "Request body is not valid JSON." });
  }
  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ success: false, code: "CORS_NOT_ALLOWED", message: "Origin not allowed." });
  }
  if (err.status === 400 || err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ success: false, code: "INVALID_INPUT", message: "Please check the values you entered." });
  }
  if (err.code === 11000) {
    return res.status(409).json({ success: false, code: "DUPLICATE", message: "That record already exists." });
  }
  console.error(err);
  res.status(500).json({ success: false, code: "SERVER_ERROR", message: "Something went wrong." });
});

export default app;
