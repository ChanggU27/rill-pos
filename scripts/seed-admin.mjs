import fs from "node:fs";
import { Pool } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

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

async function seedAdmin() {
    const username = (process.env.ADMIN_USERNAME || "admin").trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "admin1234";
    const name = process.env.ADMIN_NAME || "Station Manager";

    if (
        process.env.NODE_ENV === "production" &&
        !process.env.ADMIN_PASSWORD &&
        password === "admin1234"
    ) {
        console.error(
            "❌ Refusing to seed default password in production.",
            "Please set ADMIN_PASSWORD environment variable."
        );
        process.exit(1);
    }

    console.log(`👤 Bootstrapping admin user "${username}"...`);

    const client = await pool.connect();
    try {
        // 1. Ensure uuid extension and users table exist
        await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
        await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        username VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

        // Ensure username column exists if migrating an older users schema
        await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS username VARCHAR(255) UNIQUE;
    `);

        // 2. Hash password with bcrypt (10 rounds)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Insert or update the administrator account
        await client.query(
            `
      INSERT INTO users (name, username, password)
      VALUES ($1, $2, $3)
      ON CONFLICT (username) 
      DO UPDATE SET password = EXCLUDED.password, name = EXCLUDED.name;
    `,
            [name, username, hashedPassword]
        );

        console.log(`✅ Admin account "${username}" successfully configured!`);
        console.log(`🔑 Initial password: ${password}`);
        console.log(
            `⚠️  Remember to change the password or specify ADMIN_PASSWORD in production environment variables.`
        );
    } catch (error) {
        console.error("❌ Failed to seed admin user:", error);
        process.exit(1);
    } finally {
        client.release();
        await pool.end();
    }
}

seedAdmin();
