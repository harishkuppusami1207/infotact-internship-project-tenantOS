// Run with: mongosh "mongodb://127.0.0.1:27017" --file database/verify-tenant-data.js
["tenant_abc", "tenant_xyz"].forEach((name) => {
  const t = db.getSiblingDB(name);
  print("--- " + name + " ---");
  print("users: " + t.users.countDocuments() + ", projects: " + t.projects.countDocuments() +
        ", tasks: " + t.tasks.countDocuments() + ", activities: " + t.activities.countDocuments());
  printjson(t.users.find({}, { _id: 0, name: 1, email: 1, role: 1 }).toArray());
  printjson(t.tasks.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]).toArray());
});

// Isolation check: the ABC admin must NOT exist in the XYZ database
const leak = db.getSiblingDB("tenant_xyz").users.findOne({ email: "admin@abc.com" });
print(leak === null ? "PASS: admin@abc.com is not in tenant_xyz" : "FAIL: data leaked between tenants!");
