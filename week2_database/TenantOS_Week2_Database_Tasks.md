# TenantOS – Week 2 Database Tasks

## Role: Database Developer

The Week 2 table in the project document does not list a separate database-developer task. These are suggested supporting tasks for backend data segregation.

### Tasks
1. Review the Week 1 `tenant_master` database and `companies` collection.
2. Confirm that each company maps to the correct tenant database.
3. Prepare or verify separate tenant databases, such as `tenant_abc` and `tenant_xyz`.
4. Add sample records to each tenant database for testing.
5. Coordinate with the backend developer on connection names and database selection.
6. Help verify that the backend selects the correct tenant database.
7. Record test results and issues.

### Suggested 5-day schedule
| Day | Tasks |
|---|---|
| 1 | Review `tenant_master` and company-to-database mappings. |
| 2 | Verify or prepare ABC and XYZ tenant databases. |
| 3 | Add sample records to each tenant database. |
| 4 | Coordinate with backend and verify database selection. |
| 5 | Support isolation tests, document results, and push database changes to GitHub. |

This is a suggested schedule, not a separate database task specified in the Week 2 project table.

### Completion checklist
- [ ] Master database mappings checked.
- [ ] ABC tenant database checked.
- [ ] XYZ tenant database checked.
- [ ] Sample test data prepared.
- [ ] Backend database selection verified.
- [ ] Test results documented.
- [ ] Database changes committed to GitHub.

**Important:** Creating tenant databases alone does not prove isolation. The backend must select the correct connection, and the team must test that cross-tenant access is blocked.
