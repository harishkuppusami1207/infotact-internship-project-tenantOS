// Run with: mongosh "mongodb://127.0.0.1:27017" --file database/seed.js
const master = db.getSiblingDB("tenant_master");

master.createCollection("companies");   // ignored if it already exists
// The app may already have made these indexes under another name, so check by field
[["subdomain", "unique_subdomain"], ["databaseName", "unique_database_name"]].forEach(([field, name]) => {
  if (!master.companies.getIndexes().some((i) => i.key[field])) {
    master.companies.createIndex({ [field]: 1 }, { unique: true, name });
  }
});

const companies = [
  {
    companyName: "ABC Technologies", subdomain: "abc", databaseName: "tenant_abc", status: "active",
    branding: { primaryColor: "#0f766e", logoUrl: "/static/logos/abc.svg", tagline: "Build smarter" },
  },
  {
    companyName: "XYZ Technologies", subdomain: "xyz", databaseName: "tenant_xyz", status: "active",
    branding: { primaryColor: "#c2410c", logoUrl: "/static/logos/xyz.svg", tagline: "Move faster" },
  },
];

companies.forEach((c) => {
  master.companies.updateOne({ subdomain: c.subdomain }, { $setOnInsert: c }, { upsert: true });
  master.companies.updateOne({ subdomain: c.subdomain, branding: { $exists: false } }, { $set: { branding: c.branding } });
});

print("Seed complete. Companies in master DB:");
printjson(master.companies.find({}, { _id: 0 }).toArray());

