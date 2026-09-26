import { describe, it, expect, vi } from "vitest";
import { createOrder } from "@/lib/actions";
import pool from "@/lib/db";

// Mock Next.js revalidatePath
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

// Mock the session so Next.js doesn't crash looking for cookies
vi.mock("@/lib/session", () => ({
  getSession: vi.fn().mockResolvedValue({
    userId: "test-user",
    username: "test",
    name: "Test User",
  }),
}));

vi.mock("../session", () => ({
  getSession: vi.fn().mockResolvedValue({
    userId: "test-user",
    username: "test",
    name: "Test User",
  }),
}));

describe("createOrder action", () => {
  it("should fail gracefully when customerId is missing", async () => {
    const result = await createOrder({
      customerId: "", // invalid!
      roundRefillQty: 1,
      slimRefillQty: 0,
      newRoundQty: 0,
      newSlimQty: 0,
      totalAmount: 35,
      paymentMethod: "cash",
      paymentStatus: "unpaid",
    });

    expect(result.success).toBe(false);
    expect(result.error).toBe("Please select a customer.");
  });

  it("should catch database exceptions and return error fallback", async () => {
    // We simulate Neon rejecting the connection
    vi.spyOn(pool, "connect").mockRejectedValueOnce(
      new Error("Neon connection timeout"),
    );
    const result = await createOrder({
      customerId: "cust-123",
      roundRefillQty: 1,
      slimRefillQty: 0,
      newRoundQty: 0,
      newSlimQty: 0,
      totalAmount: 35,
      paymentMethod: "cash",
      paymentStatus: "unpaid",
    });

    expect(result.success).toBe(false);
    expect(result.error).toBe("Failed to create order.");
  });
});
