// TenantOS database audit (read-only)
// Run: mongosh "mongodb://127.0.0.1:27017" --file database/audit-tenant-database.js
// Checks master mappings, required collections, and important unique indexes.

const master = db.getSiblingDB("tenant_master");
const requiredTenantCollections = ["users", "projects", "tasks", "activities"];
const companies = master.companies.find({}).toArray();
let failures = 0;

function result(ok, message) {
  print((ok ? "PASS: " : "CHECK: ") + message);
  if (!ok) failures++;
}

print("=== TenantOS database audit ===");
result(master.companies.countDocuments({}) > 0, "At least one company is registered.");

companies.forEach((company) => {
  print("\nTenant: " + company.companyName + " (" + company.subdomain + ")");
  result(/^tenant_[a-z0-9_]+$/.test(company.databaseName), "Safe database name: " + company.databaseName);
  result(["active", "inactive", "suspended"].includes(company.status), "Recognized status: " + company.status);

  const tenant = db.getSiblingDB(company.databaseName);
  const names = tenant.getCollectionNames();
  requiredTenantCollections.forEach((collection) => {
    result(names.includes(collection), company.databaseName + " has collection " + collection);
  });

  if (names.includes("users")) {
    const indexes = tenant.users.getIndexes();
    result(indexes.some((i) => i.unique && i.key.email === 1),
      company.databaseName + ".users has a unique email index");
    result(tenant.users.countDocuments({ role: { $nin: ["admin", "manager", "viewer"] } }) === 0,
      company.databaseName + " users have valid roles");
  }
});

const duplicateSubdomains = master.companies.aggregate([
  { $group: { _id: "$subdomain", count: { $sum: 1 } } },
  { $match: { count: { $gt: 1 } } }
]).toArray();
result(duplicateSubdomains.length === 0, "No duplicate tenant subdomains.");

print("\nAudit finished. Checks requiring attention: " + failures);
