"use server";

import pool from "../db";
import { getSession } from "../session";
import { CustomerSchema } from "../definitions";
import type { ActionResult } from "../definitions";
import z from "zod";
import { authorizePinAction, revalidateDashboard, verifyAdminPin } from "./utils";
import { pinRateLimiter } from "../rate-limit";

export type CreateCustomerInput = z.infer<typeof CustomerSchema>;

const UpdateCustomerSchema = CustomerSchema.extend({
  id: z.string().uuid("Invalid customer ID.")
});

export type UpdateCustomerInput = z.infer<typeof UpdateCustomerSchema>;

export async function createCustomer(
  rawInput: CreateCustomerInput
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
      [name, phone, address]
    );

    revalidateDashboard();

    return {
      success: true,
      data: result.rows[0],
      customer: result.rows[0]
    };
  } catch (error: unknown) {
    console.error("Database Error [createCustomer]:", error);
    // Postgres 23505: unique constraint violation (duplicate customer name or phone)
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      return {
        success: false,
        error: "A customer with this information already exists."
      };
    }
    return { success: false, error: "Failed to create customer." };
  }
}

export async function updateCustomer(input: UpdateCustomerInput) {
  const session = await getSession();
  if (!session) return { success: false, error: "Unauthorized" };

  const parseResult = UpdateCustomerSchema.safeParse(input);
  if (!parseResult.success) {
    const firstError =
      parseResult.error.issues[0]?.message || "Invalid customer info.";
    return { success: false, error: firstError };
  }

  const { id, name, phone, address } = parseResult.data;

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
      [id, name, phone, address]
    );

    if (result.rowCount === 0) {
      return { success: false, error: "Customer not found." };
    }

    revalidateDashboard();

    return { success: true, customer: result.rows[0] };
  } catch (error) {
    console.error("Database Error [updateCustomer]:", error);
    return { success: false, error: "Failed to update customer." };
  }
}

const DeleteCustomerSchema = z.object({
  customerId: z.string().uuid("Invalid customer ID."),
});

export async function deleteCustomer(
  customerId: string,
  pin: string
): Promise<ActionResult> {
  const guard = await authorizePinAction(pin);
  if (!guard.ok) return { success: false, error: guard.error };

  const parsed = DeleteCustomerSchema.safeParse({ customerId });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid parameters." };
  }

  const client = await pool.connect();
  try {

    // Soft delete: Archive customer so orders and financial ledger remain 100% intact
    const updateRes = await client.query(
      "UPDATE customers SET is_active = FALSE WHERE id = $1 RETURNING id, name",
      [parsed.data.customerId]
    );

    if (updateRes.rowCount === 0) {
      await client.query("ROLLBACK").catch(() => { });
      return { success: false, error: "Customer not found." };
    }

    revalidateDashboard();
    return { success: true };
  } catch (error: unknown) {
    console.error("Database Error [deleteCustomer]:", error);
    return { success: false, error: "Failed to delete customer." };
  } finally {
    client.release();
  }
}