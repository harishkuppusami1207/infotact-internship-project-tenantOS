# TenantOS -- Week 3 Database Tasks

## Topic: Role-Based Access Control (RBAC)

### 1. Week 3 objective

Store user roles safely in each tenant database so the application can
identify whether a user is an **Admin**, **Manager**, or **Viewer**.
Each tenant must manage its own users and roles independently.

### 2. Database responsibilities

#### A. Review the existing user model

-   Check the `users` collection in `tenant_abc` and `tenant_xyz`.
-   Confirm that each user document has a `role` field.
-   Use only the approved role values:
    -   `admin`
    -   `manager`
    -   `viewer`
-   Ensure every user belongs to the correct tenant database.
-   Check that existing user records have a valid role; identify missing
    or invalid values.

#### B. Prepare sample users

Create or verify these sample accounts in the correct tenant databases:

  Tenant database   Username       Role
  ----------------- -------------- -----------
  `tenant_abc`      `abcadmin`     `admin`
  `tenant_abc`      `abcmanager`   `manager`
  `tenant_abc`      `abcviewer`    `viewer`
  `tenant_xyz`      `xyzadmin`     `admin`
  `tenant_xyz`      `xyzmanager`   `manager`
  `tenant_xyz`      `xyzviewer`    `viewer`

Use the project's existing password-hashing and seed scripts. **Never
store plain-text passwords** in MongoDB or commit real credentials to
GitHub.

#### C. Validate role data

-   Confirm each sample user has the correct role.
-   Confirm usernames are unique within the tenant, if required by the
    application.
-   Check that no user has an unsupported role such as `superuser` or
    `owner` unless the project explicitly defines it.
-   Confirm the ABC users are stored in `tenant_abc` and XYZ users in
    `tenant_xyz`.
-   Do not let a user-supplied request change their own role.

#### D. Maintain tenant separation

-   Keep role records inside the relevant tenant database.
-   Confirm an ABC user is not looked up in the XYZ database, and vice
    versa.
-   Do not use a client-provided tenant ID or database name as the
    authority for selecting a database.
-   Coordinate with the backend developer so the authenticated token's
    tenant and role are validated by the server.

### 3. Suggested five-day plan

  -----------------------------------------------------------------------
  Day                     Database work           Expected result
  ----------------------- ----------------------- -----------------------
  Day 1                   Inspect user schema and Current role field and
                          existing user records   data issues identified

  Day 2                   Add or validate the     Consistent role data
                          `role` field and        
                          allowed values          

  Day 3                   Prepare ABC and XYZ     Six sample users
                          sample users using the  available
                          project's seed process  

  Day 4                   Verify tenant           Correct users and roles
                          separation and role     per tenant
                          assignments with        
                          backend                 

  Day 5                   Run database checks,    Week 3 database work
                          record results, and     documented
                          commit database changes 
  -----------------------------------------------------------------------

### 4. Database validation checklist

-   [ ] `tenant_abc` contains `abcadmin`, `abcmanager`, and `abcviewer`.
-   [ ] `tenant_xyz` contains `xyzadmin`, `xyzmanager`, and `xyzviewer`.
-   [ ] Each account has the correct `role`.
-   [ ] Passwords are stored as hashes, not plain text.
-   [ ] No sample user is stored in the wrong tenant database.
-   [ ] Invalid or missing roles are detected.
-   [ ] Users cannot change their own role through ordinary profile
    updates.
-   [ ] No secrets or `.env` files are committed to GitHub.

### 5. Coordinate with the other team members

**Backend developer** - Confirm the backend reads the role from the
authenticated user record. - Confirm server-side middleware checks
permissions for protected API routes. - Confirm a user cannot change
their role by editing a request body or token payload.

**Frontend developer** - Confirm the UI displays the correct options for
each role. - Remember: hiding a button in React is not security. The
backend must enforce permissions.

**Integration and testing developer** - Test Admin, Manager, and Viewer
accounts. - Test that each role can access only the permitted
operations. - Test that users from ABC cannot access XYZ data, and vice
versa.

### 6. Important security notes

-   Follow the existing project's schema and seed-script conventions.
-   Do not invent new permissions; confirm the permission matrix with
    the team.
-   Do not grant Admin privileges by default when a role is missing.
-   Never store plain-text passwords, JWT secrets, or database
    credentials in source control.
-   Run seed scripts only against the intended development/test
    database. Check whether a script deletes or replaces existing data
    before running it.

### 7. Definition of done

Week 3 database work is complete when: 1. The `role` field is
consistently stored for users. 2. The six sample users exist in their
correct tenant databases. 3. Role values are valid and verified. 4.
Tenant separation is preserved. 5. Backend and integration teammates
confirm that role-based permission tests pass. 6. Database changes and
setup instructions are committed to the team repository.
