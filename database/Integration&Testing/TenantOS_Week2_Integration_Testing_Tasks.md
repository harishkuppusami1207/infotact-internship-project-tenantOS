# TenantOS – Week 2 Integration and Testing Tasks

## Role: Integration and Testing Developer

These are suggested supporting tasks to verify Week 2 backend data segregation and frontend dynamic theming.

### Tasks
1. Connect the frontend branding Context Provider to the backend API.
2. Verify that ABC and XYZ receive their own branding settings.
3. Test that ABC requests use only ABC's database.
4. Test that XYZ requests use only XYZ's database.
5. Attempt cross-tenant access and verify that it is denied.
6. Test unknown or invalid tenant identifiers.
7. Record expected and actual results.
8. Report bugs and retest after fixes.

### Suggested test cases
| Test | Expected result |
|---|---|
| ABC request | Uses `tenant_abc` only. |
| XYZ request | Uses `tenant_xyz` only. |
| ABC tries to access XYZ data | Access is denied. |
| XYZ tries to access ABC data | Access is denied. |
| ABC branding request | ABC logo and primary color are returned. |
| XYZ branding request | XYZ logo and primary color are returned. |
| Unknown tenant | Request is rejected safely. |

### Suggested 5-day schedule
| Day | Tasks |
|---|---|
| 1 | Review frontend, backend, and database interfaces with the team. |
| 2 | Connect frontend branding requests to the backend API. |
| 3 | Test tenant database selection for ABC and XYZ. |
| 4 | Run cross-tenant access and branding tests. |
| 5 | Retest fixes, document results, and report Week 2 status. |

This is a suggested schedule; the project document does not specify a fixed number of days for this role.

### Completion checklist
- [ ] Frontend and backend connected.
- [ ] Backend and MongoDB connection verified.
- [ ] ABC and XYZ data-separation tests passed.
- [ ] Cross-tenant access attempts denied.
- [ ] ABC and XYZ branding verified.
- [ ] Unknown tenant test completed.
- [ ] Test results documented.
