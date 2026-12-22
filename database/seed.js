// Run with: mongosh "mongodb://127.0.0.1:27017" --file database/seed.js
const master = db.getSiblingDB("tenant_master");

master.createCollection("companies");   // ignored if it already exists
master.companies.createIndex({ subdomain: 1 }, { unique: true, name: "unique_subdomain" });
master.companies.createIndex({ databaseName: 1 }, { unique: true, name: "unique_database_name" }); // Week 2: one database per company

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
  master.companies.updateOne({ subdomain: c.subdomain }, { $set: c }, { upsert: true });
});

print("Seed complete. Companies in master DB:");
printjson(master.companies.find({}, { _id: 0 }).toArray());

