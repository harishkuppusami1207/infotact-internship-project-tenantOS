import { extractSubdomain } from "../utils/extractSubdomain.js";
import { findCompanyBySubdomain, buildTenantDbUri } from "../services/tenantService.js";

const MESSAGES = {
  NO_SUBDOMAIN: "No company subdomain found in the request.",
  INVALID_SUBDOMAIN: "The company subdomain is not valid.",
};

export default async function resolveTenant(req, res, next) {
  try {
    const baseDomain = process.env.BASE_DOMAIN || "localhost";
    const { subdomain, reason } = extractSubdomain(req.hostname, baseDomain);

    if (!subdomain) {
      return res.status(400).json({ success: false, code: reason, message: MESSAGES[reason] });
    }

    const company = await findCompanyBySubdomain(subdomain);

    if (!company) {
      return res.status(404).json({
        success: false,
        code: "TENANT_NOT_FOUND",
        message: `No company found for "${subdomain}".`,
      });
    }

    if (company.status !== "active") {
      return res.status(403).json({
        success: false,
        code: "TENANT_INACTIVE",
        message: "This company account is not active.",
      });
    }

    // Attach tenant info so later code (routes, Week 2 DB switching) can use it
    req.tenant = {
      id: company._id,
      companyName: company.companyName,
      subdomain: company.subdomain,
      databaseName: company.databaseName,
      branding: company.branding || {},
      dbUri: buildTenantDbUri(company.databaseName),
    };

    next();
  } catch (err) {
    next(err);
  }
}
