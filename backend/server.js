
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const extractSubdomain= require("./middlewares/subdomain.middleware")

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(extractSubdomain);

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
