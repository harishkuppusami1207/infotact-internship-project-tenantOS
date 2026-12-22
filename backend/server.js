
import "dotenv/config";
import app from "./src/app.js";
import connectMasterDb from "./src/config/db.js";

const PORT = process.env.PORT || 5000;

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
    console.error("JWT_SECRET is missing or too short. Set it in backend/.env");
    process.exit(1);
  }

  await connectMasterDb();

  app.listen(PORT, () => console.log(`API running on port ${PORT}`));
}

start();
