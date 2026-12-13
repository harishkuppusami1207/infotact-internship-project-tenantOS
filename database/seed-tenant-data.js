// Temporary DEMO data for each company's own database.
// Run AFTER seed.js:
//   mongosh "mongodb://127.0.0.1:27017" --file database/seed-tenant-data.js
//
// WARNING: this deletes and re-creates users, projects, tasks and activities
// inside tenant_abc and tenant_xyz. Use only for demo data.
//
// Every demo user has the password:  Password@123   (stored as a bcrypt hash)

const PASSWORD_HASH = "$2a$10$P7gcv8hTy4.PgD/rjPNeUes7aV00DtHV.tTS14QerpDR1Bkl652.e";

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;
const inDays = (n) => new Date(Date.now() + n * DAY);
const hoursAgo = (n) => new Date(Date.now() - n * HOUR);

function seedTenant(dbName, data) {
  const t = db.getSiblingDB(dbName);

  ["users", "projects", "tasks", "activities"].forEach((c) => t[c].deleteMany({}));

  t.users.createIndex({ email: 1 }, { unique: true, name: "unique_email" });

  t.users.insertMany(
    data.users.map((u) => ({ ...u, passwordHash: PASSWORD_HASH, status: "active", createdAt: new Date() }))
  );
  t.projects.insertMany(data.projects);
  t.tasks.insertMany(data.tasks);
  t.activities.insertMany(data.activities);

  print(
    dbName + ": users=" + t.users.countDocuments() +
    ", projects=" + t.projects.countDocuments() +
    ", tasks=" + t.tasks.countDocuments() +
    ", activities=" + t.activities.countDocuments()
  );
}

// Safety check: the master database must already know both companies
const known = db.getSiblingDB("tenant_master").companies.countDocuments({ subdomain: { $in: ["abc", "xyz"] } });
if (known < 2) {
  print("Run database/seed.js first (companies abc and xyz are missing).");
} else {
  // ---------------- ABC Technologies ----------------
  seedTenant("tenant_abc", {
    users: [
      { name: "Arun Kumar", email: "admin@abc.com", role: "admin" },
      { name: "Priya Nair", email: "manager@abc.com", role: "manager" },
      { name: "Karthik Raj", email: "viewer@abc.com", role: "viewer" },
    ],
    projects: [
      { name: "Website Redesign", status: "active", progress: 70, owner: "Priya Nair", dueDate: inDays(20) },
      { name: "Mobile App v2", status: "active", progress: 35, owner: "Arun Kumar", dueDate: inDays(55) },
      { name: "Cloud Migration", status: "active", progress: 90, owner: "Karthik Raj", dueDate: inDays(7) },
      { name: "Internal Wiki", status: "completed", progress: 100, owner: "Priya Nair", dueDate: inDays(-12) },
    ],
    tasks: [
      { title: "Design new homepage", status: "in_progress", priority: "high", assignee: "Priya Nair", dueDate: inDays(3) },
      { title: "Fix login page bug", status: "todo", priority: "high", assignee: "Karthik Raj", dueDate: inDays(1) },
      { title: "Write API documentation", status: "todo", priority: "medium", assignee: "Arun Kumar", dueDate: inDays(9) },
      { title: "Set up staging server", status: "in_progress", priority: "medium", assignee: "Karthik Raj", dueDate: inDays(5) },
      { title: "Review pull requests", status: "todo", priority: "low", assignee: "Priya Nair", dueDate: inDays(4) },
      { title: "Migrate user database", status: "done", priority: "high", assignee: "Arun Kumar", dueDate: inDays(-3) },
      { title: "Update brand colours", status: "done", priority: "low", assignee: "Priya Nair", dueDate: inDays(-6) },
      { title: "Publish release notes", status: "done", priority: "medium", assignee: "Karthik Raj", dueDate: inDays(-9) },
    ],
    activities: [
      { message: "Completed task 'Migrate user database'", userName: "Arun Kumar", createdAt: hoursAgo(2) },
      { message: "Created project 'Mobile App v2'", userName: "Arun Kumar", createdAt: hoursAgo(9) },
      { message: "Commented on 'Design new homepage'", userName: "Priya Nair", createdAt: hoursAgo(20) },
      { message: "Moved 'Set up staging server' to In progress", userName: "Karthik Raj", createdAt: hoursAgo(30) },
      { message: "Completed task 'Update brand colours'", userName: "Priya Nair", createdAt: hoursAgo(52) },
      { message: "Invited Karthik Raj to the workspace", userName: "Arun Kumar", createdAt: hoursAgo(96) },
    ],
  });

  // ---------------- XYZ Technologies ----------------
  seedTenant("tenant_xyz", {
    users: [
      { name: "Meena Iyer", email: "admin@xyz.com", role: "admin" },
      { name: "Suresh Babu", email: "manager@xyz.com", role: "manager" },
      { name: "Divya Menon", email: "viewer@xyz.com", role: "viewer" },
    ],
    projects: [
      { name: "ERP Rollout", status: "active", progress: 45, owner: "Suresh Babu", dueDate: inDays(40) },
      { name: "Data Warehouse", status: "planning", progress: 10, owner: "Meena Iyer", dueDate: inDays(90) },
      { name: "Customer Portal", status: "on_hold", progress: 55, owner: "Divya Menon", dueDate: inDays(30) },
    ],
    tasks: [
      { title: "Collect ERP requirements", status: "done", priority: "high", assignee: "Suresh Babu", dueDate: inDays(-10) },
      { title: "Vendor demo session", status: "in_progress", priority: "medium", assignee: "Suresh Babu", dueDate: inDays(2) },
      { title: "Draft data model", status: "todo", priority: "high", assignee: "Meena Iyer", dueDate: inDays(6) },
      { title: "Security review", status: "todo", priority: "high", assignee: "Divya Menon", dueDate: inDays(8) },
      { title: "Prepare training plan", status: "todo", priority: "low", assignee: "Divya Menon", dueDate: inDays(15) },
      { title: "Approve Q1 budget", status: "done", priority: "medium", assignee: "Meena Iyer", dueDate: inDays(-4) },
    ],
    activities: [
      { message: "Put 'Customer Portal' on hold", userName: "Meena Iyer", createdAt: hoursAgo(5) },
      { message: "Completed task 'Approve Q1 budget'", userName: "Meena Iyer", createdAt: hoursAgo(14) },
      { message: "Scheduled 'Vendor demo session'", userName: "Suresh Babu", createdAt: hoursAgo(28) },
      { message: "Created project 'Data Warehouse'", userName: "Meena Iyer", createdAt: hoursAgo(70) },
    ],
  });

  print("");
  print("Demo logins (password for all: Password@123)");
  print("  abc: admin@abc.com, manager@abc.com, viewer@abc.com");
  print("  xyz: admin@xyz.com, manager@xyz.com, viewer@xyz.com");
}
