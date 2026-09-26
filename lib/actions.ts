"use server";

import pool from "./db";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import {
  createSessionCookie,
  destroySessionCookie,
  getSession,
} from "./session";

import {
  CreateOrderSchema,
  CustomerSchema,
  calculateOrderTotal,
  type ActionResult,
} from "./definitions";
import z from "zod";
import { loginRateLimiter } from "./rate-limit";
import { timingSafeEqual } from "crypto";

const markOrderPaidSchema = z.object({
  orderId: z.string().regex(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, // validates that the string is a UUID format
    "Invalid order ID.",
  ),
  paymentMethod: z.enum(["cash", "online"]),
});

export async function markOrderPaid(
  orderId: string,
  paymentMethod: "cash" | "online" = "cash",
): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return { success: false, error: "Unauthorized" };

  const parseResult = markOrderPaidSchema.safeParse({ orderId, paymentMethod });
  if (!parseResult.success) {
    return { success: false, error: "Invalid order credentials." };
  }
  try {
    await pool.query(
      `UPDATE orders 
        SET payment_status = 'paid', 
          payment_method = $2, 
          status= 'delivered', 
          updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1`,
      [parseResult.data.orderId, parseResult.data.paymentMethod],
    );

    revalidatePath("/dashboard/customers");
    revalidatePath("/dashboard/orders");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Database Error [markOrderPaid]:", error);
    throw new Error("Failed to update payment status.");
  }
}

export async function revertOrderToUnpaid(orderId: string, pin: string) {
  const session = await getSession();
  if (!session) return { success: false, error: "Unauthorized" };

  const adminPin = process.env.ADMIN_PIN;
  if (!adminPin) {
    return {
      success: false,
      error: "System error: PIN not configured. Action Denied.",
    };
  }

  const isMatch =
    pin.length === adminPin.length &&
    timingSafeEqual(Buffer.from(pin), Buffer.from(adminPin));
  if (!isMatch) {
    return { success: false, error: "Incorrect PIN. Action Denied." };
  }

  try {
    await pool.query(
      `UPDATE orders
      SET payment_status = 'unpaid', status = 'pending', updated_at = CURRENT_TIMESTAMP
      WHERE id = $1`,
      [orderId],
    );

    revalidatePath("/dashboard/customers");
    revalidatePath("/dashboard/orders");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Database Error [revertOrderToUnpaid]:", error);
    return { success: false, error: "Failed to revert order." };
  }
}

export async function cancelOrder(orderId: string, pin: string) {
  const session = await getSession();
  if (!session) return { success: false, error: "Unauthorized" };

  const adminPin = process.env.ADMIN_PIN;
  if (!adminPin) {
    return {
      success: false,
      error: "System error: PIN not configured. Action Denied.",
    };
  }

  const isMatch =
    pin.length === adminPin.length &&
    timingSafeEqual(Buffer.from(pin), Buffer.from(adminPin));
  if (!isMatch) {
    return { success: false, error: "Incorrect PIN. Action Denied." };
  }

  try {
    await pool.query(
      `UPDATE orders 
       SET status = 'cancelled', payment_status = 'unpaid', updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1`,
      [orderId],
    );

    revalidatePath("/dashboard/customers");
    revalidatePath("/dashboard/orders");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Database Error [cancelOrder]:", error);
    return { success: false, error: "Failed to cancel order." };
  }
}

// Type derived directly from Zod schema so frontend and backend stay in sync
export type CreateOrderInput = {
  customerId: string;
  roundRefillQty: number;
  slimRefillQty: number;
  newRoundQty: number;
  newSlimQty: number;
  paymentMethod: "cash" | "online";
  paymentStatus: "paid" | "unpaid";

  totalAmount?: number;
  waterType?: "mineral";
};

export async function createOrder(
  rawInput: CreateOrderInput,
): Promise<ActionResult<{ orderId: string }>> {
  const session = await getSession();
  if (!session) return { success: false, error: "Unauthorized" };
  // Validate input first
  const parseResult = CreateOrderSchema.safeParse(rawInput);
  if (!parseResult.success) {
    const firstError =
      parseResult.error.issues[0]?.message || "Invalid order details.";
    return { success: false, error: firstError };
  }

  const input = parseResult.data;

  // We compute the total here on the server so prices can't be tampered with in browser devtools
  const totalAmount = calculateOrderTotal(input);

  const orderType = "delivery";
  const waterType = "mineral";
  const status = input.paymentStatus === "paid" ? "delivered" : "pending";

  try {
    const insertRes = await pool.query<{ id: string }>(
      `INSERT INTO orders (
        customer_id, order_type, water_type, round_refill_qty, slim_refill_qty,
        new_round_qty, new_slim_qty, total_amount, payment_method,
        payment_status, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING id`,
      [
        input.customerId,
        orderType,
        waterType,
        input.roundRefillQty,
        input.slimRefillQty,
        input.newRoundQty,
        input.newSlimQty,
        totalAmount,
        input.paymentMethod,
        input.paymentStatus,
        status,
      ],
    );

    revalidatePath("/dashboard/customers");
    revalidatePath("/dashboard/orders");
    revalidatePath("/dashboard");
    return {
      success: true,
      data: { orderId: insertRes.rows[0].id },
      orderId: insertRes.rows[0].id,
    };
  } catch (error) {
    console.error("Database Error [createOrder]:", error);
    return { success: false, error: "Failed to create order." };
  }
}

export interface CreateCustomerInput {
  name: string;
  phone: string;
  address: string;
}

export async function createCustomer(
  rawInput: CreateCustomerInput,
): Promise<ActionResult<{ id: string; name: string }>> {
  const session = await getSession();
  if (!session) return { success: false, error: "Unauthorized" };
  const parseResult = CustomerSchema.safeParse(rawInput);
  if (!parseResult.success) {
    const firstError =
      parseResult.error.issues[0]?.message || "Invalid customer info.";
    return { success: false, error: firstError };
  }

  const { name, phone, address } = parseResult.data;

  try {
    const result = await pool.query<{ id: string; name: string }>(
      `INSERT INTO customers (name, phone, address)
      VALUES ($1, $2, $3)
      RETURNING id, name`,
      [name, phone, address],
    );

    revalidatePath("/dashboard/customers");
    revalidatePath("/dashboard/orders");
    revalidatePath("/dashboard");

    return {
      success: true,
      data: result.rows[0],
      customer: result.rows[0],
    };
  } catch (error) {
    console.error("Database Error [createCustomer]:", error);
    return { success: false, error: "Failed to create customer." };
  }
}

export interface UpdateCustomerInput {
  id: string;
  name: string;
  phone: string;
  address: string;
}

export async function updateCustomer(input: UpdateCustomerInput) {
  const session = await getSession();
  if (!session) return { success: false, error: "Unauthorized" };

  const name = input.name?.trim();
  const phone = input.phone?.trim();
  const address = input.address?.trim();

  if (!input.id || !name || !phone || !address) {
    return {
      success: false,
      error: "All fields including delivery address are required.",
    };
  }

  try {
    const result = await pool.query<{
      id: string;
      name: string;
      phone: string;
      address: string;
    }>(
      `UPDATE customers
       SET name = $2, phone = $3, address = $4
       WHERE id = $1
       RETURNING id, name, phone, address`,
      [input.id, name, phone, address],
    );

    if (result.rowCount === 0) {
      return { success: false, error: "Customer not found." };
    }

    revalidatePath("/dashboard/customers");
    revalidatePath("/dashboard/orders");
    revalidatePath("/dashboard");

    return { success: true, customer: result.rows[0] };
  } catch (error) {
    console.error("Database Error [updateCustomer]:", error);
    return { success: false, error: "Failed to update customer." };
  }
}

export async function deleteCustomer(customerId: string, pin: string) {
  const session = await getSession();
  if (!session) return { success: false, error: "Unauthorized" };

  const adminPin = process.env.ADMIN_PIN;

  if (!adminPin) {
    return {
      success: false,
      error: "System error: PIN not configured. Action Denied.",
    };
  }
  const isMatch =
    pin.length === adminPin.length &&
    timingSafeEqual(Buffer.from(pin), Buffer.from(adminPin));
  if (!isMatch) {
    return { success: false, error: "Incorrect PIN. Action Denied." };
  }

  try {
    await pool.query("DELETE FROM customers WHERE id = $1", [customerId]);

    revalidatePath("/dashboard/customers");
    revalidatePath("/dashboard/orders");
    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    console.error("Database Error [deleteCustomer]:", error);
    return { success: false, error: "Failed to delete customer." };
  }
}

const LoginSchema = z.object({
  username: z.string().trim().min(1, "Invalid username format").toLowerCase(),
  password: z.string().min(1, "Password is required."),
  rememberMe: z.boolean().optional().default(true),
});

type LoginInput = z.infer<typeof LoginSchema>;

// When a user does not exist, we still run bcrypt.compare against this dummy hash
// so both existing and non-existing accounts take the exact same ~100-200ms CPU execution time.
const DUMMY_BCRYPT_HASH =
  "$2a$10$wKx6kHjQpXy8i9A1b2c3d.E5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t";

export async function loginUser(
  rawInput: LoginInput,
): Promise<ActionResult<{ userId: string }>> {
  // Input validation: fails before any database or compute overhead
  const parseResult = LoginSchema.safeParse(rawInput);
  if (!parseResult.success) {
    return { success: false, error: "Invalid username or password." };
  }

  const { username, password, rememberMe } = parseResult.data;

  const { success: withinLimits } = await loginRateLimiter.limit(username);
  if (!withinLimits) {
    return {
      success: false,
      error: "Too many attempts. Please try again later.",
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
      [username],
    );

    const user = result.rows[0];
    // Mitigate Timing Attacks (Constant-Time User Enumeration Defense):
    // Regardless of whether the user exists, bcrypt.compare is unconditionally executed.

    const hashToCompare = user ? user.password : DUMMY_BCRYPT_HASH;
    const isPasswordValid = await bcrypt.compare(password, hashToCompare);

    if (!user || !isPasswordValid) {
      return { success: false, error: "Invalid username or password." };
    }

    // secure HTTP only signed session cookie via jose
    await createSessionCookie(
      { id: user.id, username: user.username, name: user.name },
      rememberMe,
    );

    return { success: true, data: { userId: user.id } };
  } catch (error) {
    console.error("Database Error [loginUser]:", error);
    return { success: false, error: "Invalid username or password." };
  }
}

export async function logoutUser(): Promise<void> {
  await destroySessionCookie();
}
