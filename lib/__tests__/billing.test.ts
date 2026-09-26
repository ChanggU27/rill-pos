import { describe, it, expect, vi } from "vitest";
import {
  calculateOrderTotal,
  CreateOrderSchema,
  PRICING,
} from "../definitions";

vi.mock("../session", () => ({
  getSession: vi.fn().mockResolvedValue({
    userId: "test-user",
    username: "test",
    name: "Test User",
  }),
}));

describe("Billing Math (calculateOrderTotal)", () => {
  it("should correctly calculate a mixed order", () => {
    const total = calculateOrderTotal({
      roundRefillQty: 2, // 2 * 35 = 70
      slimRefillQty: 1, // 1 * 35 = 35
      newRoundQty: 1, // 1 * 150 = 150
      newSlimQty: 0, // 0
    });
    expect(total).toBe(255); // 70 + 35 + 150 = 255
  });
  it("should return 0 for an empty order", () => {
    const total = calculateOrderTotal({
      roundRefillQty: 0,
      slimRefillQty: 0,
      newRoundQty: 0,
      newSlimQty: 0,
    });
    expect(total).toBe(0);
  });
});
describe("Hacker Prevention (CreateOrderSchema)", () => {
  it("should block negative numbers (The Free Money Attack)", () => {
    const maliciousPayload = {
      customerId: "user-123",
      waterType: "mineral",
      roundRefillQty: -500, // Malicious input
      slimRefillQty: 0,
      newRoundQty: 0,
      newSlimQty: 0,
      paymentMethod: "cash",
      paymentStatus: "paid",
    };
    const result = CreateOrderSchema.safeParse(maliciousPayload);

    // The test passes if the schema successfully REJECTS the payload
    expect(result.success).toBe(false);
  });
  it("should block empty ghost orders", () => {
    const ghostPayload = {
      customerId: "user-123",
      waterType: "mineral",
      roundRefillQty: 0,
      slimRefillQty: 0,
      newRoundQty: 0,
      newSlimQty: 0,
      paymentMethod: "cash",
      paymentStatus: "paid",
    };
    const result = CreateOrderSchema.safeParse(ghostPayload);

    // We wrote a custom .refine() earlier to block orders with 0 total items
    expect(result.success).toBe(false);
  });
});
