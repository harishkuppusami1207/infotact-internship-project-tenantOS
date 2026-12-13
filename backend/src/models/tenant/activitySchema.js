import mongoose from "mongoose";

export default new mongoose.Schema({
  message: { type: String, required: true },
  userName: String,
  createdAt: { type: Date, default: Date.now },
});
