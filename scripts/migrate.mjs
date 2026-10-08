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

const connectionString =
    process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL;

if (!connectionString) {
    console.error("❌ Error: DATABASE_URL or DATABASE_URL_POOLED is required.");
    process.exit(1);
}

const pool = new Pool({ connectionString });

async function migrate() {
    const client = await pool.connect();
    try {
        console.log("Running migrations...");
        await client.query("BEGIN");

        await client.query(`
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS bottled_500ml_qty INT DEFAULT 0;
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS bottled_1l_qty INT DEFAULT 0;
      ALTER TABLE customers ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;
      UPDATE customers SET is_active = TRUE WHERE is_active IS NULL;
      CREATE INDEX IF NOT EXISTS idx_customers_is_active ON customers(is_active);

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
        ('refill', 35),
        ('round_container', 150),
        ('slim_container', 150),
        ('bottled_500ml', 10),
        ('bottled_1l', 15)
      ON CONFLICT (id) DO NOTHING;

      CREATE INDEX IF NOT EXISTS idx_inventory_logs_created_at ON inventory_logs(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_inventory_logs_item ON inventory_logs(item_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_orders_active_created ON orders (created_at DESC) WHERE status != 'cancelled';
    `);

        await client.query("COMMIT");
        console.log("✅ Migrations completed successfully.");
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
