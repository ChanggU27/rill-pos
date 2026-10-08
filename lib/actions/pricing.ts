"use server";

import pool from "../db";
import { getSession } from "../session";
import type { ActionResult } from "../definitions";
import { authorizePinAction, revalidateDashboard, verifyAdminPin } from "./utils";
import { pinRateLimiter } from "../rate-limit";
import { z } from "zod";

const VALID_PRICING_KEYS = [
  "refill",
  "round_container",
  "slim_container",
  "bottled_500ml",
  "bottled_1l",
] as const;

const UpdateStationPricesSchema = z.object({
  pin: z.string().min(4, "Admin PIN required."),
  prices: z.record(
    z.enum(VALID_PRICING_KEYS, { message: "Invalid product item key." }),
    z.coerce.number().min(0, "Price must be 0 or greater.")
  ),
});

export type UpdateStationPricesInput = z.infer<typeof UpdateStationPricesSchema>

export async function updateStationPrices(
  input: UpdateStationPricesInput
): Promise<ActionResult> {
  const guard = await authorizePinAction(input?.pin);
  if (!guard.ok) return { success: false, error: guard.error };

  const parsed = UpdateStationPricesSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid price data." };
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    for (const [id, price] of Object.entries(parsed.data.prices)) {
      await client.query(
        `INSERT INTO station_pricing (id, price, updated_at)
         VALUES ($1, $2, CURRENT_TIMESTAMP)
         ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, updated_at = CURRENT_TIMESTAMP
        `,
        [id, price]
      );

      // Keep inventory unit_price synced for corresponding physical catalog items
      const inventoryMapping: Record<string, string> = {
        round_container: "round_5gal",
        slim_container: "slim_5gal",
        bottled_500ml: "bottled_500ml",
        bottled_1l: "bottled_1l",
      }

      const inventoryId = inventoryMapping[id];
      if (inventoryId) {
        await client.query(
          "UPDATE inventory SET unit_price = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2",
          [price, inventoryId]
        )
      }
    }

    await client.query("COMMIT");
    revalidateDashboard();
    return { success: true }
  } catch (error) {
    await client.query("ROLLBACK").catch(() => { });
    console.error("Database Error [updateStationPrices]:", error);
    return { success: false, error: "Unable to update prices." }
  } finally {
    client.release();
  }
}