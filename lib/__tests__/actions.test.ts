import { describe, it, expect, vi } from "vitest";
import { createOrder, updateInventoryStock, adjustInventoryStock } from "@/lib/actions";
import pool from "@/lib/db";

// Mock Next.js revalidatePath
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn()
}));

// Mock the session so Next.js doesn't crash looking for cookies
vi.mock("@/lib/session", () => ({
  getSession: vi.fn().mockResolvedValue({
    userId: "test-user",
    username: "test",
    name: "Test User"
  })
}));

vi.mock("../session", () => ({
  getSession: vi.fn().mockResolvedValue({
    userId: "test-user",
    username: "test",
    name: "Test User"
  })
}));

vi.mock("@/lib/rate-limit", () => ({
  loginRateLimiter: {
    limit: vi.fn().mockResolvedValue({ success: true })
  }
}));

vi.mock("@/lib/data", () => ({
  ensureInventorySchema: vi.fn().mockResolvedValue(undefined)
}));


describe("createOrder action", () => {
  it("should fail gracefully when customerId is missing", async () => {
    const result = await createOrder({
      customerId: "", // invalid!
      roundRefillQty: 1,
      slimRefillQty: 0,
      newRoundQty: 0,
      newSlimQty: 0,
      paymentMethod: "cash",
      paymentStatus: "unpaid"
    });

    expect(result.success).toBe(false);
    expect(result.error).toBe("Please select a customer.");
  });

  it("should catch database exceptions and return error fallback", async () => {
    const mockClient = {
      query: vi
        .fn()
        .mockRejectedValueOnce(new Error("Neon connection timeout"))
        .mockResolvedValue({ rows: [] }),
      release: vi.fn()
    };
    vi.spyOn(pool, "connect").mockResolvedValueOnce(mockClient as never);
    const result = await createOrder({
      customerId: "cust-123",
      roundRefillQty: 1,
      slimRefillQty: 0,
      newRoundQty: 0,
      newSlimQty: 0,
      paymentMethod: "cash",
      paymentStatus: "unpaid"
    });
    expect(result.success).toBe(false);
    expect(result.error).toBe("Failed to create order.");
  });
});

describe("inventory actions", () => {
  it("should reject negative stock when updating inventory", async () => {
    const result = await updateInventoryStock("round_5gal", -5);
    expect(result.success).toBe(false);
    expect(result.error).toBe("Stock cannot be negative.");
  });

  it("should update stock successfully when valid", async () => {
    vi.spyOn(pool, "query").mockResolvedValueOnce({
      rows: [{ stock: 42 }],
      rowCount: 1
    } as never);

    const result = await updateInventoryStock("round_5gal", 42);
    expect(result.success).toBe(true);
    if (result.success && result.data) {
      expect(result.data.newStock).toBe(42);
    }
  });

  it("should adjust stock delta successfully", async () => {
    vi.spyOn(pool, "query").mockResolvedValueOnce({
      rows: [{ stock: 50 }],
      rowCount: 1
    } as never);

    const result = await adjustInventoryStock("bottled_500ml", 10);
    expect(result.success).toBe(true);
    if (result.success && result.data) {
      expect(result.data.newStock).toBe(50);
    }
  });
});

