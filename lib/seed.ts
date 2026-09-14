import pool from "./db";
import bcrypt from "bcryptjs";

export async function seedDatabase() {
  const client = await pool.connect();

  try {
    // 1. Enable UUID extension for unique IDs
    await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

    // 2. Create Users Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 3. Create Customers Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS customers (
        id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        address TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 4. Create Orders Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
        order_type VARCHAR(20) NOT NULL CHECK (order_type IN ('delivery', 'pickup')),
        round_refill_qty INT DEFAULT 0,
        slim_refill_qty INT DEFAULT 0,
        new_round_qty INT DEFAULT 0,
        new_slim_qty INT DEFAULT 0,
        total_amount NUMERIC(10, 2) NOT NULL,
        payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('cash', 'gcash')),
        payment_status VARCHAR(20) NOT NULL CHECK (payment_status IN ('paid', 'unpaid')),
        status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'delivered', 'cancelled')),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 5. Seed Initial User (Admin/Staff)
    const hashedPassword = await bcrypt.hash("admin123", 10);
    await client.query(`
      INSERT INTO users (name, email, password)
      VALUES ('Staff Admin', 'admin@waterstation.com', '${hashedPassword}')
      ON CONFLICT (email) DO NOTHING;
    `);

    // 6. Seed Sample Customers
    const customerInsert = await client.query(`
      INSERT INTO customers (name, phone, address)
      VALUES 
        ('Juan Dela Cruz', '0917-123-4567', '123 Sampaguita St., Brgy. 171, Caloocan City'),
        ('Maria Santos', '0918-987-6543', 'Block 4 Lot 12 Phase 2, Camarin, Caloocan City'),
        ('Pedro Penduko', '0922-555-7890', '45 Bagong Silang, Caloocan City')
      RETURNING id, name;
    `);

    // Only seed orders if customers were freshly inserted
    if (customerInsert.rows.length > 0) {
      const juanId = customerInsert.rows[0].id;
      const mariaId = customerInsert.rows[1].id;
      const pedroId = customerInsert.rows[2].id;

      // 7. Seed Sample Orders
      await client.query(`
        INSERT INTO orders (
          customer_id, order_type, round_refill_qty, slim_refill_qty, 
          new_round_qty, new_slim_qty, total_amount, payment_method, 
          payment_status, status
        )
        VALUES 
          ('${juanId}', 'delivery', 3, 0, 0, 0, 120.00, 'cash', 'paid', 'delivered'),
          ('${mariaId}', 'delivery', 1, 0, 0, 1, 240.00, 'gcash', 'paid', 'pending'),
          ('${pedroId}', 'delivery', 2, 0, 0, 0, 70.00, 'cash', 'unpaid', 'delivered');
      `);
    }

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  } finally {
    client.release();
  }
}
