// Run with: mongosh "mongodb://127.0.0.1:27017" --file database/seed.js
const master = db.getSiblingDB("tenant_master");

master.createCollection("companies");   // ignored if it already exists
master.companies.createIndex({ subdomain: 1 }, { unique: true, name: "unique_subdomain" });

const companies = [
  { companyName: "ABC Technologies", subdomain: "abc", databaseName: "tenant_abc", status: "active" },
  { companyName: "XYZ Technologies", subdomain: "xyz", databaseName: "tenant_xyz", status: "active" },
];

companies.forEach((c) => {
  master.companies.updateOne({ subdomain: c.subdomain }, { $set: c }, { upsert: true });
});

print("Seed complete. Companies in master DB:");
printjson(master.companies.find({}, { _id: 0 }).toArray());
