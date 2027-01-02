"use server";

import pool from "../db";
import { getSession } from "../session";
import { CreateOrderSchema, calculateOrderTotal } from "../definitions";
import type { ActionResult, StationPricing } from "../definitions";
import z from "zod";
import { revalidateDashboard, authorizePinAction } from "./utils";
import type { PoolClient } from "@neondatabase/serverless";
import { fetchStationPricing } from "../data";

interface RetailQuantities {
  roundQty?: number;
  slimQty?: number;
  bottled500mlQty?: number;
  bottled1LQty?: number;
}

async function deductInventoryStock(
  client: PoolClient,
  items: RetailQuantities,
  orderId?: string
): Promise<{ success: boolean; error?: string }> {
  const round = items.roundQty ?? 0;
  const slim = items.slimQty ?? 0;
  const b500 = items.bottled500mlQty ?? 0;
  const b1l = items.bottled1LQty ?? 0;

  if (round === 0 && slim === 0 && b500 === 0 && b1l === 0) {
    return { success: true };
  }

  const { rows } = await client.query<{
    id: string;
    name: string;
    stock: number;
  }>(
    `SELECT id, name, stock
     FROM inventory
     WHERE id IN ('round_5gal', 'slim_5gal', 'bottled_500ml', 'bottled_1l')
     FOR UPDATE`
  );

  const stockMap = new Map(rows.map((r) => [r.id, r]));

  const requestedMap: Record<string, number> = {
    round_5gal: round,
    slim_5gal: slim,
    bottled_500ml: b500,
    bottled_1l: b1l
  };

  for (const [id, reqQty] of Object.entries(requestedMap)) {
    if (reqQty > 0) {
      const item = stockMap.get(id);
      const available = item?.stock ?? 0;
      if (reqQty > available) {
        return {
          success: false,
          error: `Insufficient stock for ${item?.name || id}. Available: ${available}, requested: ${reqQty}.`
        };
      }
    }
  }

  await client.query(
    `UPDATE inventory AS i
     SET stock = i.stock - v.qty,
         updated_at = CURRENT_TIMESTAMP
     FROM (VALUES
       ('round_5gal', $1::int),
       ('slim_5gal', $2::int),
       ('bottled_500ml', $3::int),
       ('bottled_1l', $4::int)
     ) AS v(id, qty)
     WHERE i.id = v.id AND v.qty > 0`,
    [round, slim, b500, b1l]
  );

  for (const [id, qty] of Object.entries(requestedMap)) {
    if (qty > 0) {
      const current = stockMap.get(id)?.stock ?? 0;
      await client.query(
        `INSERT INTO inventory_logs (item_id, change_qty, previous_stock, new_stock, reason, reference_id, notes)
         VALUES ($1, $2, $3, $4, 'pos_sale', $5, $6)`,
        [
          id,
          -qty,
          current,
          current - qty,
          orderId || null,
          `POS sale deduction for order #${orderId ? orderId.slice(0, 8) : ""}`
        ]
      );
    }
  }

  return { success: true };
}

async function restoreInventoryStock(
  client: PoolClient,
  items: RetailQuantities,
  orderId?: string
): Promise<void> {
  const round = items.roundQty ?? 0;
  const slim = items.slimQty ?? 0;
  const b500 = items.bottled500mlQty ?? 0;
  const b1l = items.bottled1LQty ?? 0;

  if (round === 0 && slim === 0 && b500 === 0 && b1l === 0) return;

  const { rows } = await client.query<{ id: string; stock: number }>(
    `SELECT id, stock
     FROM inventory
     WHERE id IN ('round_5gal', 'slim_5gal', 'bottled_500ml', 'bottled_1l')
     FOR UPDATE`
  );
  const stockMap = new Map(rows.map((r) => [r.id, r.stock]));

  await client.query(
    `UPDATE inventory AS i
     SET stock = i.stock + v.qty,
         updated_at = CURRENT_TIMESTAMP
     FROM (VALUES
       ('round_5gal', $1::int),
       ('slim_5gal', $2::int),
       ('bottled_500ml', $3::int),
       ('bottled_1l', $4::int)
     ) AS v(id, qty)
     WHERE i.id = v.id AND v.qty > 0`,
    [round, slim, b500, b1l]
  );

  const restoredMap: Record<string, number> = {
    round_5gal: round,
    slim_5gal: slim,
    bottled_500ml: b500,
    bottled_1l: b1l
  };

  for (const [id, qty] of Object.entries(restoredMap)) {
    if (qty > 0) {
      const current = stockMap.get(id) ?? 0;
      await client.query(
        `INSERT INTO inventory_logs (item_id, change_qty, previous_stock, new_stock, reason, reference_id, notes)
         VALUES ($1, $2, $3, $4, 'order_cancelled', $5, $6)`,
        [
          id,
          qty,
          current,
          current + qty,
          orderId || null,
          `Restored stock from cancelled/reverted order #${orderId ? orderId.slice(0, 8) : ""}`
        ]
      );
    }
  }
}

const markOrderPaidSchema = z.object({
  orderId: z
    .string()
    .regex(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
      "Invalid order ID."
    ),
  paymentMethod: z.enum(["cash", "online"])
});

export async function markOrderPaid(
  orderId: string,
  paymentMethod: "cash" | "online" = "cash"
): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return { success: false, error: "Unauthorized" };

  const parseResult = markOrderPaidSchema.safeParse({ orderId, paymentMethod });
  if (!parseResult.success) {
    return { success: false, error: "Invalid order credentials." };
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query<{
      new_round_qty: number;
      new_slim_qty: number;
      bottled_500ml_qty: number;
      bottled_1l_qty: number;
    }>(
      `UPDATE orders 
       SET payment_status = 'paid', 
           payment_method = $2, 
           status = 'delivered', 
           updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1 AND status != 'cancelled' AND payment_status = 'unpaid'
       RETURNING new_round_qty, new_slim_qty, bottled_500ml_qty, bottled_1l_qty`,
      [parseResult.data.orderId, parseResult.data.paymentMethod]
    );

    if (result.rowCount === 0) {
      await client.query("ROLLBACK").catch(() => { });
      return {
        success: false,
        error: "Order not found or already processed."
      };
    }

    const row = result.rows[0];
    const deduction = await deductInventoryStock(
      client,
      {
        roundQty: row.new_round_qty,
        slimQty: row.new_slim_qty,
        bottled500mlQty: row.bottled_500ml_qty,
        bottled1LQty: row.bottled_1l_qty
      },
      parseResult.data.orderId
    );
    if (!deduction.success) {
      await client.query("ROLLBACK").catch(() => { });
      return { success: false, error: deduction.error };
    }

    await client.query("COMMIT");

    revalidateDashboard();
    return { success: true };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => { });
    console.error("Database Error [markOrderPaid]:", error);
    return { success: false, error: "Failed to update payment status." };
  } finally {
    client.release();
  }
}

const RevertOrderSchema = z.object({
  orderId: z.string().uuid("Invalid order ID format."),
});

export async function revertOrderToUnpaid(
  orderId: unknown,
  pin: unknown
): Promise<ActionResult> {
  const guard = await authorizePinAction(pin);
  if (!guard.ok) return { success: false, error: guard.error };

  const parsed = RevertOrderSchema.safeParse({ orderId });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid request parameters." };
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const orderRes = await client.query<{
      status: string;
      payment_status: string;
      new_round_qty: number;
      new_slim_qty: number;
      bottled_500ml_qty: number;
      bottled_1l_qty: number;
    }>(
      `SELECT status, payment_status, new_round_qty, new_slim_qty, 
              COALESCE(bottled_500ml_qty, 0) AS bottled_500ml_qty, 
              COALESCE(bottled_1l_qty, 0) AS bottled_1l_qty
       FROM orders
       WHERE id = $1
       FOR UPDATE`,
      [parsed.data.orderId]
    );
    if (orderRes.rowCount === 0) {
      await client.query("ROLLBACK").catch(() => { });
      return { success: false, error: "Order not found." };
    }
    const order = orderRes.rows[0];
    if (order.status === "cancelled") {
      await client.query("ROLLBACK").catch(() => { });
      return { success: false, error: "Cancelled orders cannot be reverted to unpaid." };
    }
    if (order.payment_status === "unpaid") {
      await client.query("ROLLBACK").catch(() => { });
      return { success: false, error: "Order is already marked as unpaid." };
    }
    await client.query(
      `UPDATE orders
       SET payment_status = 'unpaid', status = 'pending', updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [parsed.data.orderId]
    );

    await restoreInventoryStock(
      client,
      {
        roundQty: order.new_round_qty,
        slimQty: order.new_slim_qty,
        bottled500mlQty: order.bottled_500ml_qty,
        bottled1LQty: order.bottled_1l_qty,
      },
      parsed.data.orderId
    );
    await client.query("COMMIT");
    revalidateDashboard();
    return { success: true };
  } catch (error: unknown) {
    await client.query("ROLLBACK").catch(() => { });
    console.error("Database Error [revertOrderToUnpaid]:", error);
    return { success: false, error: "Failed to revert order status." };
  } finally {
    client.release();
  }
}

const CancelOrderSchema = z.object({
  orderId: z.string().uuid("Invalid order ID format."),
});

export async function cancelOrder(
  orderId: string,
  pin: string
): Promise<ActionResult> {
  const guard = await authorizePinAction(pin);
  if (!guard.ok) return { success: false, error: guard.error };

  const parsed = CancelOrderSchema.safeParse({ orderId });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid order ID format." };
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const orderRes = await client.query<{
      status: string;
      payment_status: string;
      new_round_qty: number;
      new_slim_qty: number;
      bottled_500ml_qty: number;
      bottled_1l_qty: number;
    }>(
      `SELECT status, payment_status, new_round_qty, new_slim_qty, bottled_500ml_qty, bottled_1l_qty
       FROM orders
       WHERE id = $1
       FOR UPDATE`,
      [orderId]
    );

    if (orderRes.rowCount === 0) {
      await client.query("ROLLBACK").catch(() => { });
      return { success: false, error: "Order not found." };
    }

    const order = orderRes.rows[0];

    if (order.status === "cancelled") {
      await client.query("ROLLBACK").catch(() => { });
      return { success: false, error: "Order is already cancelled." };
    }

    await client.query(
      `UPDATE orders 
       SET status = 'cancelled', payment_status = 'unpaid', updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1`,
      [orderId]
    );

    if (order.payment_status === "paid") {
      await restoreInventoryStock(
        client,
        {
          roundQty: order.new_round_qty,
          slimQty: order.new_slim_qty,
          bottled500mlQty: order.bottled_500ml_qty,
          bottled1LQty: order.bottled_1l_qty
        },
        orderId
      );
    }

    await client.query("COMMIT");

    revalidateDashboard();
    return { success: true };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => { });
    console.error("Database Error [cancelOrder]:", error);
    return { success: false, error: "Failed to cancel order." };
  } finally {
    client.release();
  }
}

export type CreateOrderInput = z.input<typeof CreateOrderSchema>;

export async function createOrder(
  rawInput: CreateOrderInput
): Promise<ActionResult<{ orderId: string }>> {
  const session = await getSession();
  if (!session) return { success: false, error: "Unauthorized" };

  const parseResult = CreateOrderSchema.safeParse(rawInput);
  if (!parseResult.success) {
    const firstError =
      parseResult.error.issues[0]?.message || "Invalid order details.";
    return { success: false, error: firstError };
  }

  const input = parseResult.data;

  // Re-calculate total price on server to guarantee pricing integrity
  let pricing: StationPricing;
  try {
    pricing = await fetchStationPricing();
  } catch {
    return {
      success: false,
      error: "Unable to retrieve station pricing. Please try again.",
    };
  }
  const totalAmount = calculateOrderTotal(input, pricing);


  const orderType = input.orderType ?? "delivery";
  const waterType = "mineral";
  const status = input.paymentStatus === "paid" ? "delivered" : "pending";

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    let customerIdToSave: string | null = null;
    if (orderType === "delivery" || (orderType === "walk_in" && input.customerId)) {
      const targetId = input.customerId;
      if (!targetId) {
        await client.query("ROLLBACK").catch(() => { });
        return { success: false, error: "Please select a customer before creating an order." }
      }

      const customerCheck = await client.query<{ is_active: boolean }>(
        "SELECT is_active FROM customers WHERE id = $1",
        [targetId]
      );

      if (customerCheck.rowCount === 0 || !customerCheck.rows[0].is_active) {
        await client.query("ROLLBACK").catch(() => { });
        return {
          success: false,
          error: "Selected customer is inactive or does not exist.",
        };
      }
      customerIdToSave = targetId;
    }



    const insertRes = await client.query<{ id: string }>(
      `INSERT INTO orders (
        customer_id,
        order_type,
        water_type,
        round_refill_qty,
        slim_refill_qty,
        new_round_qty,
        new_slim_qty,
        bottled_500ml_qty,
        bottled_1l_qty,
        total_amount,
        payment_method,
        payment_status,
        status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING id`,
      [
        customerIdToSave,
        orderType,
        waterType,
        input.roundRefillQty,
        input.slimRefillQty,
        input.newRoundQty,
        input.newSlimQty,
        input.bottled500mlQty,
        input.bottled1LQty,
        totalAmount,
        input.paymentMethod,
        input.paymentStatus,
        status
      ]
    );

    // Only deduct physical inventory if the order is already paid/completed
    if (input.paymentStatus === "paid") {
      const deduction = await deductInventoryStock(
        client,
        {
          roundQty: input.newRoundQty,
          slimQty: input.newSlimQty,
          bottled500mlQty: input.bottled500mlQty,
          bottled1LQty: input.bottled1LQty
        },
        insertRes.rows[0].id
      );
      if (!deduction.success) {
        await client.query("ROLLBACK").catch(() => { });
        return { success: false, error: deduction.error };
      }
    }

    await client.query("COMMIT");

    revalidateDashboard();
    return {
      success: true,
      data: { orderId: insertRes.rows[0].id },
      orderId: insertRes.rows[0].id
    };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => { });
    console.error("Database Error [createOrder]:", error);

    // Postgres 23503: foreign key constraint violation (e.g. customer does not exist or was deleted)
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23503"
    ) {
      return { success: false, error: "Selected customer does not exist." };
    }

    return { success: false, error: "Failed to create order." };
  } finally {
    client.release();
  }
}
