import mongoose from "mongoose";

export default async function connectMasterDb() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to master database:", mongoose.connection.name);
  } catch (err) {
    console.error("Could not connect to master database:", err.message);
    process.exit(1);
  }
}
