# TenantOS: multi-tenant SaaS (Week 1 + Week 2, integrated)

## You need
Node.js 18 or newer, and MongoDB running on this computer (port 27017).

## Run it (2 terminals)
```bash
cd backend
cp .env.example .env      # Windows: copy .env.example .env
# open .env and set JWT_SECRET (the file shows how to make one)
npm install
npm run seed              # adds missing demo data; never deletes or overwrites
npm run dev
```
```bash
cd frontend
npm install
npm run dev
```
Open http://abc.localhost:5173 and http://xyz.localhost:5173 (Chrome or Edge).

Password for all accounts: `Password@123`
Accounts: `admin@`, `manager@`, `viewer@` followed by `abc.com` or `xyz.com`.

## Test it
```bash
cd backend
npm test
```
Needs MongoDB only (the servers can be off). It uses separate test databases and deletes them afterwards.

## Manual browser checks
| Check | Expected |
|---|---|
| Open both company addresses | ABC is teal with "A" logo, XYZ is orange with "X" logo |
| Admin > Setting > change colour > Save | Only that company changes |
| Log in as viewer | No add, edit or delete buttons; employee emails hidden |
| Log in as manager | Manages projects, tasks and viewer accounts; no Setting page |
| Use admin@abc.com on the XYZ page | "Invalid email or password." |
| Open http://nobody.localhost:5173 | "Company not found" |

## Roles
| Action | Admin | Manager | Viewer |
|---|---|---|---|
| View dashboard, projects, tasks, employee names | yes | yes | yes |
| See employee email, status, join date | yes | yes | no |
| Add, edit, delete projects and tasks | yes | yes | no |
| Add and edit employees | all | viewer accounts | no |
| Delete employees, assign roles, company settings | yes | no | no |

Full review, test results, limitations and Git steps: `docs/INTEGRATION_REPORT.md`.
`_archive/` holds files the app does not use. See its README.
