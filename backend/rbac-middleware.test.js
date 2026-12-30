import test from "node:test";
import assert from "node:assert/strict";
import requirePermission from "./src/middleware/requirePermission.js";

function runMiddleware(role, permission, authenticated = true) {
  const req = {
    auth: authenticated ? { role } : undefined
  };

  const res = {
    statusCode: 200,
    body: null,

    status(code) {
      this.statusCode = code;
      return this;
    },

    json(data) {
      this.body = data;
      return this;
    }
  };

  let nextCalled = false;

  const next = () => {
    nextCalled = true;
  };

  requirePermission(permission)(req, res, next);

  return {
    statusCode: res.statusCode,
    body: res.body,
    nextCalled
  };
}

// Authentication test

test("Unauthenticated user receives 401", () => {
  const result = runMiddleware(null, "projects:read", false);

  assert.equal(result.statusCode, 401);
  assert.equal(result.body.code, "UNAUTHORIZED");
  assert.equal(result.nextCalled, false);
});

// Admin tests

test("Admin can read projects", () => {
  const result = runMiddleware("admin", "projects:read");

  assert.equal(result.nextCalled, true);
});

test("Admin can write projects", () => {
  const result = runMiddleware("admin", "projects:write");

  assert.equal(result.nextCalled, true);
});

// Manager tests

test("Manager can read projects", () => {
  const result = runMiddleware("manager", "projects:read");

  assert.equal(result.nextCalled, true);
});

test("Manager can write projects", () => {
  const result = runMiddleware("manager", "projects:write");

  assert.equal(result.nextCalled, true);
});

// Viewer tests

test("Viewer can read projects", () => {
  const result = runMiddleware("viewer", "projects:read");

  assert.equal(result.nextCalled, true);
});

test("Viewer cannot write projects", () => {
  const result = runMiddleware("viewer", "projects:write");

  assert.equal(result.statusCode, 403);
  assert.equal(result.body.code, "FORBIDDEN");
  assert.equal(result.nextCalled, false);
});

// Invalid role and permission tests

test("Unknown role receives 403", () => {
  const result = runMiddleware("unknown", "projects:read");

  assert.equal(result.statusCode, 403);
  assert.equal(result.nextCalled, false);
});

test("Invalid permission receives 403", () => {
  const result = runMiddleware("admin", "invalid:permission");

  assert.equal(result.statusCode, 403);
  assert.equal(result.nextCalled, false);
});