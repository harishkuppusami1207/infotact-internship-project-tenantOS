const mongoose = require('mongoose');

// Connects to the master database: tenant_master
const connectMasterDB = async () => {
  const conn = await mongoose.createConnection(process.env.MASTER_DB_URI).asPromise();
  console.log('Master DB connected:', conn.name);
  return conn;
};

module.exports = connectMasterDB;
