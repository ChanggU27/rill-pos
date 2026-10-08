import { z } from "zod";

// Any price adjustment in the business must only be changed here to avoid billing divergence.
export const PRICING = {
  refill: 35,
  containers: {
    round: 150,
    slim: 150
  },
  bottledWater: {
    size500ml: 10,
    size1L: 15,
    case500mlCount: 24,
    case1LCount: 24
  }
} as const;

export type StationPricing = {
  refill: number;
  round_container: number;
  slim_container: number;
  bottled_500ml: number;
  bottled_1l: number;
};

export type WaterType = "mineral";
export type OrderType = "delivery";
export type PaymentMethod = "cash" | "online";
export type PaymentStatus = "paid" | "unpaid";
export type OrderStatus = "pending" | "delivered" | "cancelled";

// Shared deterministic billing calculation used by both client UI and server actions.
// Guarantees that neither network latency nor client manipulation can produce mismatched invoices.
export function calculateOrderTotal(
  quantities: {
    roundRefillQty?: number;
    slimRefillQty?: number;
    newRoundQty?: number;
    newSlimQty?: number;
    bottled500mlQty?: number;
    bottled1LQty?: number;
  },
  pricing?: StationPricing
): number {
  const roundRefills = quantities.roundRefillQty || 0;
  const slimRefills = quantities.slimRefillQty || 0;
  const newRound = quantities.newRoundQty || 0;
  const newSlim = quantities.newSlimQty || 0;
  const bottled500ml = quantities.bottled500mlQty || 0;
  const bottled1L = quantities.bottled1LQty || 0;
  const refillRate = pricing?.refill ?? PRICING.refill;
  const roundContainerRate =
    pricing?.round_container ?? PRICING.containers.round;
  const slimContainerRate = pricing?.slim_container ?? PRICING.containers.slim;
  const b500Rate = pricing?.bottled_500ml ?? PRICING.bottledWater.size500ml;
  const b1lRate = pricing?.bottled_1l ?? PRICING.bottledWater.size1L;
  const refillTotal = (roundRefills + slimRefills) * refillRate;
  const newRoundTotal = newRound * roundContainerRate;
  const newSlimTotal = newSlim * slimContainerRate;
  const bottled500mlTotal = bottled500ml * b500Rate;
  const bottled1LTotal = bottled1L * b1lRate;
  return (
    refillTotal +
    newRoundTotal +
    newSlimTotal +
    bottled500mlTotal +
    bottled1LTotal
  );
}

export function calculateTotalGallons(quantities: {
  roundRefillQty?: number;
  slimRefillQty?: number;
  newRoundQty?: number;
  newSlimQty?: number;
  bottled500mlQty?: number;
  bottled1LQty?: number;
}): number {
  const containerGallons =
    ((quantities.roundRefillQty || 0) + (quantities.slimRefillQty || 0)) * 5;

  const liters =
    (quantities.bottled500mlQty || 0) * 0.5 +
    (quantities.bottled1LQty || 0) * 1.0;
  const bottleGallons = liters / 3.78541;

  return Math.round((containerGallons + bottleGallons) * 10) / 10;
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
  is_active?: boolean;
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
  bottled_500ml_qty?: number;
  bottled_1L_qty?: number;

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

export type InventoryItem = {
  id: string;
  name: string;
  category: "container" | "bottled_water";
  stock: number;
  low_stock_threshold: number;
  unit: string;
  unit_price: number;
  updated_at: string | Date;
};

export type InventoryLogReason =
  | "manual_adjustment"
  | "pos_sale"
  | "order_cancelled"
  | "restock";

export type InventoryLog = {
  id: string;
  item_id: string;
  item_name?: string;
  item_unit?: string;
  change_qty: number;
  previous_stock: number;
  new_stock: number;
  reason: InventoryLogReason;
  reference_id?: string | null;
  notes?: string | null;
  created_at: string | Date;
};

export type PosMetrics = {
  numberOfOrders: number;
  totalPaidRevenue: number;

  cashRevenue: number;
  onlineRevenue: number;

  unpaidReceivables: number;
  numberOfPendingOrders: number;
  numberOfCustomers: number;

  totalRoundRefills: number;
  totalSlimRefills: number;
  totalNewContainers: number;
  totalNewRoundContainers: number;
  totalNewSlimContainers: number;
  totalBottled500ml: number;
  totalBottled1L: number;
  totalRetailSold: number;
};

const Qty = z.coerce.number().int("Quantity must be a whole number").min(0, "Must be 0 or greater.").max(500, "Quantity cannot exceed 500 units.")

// Coerces stringified numeric inputs from FormData or JSON payloads into non-negative integers.
export const CreateOrderSchema = z
  .object({
    customerId: z.string().trim().min(1, "Please select a customer.").max(100),
    waterType: z.literal("mineral").default("mineral"),
    roundRefillQty: Qty,
    slimRefillQty: Qty,
    newRoundQty: Qty,
    newSlimQty: Qty,
    bottled500mlQty: Qty.default(0),
    bottled1LQty: Qty.default(0),

    paymentMethod: z.enum(["cash", "online"]),
    paymentStatus: z.enum(["paid", "unpaid"])
  })
  .refine(
    (data) =>
      (data.roundRefillQty || 0) > 0 ||
      (data.slimRefillQty || 0) > 0 ||
      (data.newRoundQty || 0) > 0 ||
      (data.newSlimQty || 0) > 0 ||
      (data.bottled500mlQty || 0) > 0 ||
      (data.bottled1LQty || 0) > 0,
    {
      message: "At least one gallon refill, new container, or bottled water must be ordered.",
      path: ["roundRefillQty"]
    }
  );

// Backwards-compatible alias for existing imports
export const OrderFormSchema = CreateOrderSchema;
export const CustomerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Customer name is required.")
    .max(120, "Customer name cannot exceed 120 characters."),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{7,25}$/, "A valid phone number is required."),
  address: z
    .string()
    .trim()
    .min(3, "A delivery address is required.")
    .max(300, "Delivery address cannot exceed 300 characters.")
});

