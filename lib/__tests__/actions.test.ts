import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createOrder,
  updateInventoryStock,
  adjustInventoryStock,
  deleteCustomer,
  cancelOrder
} from "@/lib/actions";
import pool from "@/lib/db";
import { pinRateLimiter } from "@/lib/rate-limit";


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
  },
  pinRateLimiter: {
    limit: vi.fn().mockResolvedValue({ success: true })
  }
}));

vi.mock("@/lib/data", () => ({
  fetchStationPricing: vi.fn().mockResolvedValue({
    refill: 35,
    round_container: 150,
    slim_container: 150,
    bottled_500ml: 10,
    bottled_1l: 15
  })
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
  beforeEach(() => {
    process.env.ADMIN_PIN = "1234";
  })

  it("should reject negative stock when updating inventory", async () => {
    const result = await updateInventoryStock("round_5gal", -5, "1234");
    expect(result.success).toBe(false);
    expect(result.error).toBe("Stock cannot be negative.");
  });

  it("should update stock successfully when valid", async () => {
    const mockClient = {
      query: vi.fn().mockImplementation((queryText: string) => {
        if (queryText.includes("SELECT stock FROM inventory")) {
          return Promise.resolve({ rows: [{ stock: 40 }], rowCount: 1 });
        }
        return Promise.resolve({ rows: [], rowCount: 1 });
      }),
      release: vi.fn()
    };
    vi.spyOn(pool, "connect").mockResolvedValueOnce(mockClient as never);

    const result = await updateInventoryStock("round_5gal", 42, "1234");
    expect(result.success).toBe(true);
    if (result.success && result.data) {
      expect(result.data.newStock).toBe(42);
    }
  });

  it("should adjust stock delta successfully", async () => {
    const mockClient = {
      query: vi.fn().mockImplementation((queryText: string) => {
        if (queryText.includes("UPDATE inventory")) {
          return Promise.resolve({
            rows: [{ previous_stock: 40, new_stock: 50 }],
            rowCount: 1
          });
        }
        return Promise.resolve({ rows: [], rowCount: 1 });
      }),
      release: vi.fn()
    };
    vi.spyOn(pool, "connect").mockResolvedValueOnce(mockClient as never);

    const result = await adjustInventoryStock("bottled_500ml", 10);
    expect(result.success).toBe(true);
    if (result.success && result.data) {
      expect(result.data.newStock).toBe(50);
    }
  });
});

describe("deleteCustomer action (Option 1: Soft Delete)", () => {
  it("should soft delete customer by updating is_active = false", async () => {
    process.env.ADMIN_PIN = "1234";

    const mockClient = {
      query: vi.fn().mockImplementation((queryText: string) => {
        if (queryText.includes("UPDATE customers SET is_active = FALSE")) {
          return Promise.resolve({
            rows: [{ id: "550e8400-e29b-41d4-a716-446655440000", name: "John Doe" }],
            rowCount: 1,
          });
        }
        return Promise.resolve({ rows: [], rowCount: 1 });
      }),
      release: vi.fn(),
    };
    vi.spyOn(pool, "connect").mockResolvedValueOnce(mockClient as never);

    const result = await deleteCustomer(
      "550e8400-e29b-41d4-a716-446655440000",
      "1234"
    );

    expect(result.success).toBe(true);
    expect(mockClient.query).toHaveBeenCalledWith(
      expect.stringContaining("UPDATE customers SET is_active = FALSE"),
      ["550e8400-e29b-41d4-a716-446655440000"]
    );
  });

  it("should reject deletion when PIN is incorrect", async () => {
    process.env.ADMIN_PIN = "1234";

    const result = await deleteCustomer(
      "550e8400-e29b-41d4-a716-446655440000",
      "9999"
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe("Incorrect PIN. Action Denied.");
  });
});

describe("cancelOrder action", () => {
  beforeEach(() => {
    process.env.ADMIN_PIN = "1234";
    vi.mocked(pinRateLimiter.limit).mockClear();
    vi.mocked(pinRateLimiter.limit).mockResolvedValue({ success: true });
  });

  it("should enforce rate limiting via pinRateLimiter", async () => {
    vi.mocked(pinRateLimiter.limit).mockResolvedValueOnce({ success: false });

    const result = await cancelOrder(
      "550e8400-e29b-41d4-a716-446655440000",
      "1234"
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe("Too many attempts. Action temporarily locked.");
    expect(pinRateLimiter.limit).toHaveBeenCalledWith("pin:test-user");
  });

  it("should reject when PIN format is invalid", async () => {
    const result = await cancelOrder(
      "550e8400-e29b-41d4-a716-446655440000",
      "12" // too short
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe("Incorrect PIN. Action Denied.");
  });

  it("should reject when PIN is incorrect", async () => {
    const result = await cancelOrder(
      "550e8400-e29b-41d4-a716-446655440000",
      "9999"
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe("Incorrect PIN. Action Denied.");
    expect(pinRateLimiter.limit).toHaveBeenCalledWith("pin:test-user");
  });

  it("should reject when orderId is not a valid UUID", async () => {
    const result = await cancelOrder("not-a-uuid", "1234");

    expect(result.success).toBe(false);
    expect(result.error).toBe("Invalid order ID format.");
  });

  it("should successfully cancel order and call pinRateLimiter", async () => {
    const mockClient = {
      query: vi.fn().mockImplementation((queryText: string) => {
        if (queryText.includes("SELECT status, payment_status")) {
          return Promise.resolve({
            rows: [
              {
                status: "pending",
                payment_status: "paid",
                new_round_qty: 1,
                new_slim_qty: 0,
                bottled_500ml_qty: 0,
                bottled_1l_qty: 0
              }
            ],
            rowCount: 1
          });
        }
        return Promise.resolve({ rows: [], rowCount: 1 });
      }),
      release: vi.fn()
    };
    vi.spyOn(pool, "connect").mockResolvedValueOnce(mockClient as never);

    const result = await cancelOrder(
      "550e8400-e29b-41d4-a716-446655440000",
      "1234"
    );

    expect(result.success).toBe(true);
    expect(pinRateLimiter.limit).toHaveBeenCalledWith("pin:test-user");
    expect(mockClient.query).toHaveBeenCalledWith(
      expect.stringContaining("UPDATE orders"),
      ["550e8400-e29b-41d4-a716-446655440000"]
    );
  });
});
