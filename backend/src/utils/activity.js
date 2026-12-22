import { getTenantModels } from "../db/tenantConnection.js";

// Shows real actions under "Recent activity" on the dashboard
export function logActivity(req, message) {
  const { Activity } = getTenantModels(req.tenant.databaseName);
  return Activity.create({ message, userName: req.auth.name });
}
