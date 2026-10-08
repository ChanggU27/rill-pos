import pool from "./db";

export async function seedDatabase() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("seedDatabase() cannot be executed in a production environment.");
  }

  const client = await pool.connect();

  try {
    // 1. Enable UUID extension
    await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

    // 2. Users Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        username VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 3. Customers Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS customers (
        id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        address TEXT NOT NULL,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 4. Orders Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
        order_type VARCHAR(20) NOT NULL DEFAULT 'delivery' CHECK (order_type IN ('delivery', 'pickup')),
        water_type VARCHAR(20) DEFAULT 'mineral',
        round_refill_qty INT DEFAULT 0,
        slim_refill_qty INT DEFAULT 0,
        new_round_qty INT DEFAULT 0,
        new_slim_qty INT DEFAULT 0,
        total_amount NUMERIC(10, 2) NOT NULL,
        payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('cash', 'online')),
        payment_status VARCHAR(20) NOT NULL CHECK (payment_status IN ('paid', 'unpaid')),
        status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'delivered', 'cancelled')),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 5. Database Indexes
    // Developer note: Foreign keys and date ranges are the most frequent filters in our queries.
    // Indexing these keeps the dashboard fast even when order history reaches tens of thousands of rows.
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);
      CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status, payment_status);
      CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name);
      CREATE INDEX IF NOT EXISTS idx_customers_is_active ON customers(is_active);
    `);

    // 6. Clear out mock orders and customers
    await client.query(`TRUNCATE TABLE orders, customers CASCADE;`);

    // 7. Update constraint on empty table
    await client.query(`
      ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_method_check;
      ALTER TABLE orders ADD CONSTRAINT orders_payment_method_check CHECK (payment_method IN ('cash', 'online'));
    `);

    console.log(
      "Database initialized with indexes and mineral delivery defaults!",
    );
  } catch (error) {
    console.error("Error resetting database:", error);
    throw error;
  } finally {
    client.release();
  }
}
