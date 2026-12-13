import mongoose from "mongoose";
import userSchema from "../models/tenant/userSchema.js";
import projectSchema from "../models/tenant/projectSchema.js";
import taskSchema from "../models/tenant/taskSchema.js";
import activitySchema from "../models/tenant/activitySchema.js";

// Returns models that are bound to ONE tenant's database.
// useDb() reuses the same MongoDB connection but points at another database,
// so a query made with these models can only ever touch that tenant's data.
// (Week 2 will replace this with full per-tenant connection pooling.)
export function getTenantModels(databaseName) {
  if (!/^tenant_[a-z0-9_]+$/.test(databaseName)) {
    throw new Error("Invalid tenant database name");
  }
  const conn = mongoose.connection.useDb(databaseName, { useCache: true });

  return {
    User: conn.models.User || conn.model("User", userSchema, "users"),
    Project: conn.models.Project || conn.model("Project", projectSchema, "projects"),
    Task: conn.models.Task || conn.model("Task", taskSchema, "tasks"),
    Activity: conn.models.Activity || conn.model("Activity", activitySchema, "activities"),
  };
}
