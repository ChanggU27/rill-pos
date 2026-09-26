import { Pool } from "@neondatabase/serverless";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function wipeData() {
  console.log("🧹 Wiping dummy orders and customers...");

  try {
    // Using CASCADE ensures dependent relations are cleanly wiped.
    // We intentionally DO NOT truncate the 'users' table so you don't lose admin access!
    await pool.query("TRUNCATE TABLE orders, customers CASCADE;");

    console.log("✅ Database is completely clean and ready for production!");
    console.log(
      "ℹ️  Your Admin User account was preserved so you can still log in.",
    );
  } catch (error) {
    console.error("❌ Failed to wipe data:", error);
  } finally {
    await pool.end();
  }
}

wipeData();
