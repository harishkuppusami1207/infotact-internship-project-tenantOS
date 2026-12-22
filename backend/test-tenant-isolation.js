
require("dotenv").config();

const {
  connectMaster,
  getTenantConnection,
  closeAllConnections
} = require("./config/tenantDB");

async function testIsolation() {
  try {
    await connectMaster();

    const abcDb = getTenantConnection("tenant_abc");
    const xyzDb = getTenantConnection("tenant_xyz");

    const abcCollection = abcDb.db.collection("isolation_test");
    const xyzCollection = xyzDb.db.collection("isolation_test");

    // Insert separate test records
    await abcCollection.updateOne(
      { _id: "abc-isolation-check" },
      { $set: { secret: "ABC_PRIVATE_DATA" } },
      { upsert: true }
    );

    await xyzCollection.updateOne(
      { _id: "xyz-isolation-check" },
      { $set: { secret: "XYZ_PRIVATE_DATA" } },
      { upsert: true }
    );

    // Check each database
    const abcOwnData = await abcCollection.findOne({
      secret: "ABC_PRIVATE_DATA"
    });

    const abcSeesXyz = await abcCollection.findOne({
      secret: "XYZ_PRIVATE_DATA"
    });

    const xyzOwnData = await xyzCollection.findOne({
      secret: "XYZ_PRIVATE_DATA"
    });

    const xyzSeesAbc = await xyzCollection.findOne({
      secret: "ABC_PRIVATE_DATA"
    });

    console.log("ABC can access its own data:", !!abcOwnData);
    console.log("ABC can access XYZ data:", !!abcSeesXyz);
    console.log("XYZ can access its own data:", !!xyzOwnData);
    console.log("XYZ can access ABC data:", !!xyzSeesAbc);

    const passed =
      !!abcOwnData &&
      !abcSeesXyz &&
      !!xyzOwnData &&
      !xyzSeesAbc;

    console.log(
      passed
        ? "PASS: Database separation test passed."
        : "FAIL: Database separation test failed."
    );

    if (!passed) process.exitCode = 1;

  } catch (error) {
    console.error("Isolation test failed:", error.message);
    process.exitCode = 1;
  } finally {
    await closeAllConnections();
  }
}

testIsolation();

