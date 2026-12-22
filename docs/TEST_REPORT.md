# TenantOS Week 1: Test Report

Tester: ____________   Date: ____________

Fill in "Actual result" and "Pass/Fail" while testing. Do not pre-fill them.

| ID | Test | How | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|---|
| DB-01 | Unique index exists | `db.companies.getIndexes()` | Shows a unique index on `subdomain` | | |
| DB-02 | Find abc | `findOne({subdomain:"abc"})` | ABC Technologies, `tenant_abc` | | |
| DB-03 | Find xyz | `findOne({subdomain:"xyz"})` | XYZ Technologies, `tenant_xyz` | | |
| DB-04 | Duplicate blocked | Insert second `abc` | E11000 error | | |
| API-01 | ABC resolve | `curl -i -H "Host: abc.localhost:5000" http://127.0.0.1:5000/api/tenant/resolve` | 200, ABC Technologies | | |
| API-02 | XYZ resolve | same with Host xyz | 200, XYZ Technologies | | |
| API-03 | Unknown subdomain | Host foo | 404 `TENANT_NOT_FOUND` | | |
| API-04 | No subdomain | Host localhost:5000 | 400 `NO_SUBDOMAIN` | | |
| API-05 | Nested subdomain | Host a.b.localhost:5000 | 400 `INVALID_SUBDOMAIN` | | |
| API-06 | Bad characters | Host -bad.localhost:5000 | 400 `INVALID_SUBDOMAIN` | | |
| API-07 | Uppercase host | Host ABC.localhost:5000 | 200, ABC (treated as lowercase) | | |
| API-08 | Unknown route | `/api/nothing` | 404 `ROUTE_NOT_FOUND` | | |
| API-09 | Response is safe | Read ABC response | No `databaseName` or `dbUri` shown | | |
| API-10 | Inactive company | Set xyz inactive, call API | 403 `TENANT_INACTIVE` | | |
| UI-01 | ABC login | Open http://abc.localhost:5173 | "Sign in with your ABC Technologies email..." | | |
| UI-02 | XYZ login | Open http://xyz.localhost:5173 | "Sign in with your XYZ Technologies email..." | | |
| UI-03 | Unknown company | Open http://nobody.localhost:5173 | "Company not found" screen | | |
| UI-04 | No subdomain | Open http://localhost:5173 | Landing page with links | | |
| UI-05 | Path redirect | Open http://abc.localhost:5173/anything | Redirects to /login (ABC) | | |
| UI-06 | Inactive company | xyz inactive, open xyz page | "Company account inactive" | | |
| UI-07 | Backend down | Stop backend, refresh | "Server unreachable" screen | | |
| E2E-01 | Mapping consistency | Compare DB record, API response, UI name for abc and xyz | All three match | | |

## Inactive-company test commands
```js
use tenant_master
db.companies.updateOne({ subdomain: "xyz" }, { $set: { status: "inactive" } })
// ...test...
db.companies.updateOne({ subdomain: "xyz" }, { $set: { status: "active" } })
```

## Bugs found
| Test ID | Steps | Expected | Actual | Owner | Fixed? |
|---|---|---|---|---|---|
