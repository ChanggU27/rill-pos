"use server";

import pool from "./db";
import { revalidatePath } from "next/cache";

/**
 * Server action to mark an order as paid in the database.
 * Updates payment_status to 'paid' and triggers immediate cache revalidation.
 */
export async function markOrderPaid(orderId: string) {
  const client = await pool.connect();
  try {
    await client.query(
      `UPDATE orders 
       SET payment_status = 'paid', updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1`,
      [orderId],
    );

    // Revalidate dashboard so all metrics & order rows refresh instantly
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Database Error [markOrderPaid]:", error);
    throw new Error("Failed to update payment status.");
  } finally {
    client.release();
  }
}
