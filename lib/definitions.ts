import { z } from "zod";

// Any price adjustment in the business must only be changed here to avoid billing divergence.
export const PRICING = {
  refill: 35, // ₱35 flat rate per 5-gallon mineral refill
  containers: {
    round: 150, // ₱150 per new round container
    slim: 150, // ₱150 per new slim container
  },
} as const;

export type WaterType = "mineral";
export type OrderType = "delivery";
export type PaymentMethod = "cash" | "online";
export type PaymentStatus = "paid" | "unpaid";
export type OrderStatus = "pending" | "delivered" | "cancelled";

// Shared deterministic billing calculation used by both client UI and server actions.
// Guarantees that neither network latency nor client manipulation can produce mismatched invoices.
export function calculateOrderTotal(quantities: {
  roundRefillQty: number;
  slimRefillQty: number;
  newRoundQty: number;
  newSlimQty: number;
}): number {
  const totalRefills = quantities.roundRefillQty + quantities.slimRefillQty;
  const refillTotal = totalRefills * PRICING.refill;
  const newRoundTotal = quantities.newRoundQty * PRICING.containers.round;
  const newSlimTotal = quantities.newSlimQty * PRICING.containers.slim;
  return refillTotal + newRoundTotal + newSlimTotal;
}

// EWliminates unpredictable try/catch behaviors across Server Actions.
export type ActionResult<T = unknown> = {
  success: boolean;
  data?: T;
  error?: string;
  orderId?: string;
  customer?: { id: string; name: string };
};

export type User = {
  id: string;
  name: string;
  email: string;
  password?: string;
  created_at: string;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  address: string;
  created_at: string;
};

export type CustomerWithStats = Customer & {
  total_orders: number;
  total_spent: number;
  last_order_date: string | null;
};

export type Order = {
  id: string;
  customer_id: string;
  customer_name?: string;
  customer_phone?: string;
  customer_address?: string;
  user_id?: string;
  order_type: OrderType | "pickup";
  water_type?: WaterType | "purified" | "alkaline";
  round_refill_qty: number;
  slim_refill_qty: number;
  new_round_qty: number;
  new_slim_qty: number;
  total_amount: number;
  payment_method: PaymentMethod | "gcash";
  payment_status: PaymentStatus;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
};

export type DailyRevenueStat = {
  date: string; // 'YYYY-MM-DD'
  revenue: number;
  gallons: number;
};

export type PosMetrics = {
  numberOfOrders: number;
  totalPaidRevenue: number;
  cashRevenue: number;
  onlineRevenue: number;
  gcashRevenue: number;
  unpaidReceivables: number;
  numberOfPendingOrders: number;
  numberOfCustomers: number;
  totalRoundRefills: number;
  totalSlimRefills: number;
  totalNewContainers: number;
  totalNewRoundContainers: number;
  totalNewSlimContainers: number;
  totalNewBottles?: number;
  totalNewRoundBottles?: number;
  totalNewSlimBottles?: number;
};

// Coerces stringified numeric inputs from FormData or JSON payloads into non-negative integers.
export const CreateOrderSchema = z
  .object({
    customerId: z.string().trim().min(1, "Please select a customer."),
    waterType: z.literal("mineral").default("mineral"),
    roundRefillQty: z.coerce.number().int().min(0, "Must be 0 or greater"),
    slimRefillQty: z.coerce.number().int().min(0, "Must be 0 or greater"),
    newRoundQty: z.coerce.number().int().min(0, "Must be 0 or greater"),
    newSlimQty: z.coerce.number().int().min(0, "Must be 0 or greater"),
    paymentMethod: z.enum(["cash", "online"]),
    paymentStatus: z.enum(["paid", "unpaid"]),
  })
  .refine(
    (data) =>
      data.roundRefillQty > 0 ||
      data.slimRefillQty > 0 ||
      data.newRoundQty > 0 ||
      data.newSlimQty > 0,
    {
      // Prevents empty ghost orders from entering the database and skewing delivery driver logs
      message: "At least one gallon refill or new container must be ordered.",
      path: ["roundRefillQty"],
    },
  );

// Backwards-compatible alias for existing imports
export const OrderFormSchema = CreateOrderSchema;

export const CustomerSchema = z.object({
  name: z.string().trim().min(1, "Customer name is required."),
  phone: z.string().trim().min(7, "A valid phone number is required."),
  address: z.string().trim().min(3, "A delivery address is required."),
});
