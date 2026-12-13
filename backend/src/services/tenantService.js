import Company from "../models/Company.js";

export async function findCompanyBySubdomain(subdomain) {
  return Company.findOne({ subdomain }).lean();
}

// The project document says the master DB maps subdomains to tenant connection strings.
// Our choice: store only databaseName and build the full URI here.
export function buildTenantDbUri(databaseName) {
  const base = (process.env.TENANT_DB_BASE_URI || "mongodb://127.0.0.1:27017").replace(/\/$/, "");
  return `${base}/${databaseName}`;
}
