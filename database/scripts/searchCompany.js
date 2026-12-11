// Usage: npm run search -- abc
require('dotenv').config();
const connectMasterDB = require('../config/masterDb');
const CompanyModel = require('../models/Company');
const { getTenantConnection } = require('../services/tenantConnection');

(async () => {
  const subdomain = (process.argv[2] || 'abc').toLowerCase();
  const masterConn = await connectMasterDB();
  const Company = CompanyModel(masterConn);

  const company = await Company.findOne({ subdomain }).lean();
  console.log(company || `No company found for subdomain "${subdomain}"`);

  if (company) {
    const conn = await getTenantConnection(Company, subdomain);
    console.log(conn ? `Tenant DB connected: ${conn.name}` : `Company is ${company.status}, no connection opened`);
  }
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
