require('dotenv').config();
const connectMasterDB = require('../config/masterDb');
const CompanyModel = require('../models/Company');

(async () => {
  const masterConn = await connectMasterDB();
  const Company = CompanyModel(masterConn);

  await Company.init(); // makes sure the unique subdomain index exists
  await Company.deleteMany({});
  await Company.insertMany([
    { companyName: 'ABC Technologies', subdomain: 'abc', databaseName: 'tenant_abc' },
    { companyName: 'XYZ Technologies', subdomain: 'xyz', databaseName: 'tenant_xyz' }
  ]);

  console.log('Inserted 2 companies');
  console.log('Indexes:', Object.keys(await Company.collection.indexes().then(i => Object.fromEntries(i.map(x => [x.name, 1])))));
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
