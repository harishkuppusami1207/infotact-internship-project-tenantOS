// Uses its own test databases, so your real data is never touched.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import mongoose from "mongoose";

process.env.JWT_SECRET = "test-secret-only-0123456789";
process.env.BASE_DOMAIN = "localhost";
const BASE = process.env.TEST_MONGO_BASE_URI || "mongodb://127.0.0.1:27017";
const RUN = `zztest_${process.pid}_${Date.now()}`;
const DB = (sub) => `tenant_${RUN}_${sub}`;
const MASTER = `master_${RUN}`;
const { default: app } = await import("../src/app.js");
const { seed } = await import("../scripts/seed.js");
const { getTenantModels } = await import("../src/db/tenantConnection.js");

let server;
const tokens = {};

function call(sub, path, { method = "GET", token, body, headers = {} } = {}) {
  const data = body ? JSON.stringify(body) : "";
  return new Promise((resolve, reject) => {
    const req = http.request({
      host: "127.0.0.1", port: server.address().port, path, method,
      headers: {
        Host: sub ? `${sub}.localhost` : "localhost",
        "Content-Type": "application/json", "Content-Length": Buffer.byteLength(data),
        ...(token && { Authorization: `Bearer ${token}` }), ...headers,
      },
    }, (res) => {
      let text = "";
      res.on("data", (c) => (text += c));
      res.on("end", () => resolve({ status: res.statusCode, body: JSON.parse(text) }));
    });
    req.on("error", reject);
    req.end(data);
  });
}
const login = (sub, email, password = "Password@123") =>
  call(sub, "/api/auth/login", { method: "POST", body: { email, password } });

before(async () => {
  await mongoose.connect(`${BASE}/${MASTER}`, { serverSelectionTimeoutMS: 5000 });
  await seed(DB);
  server = app.listen(0);
  for (const s of ["abc", "xyz"]) tokens[s] = (await login(s, `admin@${s}.com`)).body.token;
});

after(async () => {
  server?.close();
  for (const n of [MASTER, DB("abc"), DB("xyz")]) await mongoose.connection.useDb(n).dropDatabase();
  await mongoose.disconnect();
});

test("each subdomain resolves to its own company, without leaking database names", async () => {
  for (const [s, name] of [["abc", "ABC Technologies"], ["xyz", "XYZ Technologies"]]) {
    const r = await call(s, "/api/tenant/resolve");
    assert.equal(r.body.tenant.companyName, name);
    assert.doesNotMatch(JSON.stringify(r.body), /tenant_|mongodb/);
  }
});

test("unknown, missing, invalid and inactive tenants are rejected", async () => {
  assert.equal((await call("nobody", "/api/tenant/resolve")).status, 404);
  assert.equal((await call(null, "/api/tenant/resolve")).status, 400);
  assert.equal((await call("a.b", "/api/tenant/resolve")).status, 400);
  const companies = mongoose.connection.collection("companies");
  await companies.updateOne({ subdomain: "xyz" }, { $set: { status: "inactive" } });
  assert.equal((await call("xyz", "/api/tenant/resolve")).status, 403);
  await companies.updateOne({ subdomain: "xyz" }, { $set: { status: "active" } });
});

test("ABC and XYZ get their own branding", async () => {
  const a = (await call("abc", "/api/tenant/branding")).body.branding;
  const x = (await call("xyz", "/api/tenant/branding")).body.branding;
  assert.equal(a.primaryColor, "#0f766e");
  assert.equal(x.primaryColor, "#c2410c");
  assert.notEqual(a.logoUrl, x.logoUrl);
});

test("login works only inside the user's own company", async () => {
  assert.ok(tokens.abc && tokens.xyz);
  assert.equal((await login("xyz", "admin@abc.com")).status, 401);
  assert.equal((await login("abc", "admin@xyz.com")).status, 401);
  assert.equal((await login("abc", { $ne: "" })).status, 400);
});

test("employees, projects and dashboard return only the tenant's own data", async () => {
  for (const [s, members, projects] of [["abc", 3, 4], ["xyz", 3, 3]]) {
    const e = (await call(s, "/api/employees", { token: tokens[s] })).body.employees;
    assert.equal(e.length, members);
    assert.ok(e.every((u) => u.email.endsWith(`@${s}.com`)));
    assert.equal((await call(s, "/api/projects", { token: tokens[s] })).body.projects.length, projects);
    assert.equal((await call(s, "/api/dashboard", { token: tokens[s] })).body.company.subdomain, s);
  }
});

test("a token from one company is refused by the other", async () => {
  for (const [from, to] of [["abc", "xyz"], ["xyz", "abc"]]) {
    for (const path of ["/api/auth/me", "/api/dashboard", "/api/employees", "/api/projects"]) {
      const r = await call(to, path, { token: tokens[from] });
      assert.equal(r.status, 403, path);
      assert.equal(r.body.code, "TENANT_MISMATCH");
    }
  }
});

test("missing or fake tokens and spoofed headers give no access", async () => {
  assert.equal((await call("abc", "/api/employees")).status, 401);
  assert.equal((await call("abc", "/api/employees", { token: "abc" })).status, 401);
  const r = await call("xyz", "/api/employees", {
    token: tokens.abc, headers: { "X-Tenant-Subdomain": "abc", "X-Forwarded-Host": "abc.localhost" },
  });
  assert.equal(r.status, 403);
});

test("only an admin can change settings, and only for their own company", async () => {
  const patch = (token, primaryColor) =>
    call("abc", "/api/tenant/settings", { method: "PATCH", token, body: { primaryColor, tagline: "New" } });
  for (const role of ["manager", "viewer"]) {
    assert.equal((await patch((await login("abc", `${role}@abc.com`)).body.token, "#123456")).status, 403);
  }
  assert.equal((await patch(tokens.xyz, "#123456")).status, 403);
  assert.equal((await patch(tokens.abc, "red")).status, 400);
  assert.equal((await patch(tokens.abc, "#123456")).status, 200);
  assert.equal((await call("xyz", "/api/tenant/branding")).body.branding.primaryColor, "#c2410c");
});

test("tenant connections are reused and unsafe database names rejected", () => {
  assert.equal(getTenantModels(DB("abc")).User, getTenantModels(DB("abc")).User);
  assert.throws(() => getTenantModels("admin"));
});

const tokenFor = async (sub, role) => (await login(sub, `${role}@${sub}.com`)).body.token;
const post = (token, path, body, sub = "abc") => call(sub, path, { method: "POST", token, body });
const patch = (token, path, body, sub = "abc") => call(sub, path, { method: "PATCH", token, body });
const del = (token, path, sub = "abc") => call(sub, path, { method: "DELETE", token });
const person = (email, role) => ({ name: "Temp Person", email, password: "Password@123", role });

test("viewer is read-only and cannot see sensitive employee data", async () => {
  const t = await tokenFor("abc", "viewer");
  const list = (await call("abc", "/api/employees", { token: t })).body.employees;
  assert.ok(list.every((u) => !u.email && !u.status && !u.joinedAt && !u.passwordHash));
  for (const path of ["/api/projects", "/api/tasks"]) {
    assert.equal((await call("abc", path, { token: t })).status, 200);
    const id = (await call("abc", path, { token: t })).body[path.split("/")[2]][0].id;
    assert.equal((await post(t, path, { name: "x", title: "x" })).status, 403);
    assert.equal((await patch(t, `${path}/${id}`, { status: "completed" })).status, 403);
    assert.equal((await del(t, `${path}/${id}`)).status, 403);
  }
  assert.equal((await post(t, "/api/employees", person("v@abc.com"))).status, 403);
  assert.equal((await patch(t, `/api/employees/${list[0].id}`, { name: "x" })).status, 403);
  assert.equal((await del(t, `/api/employees/${list[0].id}`)).status, 403);
});

test("manager manages projects, tasks and viewer accounts only", async () => {
  const t = await tokenFor("abc", "manager");
  const p = await post(t, "/api/projects", { name: "Temp", progress: 5 });
  assert.equal(p.status, 201);
  assert.equal((await patch(t, `/api/projects/${p.body.project.id}`, { progress: 50 })).status, 200);
  assert.equal((await del(t, `/api/projects/${p.body.project.id}`)).status, 200);
  const k = await post(t, "/api/tasks", { title: "Temp task" });
  assert.equal(k.status, 201);
  assert.equal((await patch(t, `/api/tasks/${k.body.task.id}`, { status: "done" })).status, 200);
  assert.equal((await del(t, `/api/tasks/${k.body.task.id}`)).status, 200);

  assert.equal((await post(t, "/api/employees", person("boss@abc.com", "admin"))).status, 403);
  const v = await post(t, "/api/employees", person("new@abc.com"));
  assert.equal(v.status, 201);
  const url = `/api/employees/${v.body.employee.id}`;
  assert.equal((await patch(t, url, { name: "Renamed" })).status, 200);
  assert.equal((await patch(t, url, { role: "admin" })).status, 403);
  assert.equal((await del(t, url)).status, 403);
  const admin = (await call("abc", "/api/auth/me", { token: tokens.abc })).body.user.id;
  assert.equal((await patch(t, `/api/employees/${admin}`, { status: "disabled" })).status, 403);
});

test("admin manages employees; disabled accounts lose access at once", async () => {
  const made = await post(tokens.abc, "/api/employees", person("m2@abc.com", "manager"));
  assert.equal(made.status, 201);
  assert.equal((await post(tokens.abc, "/api/employees", person("m2@abc.com"))).status, 409);
  const temp = (await login("abc", "m2@abc.com")).body.token;
  const url = `/api/employees/${made.body.employee.id}`;
  assert.equal((await patch(tokens.abc, url, { status: "disabled" })).status, 200);
  assert.equal((await call("abc", "/api/projects", { token: temp })).status, 401);
  assert.equal((await del(tokens.abc, url)).status, 200);
  const me = (await call("abc", "/api/auth/me", { token: tokens.abc })).body.user.id;
  assert.equal((await del(tokens.abc, `/api/employees/${me}`)).status, 400);
  assert.equal((await patch(tokens.abc, `/api/employees/${me}`, { role: "viewer" })).status, 400);
});

test("bad input is rejected", async () => {
  assert.equal((await post(tokens.abc, "/api/projects", { name: "x", progress: 500 })).status, 400);
  assert.equal((await post(tokens.abc, "/api/projects", { name: { $gt: "" } })).status, 400);
  assert.equal((await patch(tokens.abc, "/api/projects/not-an-id", { name: "x" })).status, 400);
  assert.equal((await post(tokens.abc, "/api/employees", { ...person("s@abc.com"), password: "short" })).status, 400);
});

test("one tenant cannot write to the other", async () => {
  const id = (await call("abc", "/api/projects", { token: tokens.abc })).body.projects[0].id;
  assert.equal((await patch(tokens.abc, `/api/projects/${id}`, { name: "hack" }, "xyz")).status, 403);
  assert.equal((await post(tokens.abc, "/api/tasks", { title: "hack" }, "xyz")).status, 403);
  assert.equal((await patch(tokens.xyz, `/api/projects/${id}`, { name: "hack" }, "xyz")).status, 404);
  assert.equal((await del(tokens.xyz, `/api/projects/${id}`, "xyz")).status, 404);
});

test("duplicate subdomain is rejected, and seeding again keeps existing data", async () => {
  const companies = mongoose.connection.collection("companies");
  await mongoose.model("Company").init();
  await assert.rejects(companies.insertOne({ subdomain: "abc", databaseName: "tenant_other" }), { code: 11000 });
  await companies.updateOne({ subdomain: "abc" }, { $set: { "branding.primaryColor": "#111111" } });
  const { Project } = getTenantModels(DB("abc"));
  await Project.create({ name: "My real project" });
  const count = await Project.countDocuments();
  await seed(DB);
  assert.equal(await Project.countDocuments(), count);
  assert.equal((await companies.findOne({ subdomain: "abc" })).branding.primaryColor, "#111111");
});
