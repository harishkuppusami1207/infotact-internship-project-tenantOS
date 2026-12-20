// backend/middleware/tenant.middleware.js
// Picks the correct tenant database for every request.
//
// Flow:  request -> find subdomain -> look up company in tenant_master
//        -> check it is active -> attach the company's own DB to the request.
//
// After this middleware, route code can use:
//   req.tenant      -> { id, companyName, subdomain, databaseName, status, branding }
//   req.tenantDb    -> Mongoose connection to THAT company's database only
//   req.getModel()  -> req.getModel("User", userSchema)

const { getCompanyModel, getTenantConnection, getTenantModel } = require("../config/tenantDB");

// "localhost" in development, e.g. "tenantos.com" in production
const BASE_DOMAIN = (process.env.BASE_DOMAIN || "localhost").toLowerCase();
const RESERVED_SUBDOMAINS = new Set(["www", "api"]);
const CACHE_TTL_MS = Number(process.env.TENANT_CACHE_TTL_MS) || 60 * 1000;

// The x-tenant-subdomain header is a dev/testing convenience (Postman etc.).
// It is OFF in production unless you turn it on on purpose.
const ALLOW_TENANT_HEADER =
  process.env.ALLOW_TENANT_HEADER === "true" || process.env.NODE_ENV !== "production";

// Small in-memory cache so we don't query tenant_master on every request.
const companyCache = new Map(); // subdomain -> { company, expiresAt }

function clearTenantCache(subdomain) {
  if (subdomain) companyCache.delete(String(subdomain).toLowerCase());
  else companyCache.clear();
}

// "abc.localhost:5173" -> "abc"
function subdomainFromHost(hostValue) {
  if (!hostValue) return null;
  const hostname = String(hostValue).split(":")[0].toLowerCase().trim();
  const suffix = "." + BASE_DOMAIN;
  if (!hostname.endsWith(suffix)) return null;

  const sub = hostname.slice(0, -suffix.length);
  if (!sub || sub.includes(".") || RESERVED_SUBDOMAINS.has(sub)) return null;
  return sub;
}

function subdomainFromUrl(urlValue) {
  if (!urlValue) return null;
  try {
    return subdomainFromHost(new URL(urlValue).host);
  } catch {
    return null;
  }
}

function resolveSubdomain(req) {
  return (
    subdomainFromHost(req.headers["x-forwarded-host"] || req.headers.host) ||
    subdomainFromUrl(req.headers.origin) || // frontend on abc.localhost:5173 calling API on localhost:5000
    subdomainFromUrl(req.headers.referer) ||
    (ALLOW_TENANT_HEADER && req.headers["x-tenant-subdomain"]
      ? String(req.headers["x-tenant-subdomain"]).toLowerCase().trim()
      : null)
  );
}

async function findCompany(subdomain) {
  const hit = companyCache.get(subdomain);
  if (hit && hit.expiresAt > Date.now()) return hit.company;

  const Company = getCompanyModel();
  const company = await Company.findOne({ subdomain }).lean();
  if (company) companyCache.set(subdomain, { company, expiresAt: Date.now() + CACHE_TTL_MS });
  return company;
}

async function tenantMiddleware(req, res, next) {
  try {
    const subdomain = resolveSubdomain(req);

    if (!subdomain || !/^[a-z0-9-]+$/.test(subdomain)) {
      return res.status(400).json({
        success: false,
        message: "Tenant not specified. Open the app using your company address, e.g. abc.localhost:5173.",
      });
    }

    const company = await findCompany(subdomain);

    if (!company) {
      return res.status(404).json({ success: false, message: `Company "${subdomain}" was not found.` });
    }
    if (company.status !== "active") {
      return res.status(403).json({
        success: false,
        message: `This company account is ${company.status}. Please contact support.`,
      });
    }

    const tenantDb = getTenantConnection(company.databaseName);

    req.tenant = {
      id: String(company._id),
      companyName: company.companyName,
      subdomain: company.subdomain,
      databaseName: company.databaseName,
      status: company.status,
      branding: company.branding || {},
    };
    req.tenantDb = tenantDb;
    req.getModel = (modelName, schema) => getTenantModel(tenantDb, modelName, schema);

    next();
  } catch (err) {
    console.error("[tenant.middleware]", err.message);
    res.status(500).json({ success: false, message: "Could not resolve tenant." });
  }
}

module.exports = tenantMiddleware;
module.exports.tenantMiddleware = tenantMiddleware;
module.exports.clearTenantCache = clearTenantCache;
module.exports.resolveSubdomain = resolveSubdomain;
