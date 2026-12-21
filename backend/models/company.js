const mongoose = require('mongoose');

// Collection: companies (in tenant_master)
const companySchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true },
    subdomain: {
      type: String,
      required: true,
      unique: true, // unique subdomain index
      lowercase: true,
      trim: true,
      match: /^[a-z0-9-]+$/
    },
    databaseName: { type: String, required: true, trim: true },
    status: { type: String, enum: ['active', 'suspended'], default: 'active' }
  },
  { timestamps: true, collection: 'companies' }
);

module.exports = (masterConn) => masterConn.model('Company', companySchema);
