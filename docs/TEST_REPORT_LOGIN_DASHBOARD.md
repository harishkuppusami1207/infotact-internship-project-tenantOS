# TenantOS: Login and Dashboard Test Report

Tester: ____________   Date: ____________

Demo accounts (password for all: `Password@123`)
- ABC: admin@abc.com, manager@abc.com, viewer@abc.com
- XYZ: admin@xyz.com, manager@xyz.com, viewer@xyz.com

Fill in "Actual result" and "Pass/Fail" yourselves while testing.

Helper for the curl tests:
```bash
# Log in and print a token (change abc / email as needed)
curl -s -X POST -H "Host: abc.localhost:5000" -H "Content-Type: application/json" \
  -d '{"email":"admin@abc.com","password":"Password@123"}' http://127.0.0.1:5000/api/auth/login
```

## A. Database

| ID | Test | How | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|---|
| DBL-01 | Demo data loads | `mongosh ... --file database/seed-tenant-data.js` | abc: users=3, projects=4, tasks=8, activities=6; xyz: users=3, projects=3, tasks=6, activities=4 | | |
| DBL-02 | Data stays separate | `mongosh ... --file database/verify-tenant-data.js` | Last line: `PASS: admin@abc.com is not in tenant_xyz` | | |
| DBL-03 | Passwords are hashed | `db.users.findOne()` in tenant_abc | `passwordHash` starts with `$2a$`, no plain password | | |
| DBL-04 | Unique email | Insert a second `admin@abc.com` in tenant_abc | E11000 duplicate key error | | |

## B. Login (browser)

| ID | Test | How | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|---|
| LOG-01 | ABC admin login | abc.localhost:5173, admin@abc.com | Goes to /dashboard, shows "Arun Kumar" with admin badge | | |
| LOG-02 | XYZ admin login | xyz.localhost:5173, admin@xyz.com | Goes to /dashboard, shows "Meena Iyer" | | |
| LOG-03 | Manager and viewer | Log in as manager@ and viewer@ on abc | Dashboard opens, badge shows the role | | |
| LOG-04 | Wrong password | admin@abc.com + wrong password | "Invalid email or password." stays on login | | |
| LOG-05 | Unknown email | ghost@abc.com | Same message as LOG-04 (does not reveal if email exists) | | |
| LOG-06 | Cross-company login | admin@abc.com on xyz.localhost:5173 | "Invalid email or password." | | |
| LOG-07 | Empty fields | Submit empty form | Browser asks to fill required fields | | |
| LOG-08 | Backend stopped | Stop backend, try to log in | "Cannot reach the server..." message | | |

## C. Session and routing (browser)

| ID | Test | How | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|---|
| SES-01 | Protected page | Logged out, open /dashboard | Redirects to /login | | |
| SES-02 | Refresh keeps session | Log in, press F5 | Still on dashboard | | |
| SES-03 | Logout | Click Logout | Back at login; /dashboard redirects to /login | | |
| SES-04 | Login page when logged in | Logged in, open /login | Redirects to /dashboard | | |
| SES-05 | Separate sessions | Log in on abc, then open xyz.localhost:5173 | xyz still asks for login | | |
| SES-06 | Bad saved token | DevTools > Application > Local Storage: change `tenantos_token` to `abc`, refresh | Returns to login screen | | |

## D. Dashboard content

| ID | Test | How | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|---|
| DSH-01 | ABC numbers | Log in as admin@abc.com | Team 3, Projects 4, Open tasks 5, Completed 3 | | |
| DSH-02 | XYZ numbers | Log in as admin@xyz.com | Team 3, Projects 3, Open tasks 4, Completed 2 | | |
| DSH-03 | Different data | Compare ABC and XYZ project lists | ABC: Website Redesign, Mobile App v2, Cloud Migration, Internal Wiki. XYZ: ERP Rollout, Data Warehouse, Customer Portal | | |
| DSH-04 | Sections shown | Look at dashboard | Stats, Tasks by status, Projects, Upcoming tasks, Recent activity | | |
| DSH-05 | Matches database | Compare tasks counts with `verify-tenant-data.js` output | Same numbers | | |

## E. API security (curl, use the Host header)

| ID | Test | How | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|---|
| SEC-01 | No token | GET /api/dashboard, no Authorization | 401 `NO_TOKEN` | | |
| SEC-02 | Tampered token | Add `x` to the end of a valid token | 401 `INVALID_TOKEN` | | |
| SEC-03 | ABC token on XYZ | ABC token, Host xyz.localhost:5000 | 403 `TENANT_MISMATCH` | | |
| SEC-04 | XYZ token on ABC | XYZ token, Host abc.localhost:5000 | 403 `TENANT_MISMATCH` | | |
| SEC-05 | Injection attempt | Login body `{"email":{"$ne":""},"password":"x"}` | 400 `INVALID_INPUT` | | |
| SEC-06 | Bad JSON | Login body `{bad` | 400 `INVALID_JSON` | | |
| SEC-07 | No secrets in response | Read dashboard JSON | No `passwordHash`, `databaseName`, `dbUri` | | |
| SEC-08 | Disabled user | `db.users.updateOne({email:"viewer@abc.com"},{$set:{status:"disabled"}})` in tenant_abc, then log in | 401 `INVALID_CREDENTIALS`. Restore with `status:"active"` afterwards | | |
| SEC-09 | No subdomain | Dashboard with Host localhost:5000 | 400 `NO_SUBDOMAIN` | | |
| SEC-10 | Foreign origin | Request with `Origin: http://evil.com` | 403 `CORS_NOT_ALLOWED` | | |

## Bugs found
| Test ID | Steps | Expected | Actual | Owner | Fixed? |
|---|---|---|---|---|---|

---

## F. Navigation and new pages (Employees, Projects)

| ID | Test | How | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|---|
| NAV-01 | Sidebar links | Log in, click Overview, Projects, Employees | URL changes to /dashboard, /projects, /employees. Clicked item is highlighted | | |
| NAV-02 | Placeholder items | Click Schedule, Document, Profile, Setting, Support | Nothing happens, page stays the same (tooltip: "Coming in a later week") | | |
| NAV-03 | Logout from sidebar | Click Logout (red) | Back at /login | | |
| NAV-04 | Direct URL, logged in | Type abc.localhost:5173/projects | Projects page opens | | |
| NAV-05 | Direct URL, logged out | Type abc.localhost:5173/employees | Redirects to /login | | |
| NAV-06 | Unknown path | Open abc.localhost:5173/randompage while logged in | Redirects to /dashboard | | |
| NAV-07 | Browser back button | Overview > Projects > Employees, press Back twice | Returns to Projects, then Overview | | |
| EMP-01 | ABC employees | Employees page on abc | 3 rows: Arun Kumar (Admin), Karthik Raj (Viewer), Priya Nair (Manager) | | |
| EMP-02 | XYZ employees | Employees page on xyz | 3 rows: Divya Menon, Meena Iyer, Suresh Babu (not the ABC names) | | |
| EMP-03 | Search | Type "priya" | Only Priya Nair is shown. Type "zzz": "No employees match" message | | |
| PRJ-01 | ABC projects | Projects page on abc | 4 cards: Internal Wiki, Cloud Migration, Website Redesign, Mobile App v2 | | |
| PRJ-02 | XYZ projects | Projects page on xyz | 3 cards: Customer Portal, ERP Rollout, Data Warehouse | | |
| PRJ-03 | Filter tabs | Click "On progress", "Planning", "On hold", "Completed" | Only matching cards show. ABC "Planning" shows "No projects in this group" | | |
| API-11 | Employees API | `curl -H "Host: abc.localhost:5000" -H "Authorization: Bearer <token>" http://127.0.0.1:5000/api/employees` | 200, 3 employees, no `passwordHash` | | |
| API-12 | Projects API | same for /api/projects | 200, 4 projects for abc | | |
| API-13 | New APIs without token | Call both without Authorization | 401 `NO_TOKEN` | | |
| API-14 | New APIs, wrong company token | ABC token with Host xyz | 403 `TENANT_MISMATCH` | | |

## G. Look and feel (compare with the design screenshots)

| ID | Test | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|
| VIS-01 | Login page | White page, logo on top, "Welcome Back" in serif font, blue Sign In button, blue dots top-left, teal ring bottom-right | | |
| VIS-02 | Password eye icon | Click it: password becomes visible. Click again: hidden | | |
| VIS-03 | Dashboard layout | Left sidebar, header with company name, cards: Duties, Project progress, Current Project, Tasks, List Employee, Task Schedule, Recent activity | | |
| VIS-04 | Narrow window | Shrink the browser to phone width: cards stack in one column, sidebar shows icons only | | |
