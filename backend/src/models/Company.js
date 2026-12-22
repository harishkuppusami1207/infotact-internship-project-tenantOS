import mongoose from "mongoose";

const companySchema = new mongoose.Schema({
  companyName: { type: String, required: true, trim: true },
  subdomain: { type: String, required: true, unique: true, lowercase: true, trim: true },
  databaseName: { type: String, required: true, unique: true, trim: true },
  branding: { primaryColor: String, logoUrl: String, tagline: String },
  status: { type: String, enum: ["active", "inactive", "suspended"], default: "active" },
});

// Third argument forces the exact collection name: "companies"
export default mongoose.model("Company", companySchema, "companies");
