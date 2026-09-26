import { Pool } from "@neondatabase/serverless";
import { PRICING } from "../lib/definitions";

// The script will use the DATABASE_URL passed via the --env-file flag
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Random Helpers
const randomInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;
const randomChance = (percent: number) => Math.random() < percent / 100;
const randomItem = <T>(arr: T[]): T => arr[randomInt(0, arr.length - 1)];

const dummyCustomers = [
  {
    name: "Juan Dela Cruz",
    phone: "0917-123-4567",
    address: "123 Mabini St, Brgy 1",
  },
  {
    name: "Maria Santos",
    phone: "0918-234-5678",
    address: "456 Rizal Ave, Brgy 2",
  },
  {
    name: "Pedro Penduko",
    phone: "0919-345-6789",
    address: "789 Luna St, Brgy 3",
  },
  {
    name: "Luzviminda Garcia",
    phone: "0920-456-7890",
    address: "321 Bonifacio St, Brgy 4",
  },
  {
    name: "Makati Med Clinic",
    phone: "0921-567-8901",
    address: "555 Ayala Ave",
  }, // Business
  {
    name: "Sari-Sari Store Ni Aling Nena",
    phone: "0922-678-9012",
    address: "Corner Quezon St",
  }, // Business
  { name: "Jose Reyes", phone: "0923-789-0123", address: "99 Burgos St" },
  { name: "Ana Bautista", phone: "0924-890-1234", address: "12 Escolta St" },
  {
    name: "Ramon Villanueva",
    phone: "0925-901-2345",
    address: "34 Roxas Blvd",
  },
  { name: "Elena Cruz", phone: "0926-012-3456", address: "56 Taft Ave" },
];

async function simulateOrders() {
  console.log("Wiping database for a clean slate...");
  await pool.query("TRUNCATE TABLE customers CASCADE"); // This wipes orders automatically!

  console.log("Seeding 10 dummy customers...");
  const customerIds: string[] = [];
  for (const c of dummyCustomers) {
    const res = await pool.query(
      "INSERT INTO customers (name, phone, address) VALUES ($1, $2, $3) RETURNING id",
      [c.name, c.phone, c.address],
    );
    customerIds.push(res.rows[0].id);
  }

  const now = new Date();
  const startDate = new Date();
  startDate.setFullYear(now.getFullYear() - 3);

  let totalOrders = 0;
  let totalRevenue = 0;

  console.log(
    `Simulating 3 years of orders... (${startDate.toDateString()} to ${now.toDateString()})`,
  );

  let placeholders: string[] = [];
  let values: any[] = [];
  let valIndex = 1;

  for (let d = new Date(startDate); d <= now; d.setDate(d.getDate() + 1)) {
    const month = d.getMonth();
    const dayOfWeek = d.getDay();

    let baseOrders = randomInt(5, 12);
    if (month >= 2 && month <= 4) baseOrders = Math.floor(baseOrders * 1.5);
    if (dayOfWeek === 6) baseOrders = Math.floor(baseOrders * 1.2);
    if (dayOfWeek === 0) baseOrders = Math.floor(baseOrders * 0.5);

    for (let i = 0; i < baseOrders; i++) {
      const customerId = randomItem(customerIds);
      const isBusiness = randomChance(10); // 10% chance it's a large business order

      let roundRefill = isBusiness ? randomInt(3, 12) : randomInt(1, 3);
      let slimRefill = randomChance(30) ? randomInt(1, 2) : 0;

      if (randomChance(10)) {
        roundRefill = 0;
        slimRefill = randomInt(1, 4);
      }

      let newRound = randomChance(5) ? randomInt(1, 2) : 0;
      let newSlim = randomChance(2) ? 1 : 0;

      if (roundRefill + slimRefill + newRound + newSlim === 0) roundRefill = 1;

      const totalAmount =
        roundRefill * PRICING.refill +
        slimRefill * PRICING.refill +
        newRound * PRICING.containers.round +
        newSlim * PRICING.containers.slim;

      const paymentMethod = randomChance(80) ? "cash" : "online";
      const paymentStatus = randomChance(95) ? "paid" : "unpaid";
      const status = randomChance(2) ? "cancelled" : "delivered";

      const orderTime = new Date(d);
      orderTime.setHours(randomInt(8, 18), randomInt(0, 59), randomInt(0, 59));
      const isoTime = orderTime.toISOString();

      // 13 Parameters (Now includes updated_at correctly!)
      placeholders.push(
        `($${valIndex++}, $${valIndex++}, $${valIndex++}, $${valIndex++}, $${valIndex++}, $${valIndex++}, $${valIndex++}, $${valIndex++}, $${valIndex++}, $${valIndex++}, $${valIndex++}, $${valIndex++}, $${valIndex++})`,
      );
      values.push(
        customerId,
        "delivery",
        "mineral",
        roundRefill,
        slimRefill,
        newRound,
        newSlim,
        totalAmount,
        paymentMethod,
        paymentStatus,
        status,
        isoTime,
        isoTime, // passed twice!
      );

      totalOrders++;
      if (status !== "cancelled" && paymentStatus === "paid") {
        totalRevenue += totalAmount;
      }

      // Flush every 500 records
      if (placeholders.length >= 500) {
        await pool.query(
          `INSERT INTO orders (
            customer_id, order_type, water_type, round_refill_qty, slim_refill_qty,
            new_round_qty, new_slim_qty, total_amount, payment_method,
            payment_status, status, created_at, updated_at
        ) VALUES ${placeholders.join(", ")}`,
          values,
        );
        process.stdout.write(`\rInserted ${totalOrders} orders...`);
        placeholders = [];
        values = [];
        valIndex = 1;
      }
    }
  }

  // Flush remaining
  if (placeholders.length > 0) {
    await pool.query(
      `INSERT INTO orders (
        customer_id, order_type, water_type, round_refill_qty, slim_refill_qty,
        new_round_qty, new_slim_qty, total_amount, payment_method,
        payment_status, status, created_at, updated_at
      ) VALUES ${placeholders.join(", ")}`,
      values,
    );
  }

  console.log("\n✅ Simulation Complete!");
  console.log(`Created ${totalOrders.toLocaleString()} total orders.`);
  console.log(`Estimated Paid Revenue: ₱${totalRevenue.toLocaleString()}`);
  process.exit(0);
}

simulateOrders().catch(console.error);
