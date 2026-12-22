import mongoose from "mongoose";

export default async function connectMasterDb() {
  try {
    // One shared pool; every tenant database reuses it through useDb()
    await mongoose.connect(process.env.MONGO_URI, {
      maxPoolSize: Number(process.env.MONGO_MAX_POOL_SIZE) || 20,
      serverSelectionTimeoutMS: 5000,
    });
    console.log("Connected to master database:", mongoose.connection.name);
  } catch (err) {
    console.error("Could not connect to master database:", err.message);
    process.exit(1);
  }
}
