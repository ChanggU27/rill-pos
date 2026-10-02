"use server";

import pool from "../db";
import bcrypt from "bcryptjs";
import { createSessionCookie, destroySessionCookie } from "../session";
import type { ActionResult } from "../definitions";
import z from "zod";
import { loginRateLimiter } from "../rate-limit";
import { revalidateDashboard } from "./utils";

const LoginSchema = z.object({
  username: z.string().trim().min(1, "Invalid username format").toLowerCase(),
  password: z.string().min(1, "Password is required."),
  rememberMe: z.boolean().optional().default(true)
});

export type LoginInput = z.infer<typeof LoginSchema>;

// Dummy bcrypt hash to guarantee constant-time execution (~100-200ms)
// whether an account exists or not, preventing username enumeration timing attacks.
const DUMMY_BCRYPT_HASH =
  "$2a$10$wKx6kHjQpXy8i9A1b2c3d.E5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t";

export async function loginUser(
  rawInput: LoginInput
): Promise<ActionResult<{ userId: string }>> {
  const parseResult = LoginSchema.safeParse(rawInput);
  if (!parseResult.success) {
    return { success: false, error: "Invalid username or password." };
  }

  const { username, password, rememberMe } = parseResult.data;

  // Rate limit by username before hitting the database or executing expensive password hashing
  const { success: withinLimits } = await loginRateLimiter.limit(username);
  if (!withinLimits) {
    return {
      success: false,
      error: "Too many attempts. Please try again later."
    };
  }

  try {
    const result = await pool.query<{
      id: string;
      name: string;
      username: string;
      password: string;
    }>(
      `SELECT id, name, username, password FROM users WHERE username = $1 LIMIT 1`,
      [username]
    );

    const user = result.rows[0];

    // Mitigate timing attacks: compare against dummy hash when user is not found
    const hashToCompare = user ? user.password : DUMMY_BCRYPT_HASH;
    const isPasswordValid = await bcrypt.compare(password, hashToCompare);

    if (!user || !isPasswordValid) {
      return { success: false, error: "Invalid username or password." };
    }

    // Issue HTTP-only, signed session cookie
    await createSessionCookie(
      { id: user.id, username: user.username, name: user.name },
      rememberMe
    );

    return { success: true, data: { userId: user.id } };
  } catch (error) {
    console.error("Database Error [loginUser]:", error);
    return {
      success: false,
      error: "Unable to sign in at this time. Please try again."
    };
  }
}

export async function logoutUser(): Promise<void> {
  await destroySessionCookie();
  revalidateDashboard();
}
