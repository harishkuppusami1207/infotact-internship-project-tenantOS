
require("dotenv").config();
const mongoose = require("mongoose");

async function seedTestCompanies() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("Connected to:", mongoose.connection.name);

    const companies = mongoose.connection.db.collection("companies");

    await companies.updateOne(
      { subdomain: "abc" },
      {
        $setOnInsert: {
          companyName: "ABC Technologies",
          subdomain: "abc",
          databaseName: "tenant_abc",
          status: "active",
          branding: {
            primaryColor: "#00509D",
            logoUrl: "",
            tagline: "ABC Technologies"
          }
        }
      },
      { upsert: true }
    );

    await companies.updateOne(
      { subdomain: "xyz" },
      {
        $setOnInsert: {
          companyName: "XYZ Technologies",
          subdomain: "xyz",
          databaseName: "tenant_xyz",
          status: "active",
          branding: {
            primaryColor: "#007BBD",
            logoUrl: "",
            tagline: "XYZ Technologies"
          }
        }
      },
      { upsert: true }
    );

    const records = await companies.find({}).toArray();

    console.log("Company records:");
    console.log(JSON.stringify(records, null, 2));

  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedTestCompanies();

