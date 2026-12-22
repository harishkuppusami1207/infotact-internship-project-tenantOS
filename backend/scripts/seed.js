// Adds demo data only where it is missing. It never deletes or overwrites anything.
import "dotenv/config";
import { pathToFileURL } from "node:url";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Company from "../src/models/Company.js";
import { getTenantModels } from "../src/db/tenantConnection.js";

const day = (n) => new Date(Date.now() + n * 864e5);
const DEMO = {
  abc: {
    companyName: "ABC Technologies", color: "#0f766e", tagline: "Build smarter",
    people: ["Arun Kumar", "Priya Sharma", "Karthik Raja"],
    projects: ["Website Redesign", "Mobile App", "Payroll Portal", "Data Migration"], tasks: 8, activities: 6,
  },
  xyz: {
    companyName: "XYZ Technologies", color: "#c2410c", tagline: "Move faster",
    people: ["Meena Iyer", "Rahul Verma", "Divya Nair"],
    projects: ["Inventory System", "CRM Upgrade", "Support Desk"], tasks: 6, activities: 4,
  },
};
const ROLES = ["admin", "manager", "viewer"];
const STATUS = ["active", "planning", "completed", "on_hold"];

export async function seed(dbName = (sub) => `tenant_${sub}`) {
  const passwordHash = await bcrypt.hash("Password@123", 10);
  for (const [sub, c] of Object.entries(DEMO)) {
    const branding = { primaryColor: c.color, logoUrl: `/static/logos/${sub}.svg`, tagline: c.tagline };
    await Company.updateOne(
      { subdomain: sub },
      { $setOnInsert: { companyName: c.companyName, databaseName: dbName(sub), status: "active", branding } },
      { upsert: true }
    );
    await Company.updateOne({ subdomain: sub, "branding.primaryColor": { $exists: false } }, { $set: { branding } });
    // An existing company keeps its own database name
    const { databaseName } = await Company.findOne({ subdomain: sub }).lean();
    const { User, Project, Task, Activity } = getTenantModels(databaseName);
    await User.init();
    for (const [i, name] of c.people.entries()) {
      const email = `${ROLES[i]}@${sub}.com`;
      await User.updateOne({ email }, { $setOnInsert: { name, email, passwordHash, role: ROLES[i] } }, { upsert: true });
    }
    const fill = async (Model, rows) => {
      if ((await Model.countDocuments()) === 0) await Model.insertMany(rows);
    };
    await fill(Project, c.projects.map((name, i) => ({
      name, status: STATUS[i], progress: [65, 10, 100, 40][i], owner: c.people[1], dueDate: day(10 + i * 9),
    })));
    await fill(Task, Array.from({ length: c.tasks }, (_, i) => ({
      title: `${c.projects[i % c.projects.length]}: task ${i + 1}`,
      status: ["in_progress", "todo", "done"][i % 3], priority: ["high", "medium", "low"][i % 3],
      assignee: c.people[i % 3], dueDate: day(i + 1),
    })));
    await fill(Activity, Array.from({ length: c.activities }, (_, i) => ({
      message: `Updated ${c.projects[i % c.projects.length]}`, userName: c.people[i % 3], createdAt: day(-i),
    })));
    console.log(`Checked ${c.companyName} -> ${databaseName}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/tenant_master");
  await seed();
  await mongoose.disconnect();
}
