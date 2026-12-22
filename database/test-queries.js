// Run with: mongosh "mongodb://127.0.0.1:27017" --file database/test-queries.js
const master = db.getSiblingDB("tenant_master");

print("--- Indexes ---");
printjson(master.companies.getIndexes());

print("--- abc ---");
printjson(master.companies.findOne({ subdomain: "abc" }));

print("--- xyz ---");
printjson(master.companies.findOne({ subdomain: "xyz" }));

print("--- unknown (expected null) ---");
printjson(master.companies.findOne({ subdomain: "unknown" }));

print("--- duplicate insert (expected E11000 error) ---");
// Only try when the unique index exists, so a fake company can never be saved
if (!master.companies.getIndexes().some((i) => i.unique && i.key.subdomain)) {
  print("FAIL: no unique index on subdomain. Run database/seed.js first.");
} else try {
  master.companies.insertOne({ companyName: "Fake ABC", subdomain: "abc", databaseName: "tenant_fake", status: "active" });
  print("FAIL: duplicate was accepted!");
} catch (e) {
  print("PASS: duplicate blocked -> " + (e.codeName || e.code || String(e.message).slice(0, 60)));
}
