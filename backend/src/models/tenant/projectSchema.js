import mongoose from "mongoose";

export default new mongoose.Schema({
  name: { type: String, required: true },
  status: { type: String, enum: ["planning", "active", "completed", "on_hold"], default: "planning" },
  progress: { type: Number, min: 0, max: 100, default: 0 },
  owner: String,
  dueDate: Date,
});
