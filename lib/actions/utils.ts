import "server-only";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSession } from "../session";
import { pinRateLimiter } from "../rate-limit";
import crypto from "node:crypto";

export function revalidateDashboard() {
  revalidatePath("/dashboard", "layout");
}

export function verifyAdminPin(pin: string): boolean {
  const adminPin = process.env.ADMIN_PIN;
  if (!adminPin || !pin) return false;

  const trimmedPin = pin.trim();
  const trimmedAdmin = adminPin.trim();

  // Hash both with SHA-256 to ensure identicaly byte lengths for timingsafequeal
  const pinHash = crypto.createHash("sha256").update(trimmedPin).digest();
  const adminHash = crypto.createHash("sha256").update(trimmedAdmin).digest();

  return crypto.timingSafeEqual(pinHash, adminHash)
}

const PinSchema = z.string().regex(/^\d{4,8}$/, "Invalid PIN format.");

export type PinGuardResult = | { ok: true, userId: string } | { ok: false, error: string };

export async function authorizePinAction(rawPin: unknown): Promise<PinGuardResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Unauthorized." };

  const pin = PinSchema.safeParse(rawPin);
  if (!pin.success) return { ok: false, error: "Incorrect PIN. Action Denied." };

  const { success } = await pinRateLimiter.limit(`pin:${session.userId}`)
  if (!success) return { ok: false, error: "Too many attempts. Action temporarily locked." };

  if (!verifyAdminPin(pin.data)) return { ok: false, error: "Incorrect PIN. Action Denied." };

  return { ok: true, userId: session.userId };
}
