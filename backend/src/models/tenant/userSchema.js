import mongoose from "mongoose";

export default new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["admin", "manager", "viewer"], default: "viewer" },
  status: { type: String, enum: ["active", "disabled"], default: "active" },
  createdAt: { type: Date, default: Date.now },
});
