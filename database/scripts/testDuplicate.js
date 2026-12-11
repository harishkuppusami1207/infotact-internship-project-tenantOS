// Proves the unique subdomain index blocks duplicates
require('dotenv').config();
const connectMasterDB = require('../config/masterDb');
const CompanyModel = require('../models/Company');

(async () => {
  const masterConn = await connectMasterDB();
  const Company = CompanyModel(masterConn);
  await Company.init();

  try {
    await Company.create({ companyName: 'Fake ABC', subdomain: 'abc', databaseName: 'tenant_fake' });
    console.log('FAIL: duplicate was inserted');
  } catch (err) {
    console.log(err.code === 11000 ? 'PASS: duplicate subdomain rejected (E11000)' : err.message);
  }
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
