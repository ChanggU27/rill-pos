import fs from "node:fs";
import { Pool } from "@neondatabase/serverless";

// Load environment variables if available locally
if (typeof process.loadEnvFile === "function") {
  if (fs.existsSync(".env.local")) {
    process.loadEnvFile(".env.local");
  } else if (fs.existsSync(".env")) {
    process.loadEnvFile(".env");
  }
}

const cliArg = process.argv.slice(2).find((arg) => arg.startsWith("postgres"));
const connectionString =
  cliArg ||
  process.env.DATABASE_URL ||
  process.env.DATABASE_URL_POOLED;
if (!connectionString) {
  console.error("Error: DATABASE_URL or connection string is required.");
  process.exit(1);
}

try {
  const urlObj = new URL(connectionString);
  console.log(`📡 Target host: ${urlObj.host}`);
} catch {
  // ignore parse error if unusual format
}
const pool = new Pool({ connectionString });


async function migrate() {
  const client = await pool.connect();
  try {
    console.log("Running database migration on target database...");
    await client.query("BEGIN");

    await client.query(`
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
      CREATE EXTENSION IF NOT EXISTS pgcrypto;

      CREATE TABLE IF NOT EXISTS users (
        id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        username VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS customers (
        id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(50),
        address TEXT,
        notes TEXT,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS orders (
        id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
        order_type VARCHAR(20) NOT NULL DEFAULT 'delivery',
        water_type VARCHAR(20) DEFAULT 'mineral',
        round_refill_qty INT DEFAULT 0,
        slim_refill_qty INT DEFAULT 0,
        new_round_qty INT DEFAULT 0,
        new_slim_qty INT DEFAULT 0,
        bottled_500ml_qty INT DEFAULT 0,
        bottled_1l_qty INT DEFAULT 0,
        total_amount NUMERIC(10, 2) NOT NULL,
        payment_method VARCHAR(20) NOT NULL DEFAULT 'cash',
        payment_status VARCHAR(20) NOT NULL DEFAULT 'paid',
        status VARCHAR(50) DEFAULT 'completed',
        notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS inventory (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        category VARCHAR(50) NOT NULL,
        stock INT NOT NULL DEFAULT 0,
        low_stock_threshold INT NOT NULL DEFAULT 10,
        unit VARCHAR(20) NOT NULL DEFAULT 'units',
        unit_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      INSERT INTO inventory (id, name, category, stock, low_stock_threshold, unit, unit_price)
      VALUES 
        ('round_5gal', 'Round 5-Gallon Container', 'container', 50, 15, 'units', 150),
        ('slim_5gal', 'Slim 5-Gallon Container', 'container', 30, 15, 'units', 150),
        ('bottled_500ml', 'Bottled Water (500ml)', 'bottled_water', 120, 48, 'bottles', 10),
        ('bottled_1l', 'Bottled Water (1 Liter)', 'bottled_water', 60, 48, 'bottles', 15)
      ON CONFLICT (id) DO NOTHING;

      CREATE TABLE IF NOT EXISTS inventory_logs (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        item_id VARCHAR(50) NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
        change_qty INT NOT NULL,
        previous_stock INT NOT NULL,
        new_stock INT NOT NULL,
        reason VARCHAR(50) NOT NULL,
        reference_id VARCHAR(100),
        notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS station_pricing (
        id VARCHAR(50) PRIMARY KEY,
        price NUMERIC(10, 2) NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      INSERT INTO station_pricing (id, price)
      VALUES
        ('refill_delivery', 30),
        ('refill_walk_in', 15),
        ('round_container', 150),
        ('slim_container', 150),
        ('bottled_500ml', 10),
        ('bottled_1l', 15)
      ON CONFLICT (id) DO NOTHING;

      CREATE INDEX IF NOT EXISTS idx_customers_is_active ON customers(is_active);
      CREATE INDEX IF NOT EXISTS idx_inventory_logs_created_at ON inventory_logs(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_inventory_logs_item ON inventory_logs(item_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_orders_active_created ON orders (created_at DESC) WHERE status != 'cancelled';
      CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);

      ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_order_type_check;
      ALTER TABLE orders ADD CONSTRAINT orders_order_type_check CHECK (order_type IN ('delivery', 'walk_in'));
    `);

    await client.query("COMMIT");
    console.log("✅ All tables, pricing, and indexes created successfully!");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("❌ Migration failed:", error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

migrate();
