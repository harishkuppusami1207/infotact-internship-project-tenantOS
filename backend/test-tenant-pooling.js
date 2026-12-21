
require("dotenv").config();

const {
  connectMaster,
  getTenantConnection,
  getPoolInfo,
  closeAllConnections
} = require("./config/tenantDB");

async function testTenantPooling() {
  try {
    await connectMaster();

    const abcDb1 = getTenantConnection("tenant_abc");
    const abcDb2 = getTenantConnection("tenant_abc");
    const xyzDb = getTenantConnection("tenant_xyz");

    console.log("ABC connection reused:", abcDb1 === abcDb2);
    console.log("ABC and XYZ are separate DB handles:", abcDb1 !== xyzDb);

    console.log("Pool information:", getPoolInfo());
  } catch (error) {
    console.error("Pooling test failed:", error.message);
    process.exitCode = 1;
  } finally {
    await closeAllConnections();
  }
}

testTenantPooling();

