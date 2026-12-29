import assert from "node:assert/strict";
import { test } from "node:test";
import { hasPermission } from "./src/utils/permissions.js";

const cases = [
  ["admin", "projects:read", true],
  ["admin", "projects:write", true],
  ["admin", "users:manage", true],
  ["manager", "projects:read", true],
  ["manager", "projects:write", true],
  ["manager", "users:manage", false],
  ["viewer", "projects:read", true],
  ["viewer", "projects:write", false],
  ["viewer", "users:manage", false],
  ["unknown", "projects:read", false],
  ["", "projects:read", false],
  [null, "projects:read", false],
  ["ADMIN", "projects:read", true],
  [" Manager ", "projects:write", true],
  ["viewer", "unknown:permission", false]
];

for (const [role, permission, expected] of cases) {
  test(`${role} - ${permission}`, () => {
    assert.equal(
      hasPermission(role, permission),
      expected
    );
  });
}

