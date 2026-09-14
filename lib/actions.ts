"use server";

import pool from "./db";
import { revalidatePath } from "next/cache";

const ADMIN_PIN = process.env.MANAGER_PIN;

/**
 * Server action to mark an order as paid in the database.
 */
export async function markOrderPaid(
  orderId: string,
  paymentMethod: "cash" | "online" = "cash",
) {
  const method = paymentMethod === "online" ? "gcash" : "cash";
  const client = await pool.connect();
  try {
    await client.query(
      `UPDATE orders 
        SET payment_status = 'paid', 
          payment_method = $2, 
          status= 'delivered', 
          updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1`,
      [orderId, method],
    );

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Database Error [markOrderPaid]:", error);
    throw new Error("Failed to update payment status.");
  } finally {
    client.release();
  }
}

export async function revertOrderToUnpaid(orderId: string, pin: string) {
  const adminPin = process.env.ADMIN_PIN;

  if (pin !== adminPin) {
    return { success: false, error: "Incorrect PIN. Action Denied." };
  }

  const client = await pool.connect();
  try {
    await client.query(
      `UPDATE orders
      SET payment_status = 'unpaid', status = 'pending', updated_at = CURRENT_TIMESTAMP
      WHERE id = $1`,
    );

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Database Error [revertOrderToUnpaid]:", error);
    throw new Error("Failed to revert order.");
  } finally {
    client.release();
  }
}

export async function cancelOrder(orderId: string, pin: string) {
  const adminPin = process.env.ADMIN_PIN;

  if (pin !== adminPin) {
    return { success: false, error: "Incorrect PIN. Action Denied." };
  }

  const client = await pool.connect();
  try {
    await client.query(
      `UPDATE orders 
       SET status = 'cancelled', payment_status = 'unpaid', updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1`,
      [orderId],
    );
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Database Error [cancelOrder]:", error);
    throw new Error("Failed to cancel order.");
  } finally {
    client.release();
  }
}
