"use server";

import pool from "../db";
import { getSession } from "../session";
import type { ActionResult, InventoryLog } from "../definitions";
import { fetchInventoryLogs } from "../data";
import z from "zod";
import { authorizePinAction, revalidateDashboard, verifyAdminPin } from "./utils";
import { pinRateLimiter } from "../rate-limit";

const updateInventoryStockSchema = z.object({
  itemId: z.string().trim().min(1, "Item ID is required."),
  newStock: z.coerce.number().int().min(0, "Stock cannot be negative."),
});



export async function updateInventoryStock(
  itemId: unknown,
  newStock: unknown,
  pin: unknown
): Promise<ActionResult<{ newStock: number }>> {
  const guard = await authorizePinAction(pin);
  if (!guard.ok) return { success: false, error: guard.error };

  const parsed = updateInventoryStockSchema.safeParse({ itemId, newStock });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid stock value." };
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const prevRes = await client.query<{ stock: number }>(
      `SELECT stock FROM inventory WHERE id = $1 FOR UPDATE`,
      [parsed.data.itemId]
    );

    if (prevRes.rowCount === 0) {
      await client.query("ROLLBACK").catch(() => { });
      return { success: false, error: "Inventory item not found." };
    }

    const previousStock = prevRes.rows[0].stock;
    const newStock = parsed.data.newStock;
    const delta = newStock - previousStock;

    await client.query(
      `UPDATE inventory
      SET stock = $2, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1`,
      [parsed.data.itemId, newStock]
    );

    if (delta !== 0) {
      await client.query(
        `INSERT INTO inventory_logs (item_id, change_qty, previous_stock, new_stock, reason, notes)
        VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          parsed.data.itemId,
          delta,
          previousStock,
          newStock,
          delta > 0 ? "restock" : "manual_adjustment",
          "Manual Adjustment"
        ]
      );
    }

    await client.query("COMMIT");
    revalidateDashboard();
    return { success: true, data: { newStock } };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => { });
    console.error("Database Error [updateInventoryStock]:", error);
    return { success: false, error: "Failed to update inventory stock." };
  } finally {
    client.release();
  }
}

const adjustInventoryStockSchema = z.object({
  itemId: z.string().trim().min(1, "Item ID is required."),
  delta: z.coerce.number().int()
});

export async function adjustInventoryStock(
  itemId: string,
  delta: number,
  notes: string = "Manual adjustment"
): Promise<ActionResult<{ newStock: number }>> {
  const session = await getSession();
  if (!session) return { success: false, error: "Unauthorized" };
  const parsed = adjustInventoryStockSchema.safeParse({ itemId, delta });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid adjustment delta.",
    };
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Atomically increment/decrement stock with row-level lock
    const res = await client.query<{ previous_stock: number; new_stock: number }>(
      `WITH prev AS (
         SELECT stock FROM inventory WHERE id = $1 FOR UPDATE
       )
       UPDATE inventory i
       SET stock = GREATEST(0, i.stock + $2),
           updated_at = CURRENT_TIMESTAMP
       FROM prev
       WHERE i.id = $1
       RETURNING prev.stock AS previous_stock, i.stock AS new_stock`,
      [parsed.data.itemId, parsed.data.delta]
    );
    if (res.rowCount === 0) {
      await client.query("ROLLBACK").catch(() => { });
      return { success: false, error: "Inventory item not found." };
    }
    const { previous_stock, new_stock } = res.rows[0];
    const actualDelta = new_stock - previous_stock;
    if (actualDelta !== 0) {
      await client.query(
        `INSERT INTO inventory_logs (item_id, change_qty, previous_stock, new_stock, reason, notes)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          parsed.data.itemId,
          actualDelta,
          previous_stock,
          new_stock,
          actualDelta > 0 ? "restock" : "manual_adjustment",
          notes,
        ]
      );
    }
    await client.query("COMMIT");
    revalidateDashboard();
    return { success: true, data: { newStock: new_stock } };
  } catch (error: unknown) {
    await client.query("ROLLBACK").catch(() => { });
    console.error("Database Error [adjustInventoryStock]:", error);
    return { success: false, error: "Failed to adjust inventory stock." };
  } finally {
    client.release();
  }
}


export async function getInventoryLogsAction(
  itemId?: string,
  page: number = 1,
  pageSize: number = 10
): Promise<
  ActionResult<{
    logs: InventoryLog[];
    totalCount: number;
    totalPages: number;
    currentPage: number;
  }>
> {
  const session = await getSession();
  if (!session) return { success: false, error: "Unauthorized" };

  try {
    const result = await fetchInventoryLogs(itemId, page, pageSize);
    return { success: true, data: result };
  } catch (error) {
    console.error("Database Error [getInventoryLogsAction]:", error);
    return { success: false, error: "Failed to fetch inventory logs." };
  }
}
