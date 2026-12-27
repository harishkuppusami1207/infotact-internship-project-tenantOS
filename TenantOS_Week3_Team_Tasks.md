# TenantOS -- Week 3 Team Tasks

## Topic: Role-Based Access Control (RBAC)

## 1. Week 3 objective

Implement role-based access control so each tenant's users have the
correct permissions based on their role:

-   **Admin** -- manages company users, projects, and permitted
    settings.
-   **Manager** -- manages permitted team and project activities.
-   **Viewer** -- views permitted information without making changes.

Agree on the exact permission matrix with the team/guide before
implementation. The backend must enforce permissions; hiding frontend
buttons alone is not security.

## 2. Tasks by team role

### A. Frontend Developer -- React

-   Read the authenticated user's role from the trusted login/session
    response.
-   Show the correct navigation menu for Admin, Manager, and Viewer.
-   Build role-appropriate dashboards.
-   Hide or disable actions that the role is not allowed to perform.
-   Handle `401 Unauthorized` and `403 Forbidden` responses clearly.
-   Do not treat frontend role checks as the security boundary.

**Expected result:** Each role sees an appropriate interface, and
forbidden actions show a clear message.

### B. Backend Developer -- Node.js / Express

-   Add or verify authentication middleware.
-   Read the user's identity, tenant, and role from a verified
    authentication token/session.
-   Add role-based authorization middleware for protected routes.
-   Define permissions for Admin, Manager, and Viewer with the team.
-   Protect user, project, task, and settings endpoints according to the
    agreed permission matrix.
-   Reject requests when the user lacks permission.
-   Prevent users from changing their own role by editing request bodies
    or client-side data.
-   Validate the tenant identity and role on every protected request.

**Expected result:** API permissions are enforced on the server, even if
a user manually calls an endpoint.

### C. Database Developer -- MongoDB

-   Review the `users` collection in `tenant_abc` and `tenant_xyz`.
-   Add or verify the `role` field in each user record.
-   Use the approved role values: `admin`, `manager`, and `viewer`.
-   Verify these sample accounts:

  Tenant database   Username       Role
  ----------------- -------------- -----------
  `tenant_abc`      `abcadmin`     `admin`
  `tenant_abc`      `abcmanager`   `manager`
  `tenant_abc`      `abcviewer`    `viewer`
  `tenant_xyz`      `xyzadmin`     `admin`
  `tenant_xyz`      `xyzmanager`   `manager`
  `tenant_xyz`      `xyzviewer`    `viewer`

-   Use the project's existing seed scripts and password-hashing method.
-   Ensure passwords are stored as hashes, never plain text.
-   Verify users are stored in the correct tenant database.
-   Detect missing or unsupported role values.
-   Do not allow ordinary profile updates to change a user's role.

**Expected result:** Each tenant has correctly assigned users and roles,
with tenant separation preserved.

### D. Integration and Testing Developer

-   Test login for Admin, Manager, and Viewer accounts in both tenants.
-   Verify each role receives the expected dashboard and navigation.
-   Test permitted and forbidden API operations for every role.
-   Confirm unauthorized operations return the appropriate `401` or
    `403` response.
-   Try changing a role through a request body and confirm the server
    rejects it.
-   Verify ABC users cannot access XYZ data and XYZ users cannot access
    ABC data.
-   Record bugs, test evidence, and final results.

**Expected result:** Role permissions and tenant isolation are tested
and documented.

## 3. Suggested five-day schedule

  -----------------------------------------------------------------------
  Day                     Team focus              Deliverable
  ----------------------- ----------------------- -----------------------
  Day 1                   Agree on permissions;   Permission matrix and
                          inspect existing        implementation plan
                          authentication and user 
                          schema                  

  Day 2                   Database role field and Role data and
                          sample users; backend   middleware
                          authorization           
                          middleware              

  Day 3                   Protect backend routes; Protected APIs and
                          build frontend          role-aware UI
                          role-based menus and    
                          dashboards              

  Day 4                   Connect frontend and    Integrated role-based
                          backend; test all roles application
                          in ABC and XYZ          

  Day 5                   Run negative tests, fix Test report and
                          bugs, review code, and  completed Week 3 work
                          document results        
  -----------------------------------------------------------------------

## 4. Suggested permission matrix

This is a starting point. Confirm it with the project guide/team before
coding.

  Action                      Admin   Manager   Viewer
  ------------------------- ------- --------- --------
  View dashboard                Yes       Yes      Yes
  View projects                 Yes       Yes      Yes
  Create projects               Yes     Yes\*       No
  Edit projects                 Yes     Yes\*       No
  Delete projects               Yes      No\*       No
  View team members             Yes       Yes    Yes\*
  Manage user roles             Yes        No       No
  Manage company settings       Yes        No       No

`*` Confirm the exact scope with the team. For example, a Manager may
edit only assigned projects, and a Viewer may see only permitted team
information.

## 5. Integration and security rules

-   The server must determine the tenant from trusted tenant-resolution
    logic, not from an untrusted client-supplied database name.
-   The server must verify the authentication token before trusting the
    user's identity or role.
-   A role stored in the database should be the source of truth; do not
    trust a role sent in the request body.
-   Every protected API route must check both tenant access and role
    permissions.
-   Frontend menu restrictions improve usability but do not replace
    backend authorization.
-   Do not commit `.env`, passwords, JWT secrets, or database
    credentials to GitHub.
-   Check seed scripts before running them. Some scripts may delete or
    replace test data; use only the intended development/test database.

## 6. Team review checklist

-   [ ] Permission matrix agreed by the team/guide.
-   [ ] Admin, Manager, and Viewer roles are stored correctly.
-   [ ] Sample users exist in the correct tenant databases.
-   [ ] Backend authentication and role authorization are working.
-   [ ] Protected routes reject users without permission.
-   [ ] Frontend menus and dashboards reflect the user's role.
-   [ ] ABC and XYZ tenant data remain isolated.
-   [ ] Role escalation attempts are rejected.
-   [ ] Tests are run and results documented.
-   [ ] Changes are reviewed and pushed to the correct team GitHub
    repository.

## 7. Definition of done

Week 3 is complete when: 1. Admin, Manager, and Viewer can log in. 2.
Each role sees the appropriate dashboard and navigation. 3. Backend APIs
enforce the agreed permissions. 4. Users cannot grant themselves higher
privileges. 5. ABC and XYZ users cannot access each other's data. 6.
Integration tests pass and the team records the results. 7. The team
reviews and commits the completed work.
