# TenantOS database

MongoDB, **one database per company** plus one master database.

```
tenant_master            (who the companies are)
  companies              { companyName, subdomain (unique), databaseName (unique),
                           status: active|inactive|suspended,
                           branding: { primaryColor "#rrggbb", logoUrl, tagline } }

tenant_abc / tenant_xyz  (one per company, never shared)
  users                  { name, email (unique), role: admin|manager|viewer,
                           passwordHash (bcrypt), status: active|disabled, createdAt }
  projects               { name, status: planning|active|completed|on_hold,
                           progress 0-100, owner, dueDate }
  tasks                  { title, status: todo|in_progress|done,
                           priority: low|medium|high, assignee, dueDate }
  activities             { message, userName, createdAt }
```

## Load the demo data

Easiest (Node, no extra tools):

```bash
cd backend
npm install
npm run seed
```

Or with mongosh: `database/seed.js` then `database/seed-tenant-data.js`, and
`database/verify-tenant-data.js` to check that no data crosses between companies.

Demo logins (password `Password@123`):
`admin@abc.com`, `manager@abc.com`, `viewer@abc.com`, and the same three for `xyz.com`.

## Adding another company
1. Insert a document in `tenant_master.companies` (subdomain `acme`, databaseName `tenant_acme`, branding).
2. Create its users (at least one admin) in `tenant_acme.users`.
3. Open `http://acme.localhost:5173`. The database is created on first write.
