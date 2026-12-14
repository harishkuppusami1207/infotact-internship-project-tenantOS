# TenantOS -- Week 2 Task Plan

## Project

**TenantOS: Multi-Tenant B2B SaaS Architecture**

## Week 2 goal

Implement **Data Segregation** in the backend and **Dynamic Theming** in
the frontend.

The project document specifies: - **Backend -- Data Segregation:**
Implement Mongoose connection pooling. Ensure a request to Tenant A
cannot read data from Tenant B's database. - **Frontend -- Dynamic
Theming:** Build a React Context Provider that fetches tenant brand
settings from the API and dynamically updates CSS variables, including
the primary color and logo.

The project document does not specify a fixed number of days. The
five-day schedule below is a suggested plan.

------------------------------------------------------------------------

## 1. Frontend Developer -- Dynamic Theming

1.  Create a React Context Provider for tenant branding.
2.  Fetch the current tenant's branding settings from the backend API.
3.  Read the branding settings returned by the API.
4.  Dynamically update CSS variables, including the primary color and
    logo.
5.  Verify that different tenant subdomains display their own branding.

**Example:** ABC displays ABC's logo and primary color; XYZ displays
XYZ's logo and primary color.

Use temporary sample branding values if the API is not ready, then
replace them with API data during integration.

## 2. Backend Developer -- Data Segregation

1.  Implement Mongoose connection pooling logic.
2.  Resolve the tenant for each incoming request.
3.  Select the correct tenant database connection for that request.
4.  Ensure Tenant A requests cannot read Tenant B's database.
5.  Provide an API endpoint for the frontend to retrieve tenant branding
    settings.

**Example:** - A request for `abc` uses `tenant_abc`. - A request for
`xyz` uses `tenant_xyz`. - ABC must not access XYZ's data.

## 3. Database Developer -- Supporting tasks

The Week 2 table in the project document does not list a separate
database-developer task. These are suggested tasks to support backend
data segregation:

1.  Review the `tenant_master` database and `companies` collection from
    Week 1.
2.  Confirm that each company maps to the correct tenant database.
3.  Prepare or verify separate tenant databases, such as `tenant_abc`
    and `tenant_xyz`.
4.  Add sample records to each tenant database for testing.
5.  Coordinate with the backend developer on connection names and
    database selection.
6.  Record test results and issues.

Creating a database alone does not prove isolation. The backend must
select the correct connection, and the team must test that cross-tenant
access is blocked.

## 4. Integration and Testing Developer -- Supporting tasks

1.  Connect the frontend branding Context Provider to the backend API.
2.  Verify that ABC and XYZ receive their own branding settings.
3.  Test that ABC requests use only ABC's database.
4.  Test that XYZ requests use only XYZ's database.
5.  Attempt cross-tenant access and verify that it is denied.
6.  Test unknown or invalid tenant identifiers.
7.  Record expected and actual results, report bugs, and retest fixes.

### Suggested test cases

  Test                           Expected result
  ------------------------------ -----------------------------------------
  ABC request                    Uses `tenant_abc` only
  XYZ request                    Uses `tenant_xyz` only
  ABC tries to access XYZ data   Access is denied
  XYZ tries to access ABC data   Access is denied
  ABC branding request           ABC logo and primary color are returned
  XYZ branding request           XYZ logo and primary color are returned
  Unknown tenant                 Request is rejected safely

## 5. Suggested five-day schedule

  -----------------------------------------------------------------------
  Day                                 Team activity
  ----------------------------------- -----------------------------------
  Day 1                               Backend starts Mongoose connection
                                      pooling. Frontend creates the
                                      branding Context Provider. Database
                                      developer checks tenant mappings.

  Day 2                               Backend selects tenant connections.
                                      Frontend connects to the branding
                                      API or uses temporary mock data
                                      until the API is ready.

  Day 3                               Database developer prepares sample
                                      data in separate tenant databases.
                                      Frontend applies logo and
                                      primary-color CSS variables.

  Day 4                               Integration and testing connects
                                      all parts and tests ABC and XYZ
                                      separately.

  Day 5                               Run cross-tenant security tests,
                                      fix issues, document results, and
                                      push completed work to GitHub.
  -----------------------------------------------------------------------

This schedule is a recommendation, not a day-by-day schedule stated in
the project document.

## 6. GitHub and security checklist

-   [ ] Commit only files belonging to your assigned module.
-   [ ] Do not commit `.env` files, passwords, or database credentials.
-   [ ] Do not commit `node_modules`.
-   [ ] Check `git status` before committing.
-   [ ] Test changes before marking the task complete.
-   [ ] Coordinate commits and folder changes with the team.

## 7. Week 2 completion checklist

### Frontend

-   [ ] React Context Provider created.
-   [ ] Tenant branding fetched from the API.
-   [ ] Primary color and logo update dynamically.
-   [ ] ABC and XYZ branding verified.

### Backend

-   [ ] Mongoose connection pooling implemented.
-   [ ] Correct tenant database selected for each request.
-   [ ] Cross-tenant data access prevented.

### Database

-   [ ] Master database mappings checked.
-   [ ] Separate tenant databases checked.
-   [ ] Sample test data prepared.
-   [ ] Backend connection mapping verified.

### Integration and Testing

-   [ ] Frontend and backend connected.
-   [ ] Backend and MongoDB connected.
-   [ ] ABC and XYZ tests passed.
-   [ ] Cross-tenant access tests passed.
-   [ ] Results documented.

## Final expected outcome

By the end of Week 2, the team should demonstrate that: 1. Each tenant's
requests use the correct isolated database. 2. One tenant cannot read
another tenant's data. 3. The React frontend displays the branding
settings for the current tenant.

**Important:** Mark a task complete only after it has been implemented
and tested.
