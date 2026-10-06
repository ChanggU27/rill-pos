"use server";

import pool from "../db";
import { getSession } from "../session";
import type { ActionResult } from "../definitions";
import { revalidateDashboard } from "./utils";
import z from "zod";

const UpdatePricingSchema = z.record(
  z.string(),
  z.coerce.number().min(0, "Price must be 0 or greater")
);

export async function updateStationPrices(
  newPrices: Record<string, number | "">
): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return { success: false, error: "Unauthorized" };

  const parsed = UpdatePricingSchema.safeParse(newPrices);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid prices."
    };
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    for (const [id, price] of Object.entries(parsed.data)) {
      await client.query(
        `INSERT INTO station_pricing (id, price, updated_at)
         VALUES ($1, $2, CURRENT_TIMESTAMP)
         ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, updated_at = CURRENT_TIMESTAMP`,
        [id, price]
      );

      // Keep inventory unit_price synced for physical items
      if (id === "round_container") {
        await client.query(
          "UPDATE inventory SET unit_price = $1, updated_at = CURRENT_TIMESTAMP WHERE id = 'round_5gal'",
          [price]
        );
      } else if (id === "slim_container") {
        await client.query(
          "UPDATE inventory SET unit_price = $1, updated_at = CURRENT_TIMESTAMP WHERE id = 'slim_5gal'",
          [price]
        );
      } else if (id === "bottled_500ml") {
        await client.query(
          "UPDATE inventory SET unit_price = $1, updated_at = CURRENT_TIMESTAMP WHERE id = 'bottled_500ml'",
          [price]
        );
      } else if (id === "bottled_1l") {
        await client.query(
          "UPDATE inventory SET unit_price = $1, updated_at = CURRENT_TIMESTAMP WHERE id = 'bottled_1l'",
          [price]
        );
      }
    }

    await client.query("COMMIT");
    revalidateDashboard();
    return { success: true };
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Database Error [updateStationPrices]:", error);
    return { success: false, error: "Failed to update prices." };
  } finally {
    client.release();
  }
}
