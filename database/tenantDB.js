// backend/config/tenantDB.js
// Tenant database connection + connection pooling for TenantOS.
//
// How pooling works here:
//   * ONE Mongoose connection (one MongoDB connection pool) is opened to the server.
//   * Every company database is a lightweight handle on that same pool, made with
//     connection.useDb(name, { useCache: true }). Adding companies never opens
//     extra pools, so 100 tenants still use only `maxPoolSize` sockets.
//   * Handles are cached, so asking for "tenant_abc" twice returns the same object
//     (and the models registered on it).

const mongoose = require("mongoose");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
const MASTER_DB_NAME = process.env.MASTER_DB_NAME || "tenant_master";
const MAX_POOL_SIZE = Number(process.env.MONGO_MAX_POOL_SIZE) || 20;

// Only allow safe database names (stops a bad value in the master DB from
// pointing a request at some other database such as "admin").
const TENANT_DB_NAME_PATTERN = /^tenant_[a-z0-9_]+$/;

let masterConnection = null;
let masterConnecting = null;
const openedTenantDbs = new Set();

// ---------- Master connection ----------

async function connectMaster() {
  if (masterConnection) return masterConnection;
  if (masterConnecting) return masterConnecting;

  masterConnecting = mongoose
    .createConnection(MONGO_URI, {
      dbName: MASTER_DB_NAME,
      maxPoolSize: MAX_POOL_SIZE,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 5000,
    })
    .asPromise()
    .then((conn) => {
      masterConnection = conn;
      conn.on("error", (err) => console.error("[tenantDB] MongoDB error:", err.message));
      conn.on("disconnected", () => console.warn("[tenantDB] MongoDB disconnected"));
      console.log(`[tenantDB] Connected. Master DB: ${MASTER_DB_NAME}, pool size: ${MAX_POOL_SIZE}`);
      return conn;
    })
    .finally(() => {
      masterConnecting = null;
    });

  return masterConnecting;
}

function getMasterConnection() {
  if (!masterConnection) {
    throw new Error("Master DB not connected. Call connectMaster() when the server starts.");
  }
  return masterConnection;
}

// ---------- Master model: companies ----------

const companySchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true },
    subdomain: { type: String, required: true, unique: true, lowercase: true, trim: true },
    databaseName: { type: String, required: true, unique: true, trim: true },
    status: { type: String, enum: ["active", "inactive", "suspended"], default: "active" },
    branding: {
      primaryColor: { type: String },
      logoUrl: { type: String },
      tagline: { type: String },
    },
  },
  { collection: "companies", versionKey: false }
);

function getCompanyModel() {
  const conn = getMasterConnection();
  return conn.models.Company || conn.model("Company", companySchema);
}

// ---------- Tenant connections ----------

function getTenantConnection(databaseName) {
  if (!TENANT_DB_NAME_PATTERN.test(String(databaseName || ""))) {
    throw new Error(`Invalid tenant database name: "${databaseName}"`);
  }
  const conn = getMasterConnection().useDb(databaseName, { useCache: true });
  openedTenantDbs.add(databaseName);
  return conn;
}

// Register (or reuse) a model on a tenant connection.
//   const User = getTenantModel(req.tenantDb, "User", userSchema);
function getTenantModel(tenantConn, modelName, schema) {
  return tenantConn.models[modelName] || tenantConn.model(modelName, schema);
}

function getPoolInfo() {
  return {
    masterDatabase: MASTER_DB_NAME,
    maxPoolSize: MAX_POOL_SIZE,
    tenantDatabasesInUse: [...openedTenantDbs],
  };
}

async function closeAllConnections() {
  if (masterConnection) {
    await masterConnection.close();
    masterConnection = null;
    openedTenantDbs.clear();
    console.log("[tenantDB] All connections closed");
  }
}

module.exports = {
  connectMaster,
  getMasterConnection,
  getCompanyModel,
  getTenantConnection,
  getTenantModel,
  getPoolInfo,
  closeAllConnections,
};
