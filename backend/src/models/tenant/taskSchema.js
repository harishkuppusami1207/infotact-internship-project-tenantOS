import mongoose from "mongoose";

export default new mongoose.Schema({
  title: { type: String, required: true },
  status: { type: String, enum: ["todo", "in_progress", "done"], default: "todo" },
  priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
  assignee: String,
  dueDate: Date,
});
