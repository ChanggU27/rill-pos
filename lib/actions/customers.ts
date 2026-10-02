"use server";

import pool from "../db";
import { getSession } from "../session";
import { CustomerSchema } from "../definitions";
import type { ActionResult } from "../definitions";
import z from "zod";
import { revalidateDashboard, verifyAdminPin } from "./utils";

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

export async function deleteCustomer(
  customerId: string,
  pin: string
): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return { success: false, error: "Unauthorized" };

  if (!verifyAdminPin(pin)) {
    return { success: false, error: "Incorrect Pin. Action Denied." };
  }

  try {
    await pool.query("DELETE FROM customers WHERE id = $1", [customerId]);

    revalidateDashboard();

    return { success: true };
  } catch (error) {
    console.error("Database Error [deleteCustomer]:", error);
    return { success: false, error: "Failed to delete customer." };
  }
}
