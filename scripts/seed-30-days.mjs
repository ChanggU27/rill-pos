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

async function seed30Days() {
  const client = await pool.connect();
  try {
    console.log("Connecting to database...");

    // 1. Get existing customers
    let { rows: customers } = await client.query(
      "SELECT id, name FROM customers",
    );

    if (customers.length === 0) {
      console.log("No customers found. Creating sample customers...");
      const newCustomers = [
        ["Juan Dela Cruz", "09171234567", "Block 4 Lot 12, Phase 2"],
        ["Maria Santos", "09189876543", "142 Rizal St., Poblacion"],
        ["Ricardo Dalisay", "09205551234", "78 Mabini Avenue"],
        ["Elena Gomez", "09998887766", "Unit 3B Sunrise Condominium"],
        [
          "San Antonio Barangay Hall",
          "09173334444",
          "Barangay Center Compound",
        ],
      ];

      for (const [name, phone, address] of newCustomers) {
        const res = await client.query(
          "INSERT INTO customers (name, phone, address) VALUES ($1, $2, $3) RETURNING id, name",
          [name, phone, address],
        );
        customers.push(res.rows[0]);
      }
    }

    console.log(
      `Using ${customers.length} customers to generate 30 days of orders...`,
    );

    const now = new Date();
    let totalInserted = 0;

    // 2. Loop backwards through the last 30 days
    for (let dayOffset = 29; dayOffset >= 0; dayOffset--) {
      // 3 to 7 orders per day
      const ordersCountToday = Math.floor(Math.random() * 5) + 3;

      for (let j = 0; j < ordersCountToday; j++) {
        const customer =
          customers[Math.floor(Math.random() * customers.length)];

        // Random hour between 8 AM and 7 PM (business hours)
        const hour = Math.floor(Math.random() * 11) + 8;
        const minute = Math.floor(Math.random() * 60);

        const orderDate = new Date(now);
        orderDate.setDate(now.getDate() - dayOffset);
        orderDate.setHours(hour, minute, 0, 0);

        // Quantities
        const roundRefill =
          Math.random() > 0.4 ? Math.floor(Math.random() * 4) + 1 : 0;
        const slimRefill =
          Math.random() > 0.3 ? Math.floor(Math.random() * 4) + 1 : 0;
        const safeRound =
          roundRefill === 0 && slimRefill === 0 ? 2 : roundRefill;

        const totalAmount = safeRound * 30 + slimRefill * 30;
        const paymentMethod = Math.random() > 0.3 ? "cash" : "online";
        const isPaid = Math.random() > 0.1; // 90% paid, 10% unpaid credit
        const paymentStatus = isPaid ? "paid" : "unpaid";
        const orderStatus = isPaid ? "delivered" : "pending";

        await client.query(
          `INSERT INTO orders (
            customer_id, order_type, water_type, round_refill_qty, slim_refill_qty,
            new_round_qty, new_slim_qty, bottled_500ml_qty, bottled_1l_qty,
            total_amount, payment_method, payment_status, status, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $14)`,
          [
            customer.id,
            "delivery",
            "mineral",
            safeRound,
            slimRefill,
            0,
            0,
            0,
            0,
            totalAmount,
            paymentMethod,
            paymentStatus,
            orderStatus,
            orderDate.toISOString(),
          ],
        );

        totalInserted++;
      }
    }

    console.log(
      `✅ Success! Inserted ${totalInserted} realistic orders spanning the last 30 days.`,
    );
  } catch (error) {
    console.error("Seeding Error:", error);
  } finally {
    client.release();
    await pool.end();
  }
}

seed30Days();
