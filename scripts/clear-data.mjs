import fs from "node:fs";
import { Pool } from "@neondatabase/serverless";

if (typeof process.loadEnvFile === "function") {
  if (fs.existsSync(".env.local")) {
    process.loadEnvFile(".env.local");
  } else if (fs.existsSync(".env")) {
    process.loadEnvFile(".env");
  }
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function clearData() {
  const client = await pool.connect();
  try {
    console.log("🧹 Clearing orders and customers from database...");

    // 1. Wipe orders and customers (CASCADE cleanly handles foreign key relations)
    // Note: The 'users' table is NOT touched, so your admin login remains active!
    await client.query(
      "TRUNCATE TABLE orders, customers, inventory_logs CASCADE;"
    );

    // 2. Reset inventory stock to starting numbers for fresh testing
    await client.query(`
      UPDATE inventory SET stock = 50 WHERE id = 'round_5gal';
      UPDATE inventory SET stock = 30 WHERE id = 'slim_5gal';
      UPDATE inventory SET stock = 120 WHERE id = 'bottled_500ml';
      UPDATE inventory SET stock = 60 WHERE id = 'bottled_1l';
    `);

    console.log("✅ Orders and customers wiped successfully!");
    console.log("📦 Inventory stock reset to default buffer levels.");
    console.log("👤 Admin user preserved.");
  } catch (error) {
    console.error("Cleanup Error:", error);
  } finally {
    client.release();
    await pool.end();
  }
}

clearData();
