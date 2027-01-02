import fs from "node:fs";
import bcrypt from "bcryptjs";
import { Pool } from "@neondatabase/serverless";

if (typeof process.loadEnvFile === "function") {
  if (fs.existsSync(".env.local")) {
    process.loadEnvFile(".env.local");
  } else if (fs.existsSync(".env")) {
    process.loadEnvFile(".env");
  }
}

const connectionString =
  process.env.DATABASE_URL || process.env.DATABASE_URL_POOLED;
const name = process.env.USER_NAME?.trim() || "Admin";
const username = process.env.USER_USERNAME?.trim().toLowerCase();
const email = process.env.USER_EMAIL?.trim().toLowerCase() || null;
const password = process.env.USER_PASSWORD;

if (!connectionString) {
  console.error("Error: DATABASE_URL or DATABASE_URL_POOLED is required.");
  process.exit(1);
}

if (!username || !password) {
  console.error("Error: USER_USERNAME and USER_PASSWORD are required.");
  process.exit(1);
}

const pool = new Pool({ connectionString });

async function createUser() {
  try {
    const hash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users (name, username, email, password)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (username) DO NOTHING
       RETURNING id, username`,
      [name, username, email, hash]
    );

    if (result.rowCount === 0) {
      console.log(`User "${username}" already exists.`);
      return;
    }

    console.log(`Created user "${result.rows[0].username}".`);
  } catch (error) {
    console.error("Failed to create user:", error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

createUser();
