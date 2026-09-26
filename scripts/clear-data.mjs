import { Pool } from "@neondatabase/serverless";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function clearData() {
  const client = await pool.connect();
  try {
    console.log("Clearing orders from database...");

    // 1. Wipes all orders cleanly (leaves customers intact)
    await client.query("TRUNCATE TABLE orders CASCADE;");

    console.log(
      "✅ All orders cleared successfully! Your customers list remains intact.",
    );
  } catch (error) {
    console.error("Cleanup Error:", error);
  } finally {
    client.release();
    await pool.end();
  }
}

clearData();
