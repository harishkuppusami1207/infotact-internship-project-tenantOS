TenantOS – Database Documentation

1. Database

- Name: tenant_master
- Tool: MongoDB

2. Collection

- Name: companies

3. Company Details

Field| Description
companyName| Company name
subdomain| Unique subdomain
databaseName| Tenant database name
status| Company status

4. Sample Records

Company 1

- ABC Technologies
- Subdomain: abc
- Database: tenant_abc

Company 2

- XYZ Technologies
- Subdomain: xyz
- Database: tenant_xyz

5. Completed Database Operations

1. Created Master Database.
2. Created companies collection.
3. Inserted company records.
4. Searched companies by subdomain.
5. Created unique subdomain index.
6. Tested duplicate subdomain prevention.

6. Integration

The backend developer will later connect the backend to this Master Database to identify companies using their subdomains.