import { z } from "zod";

// --- Pricing Constants & Types ---

export const PRICING = {
  refillDelivery: 30,
  refillWalkIn: 15,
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
  refill_delivery: number;
  refill_walk_in: number;
  round_container: number;
  slim_container: number;
  bottled_500ml: number;
  bottled_1l: number;
};

// --- Core Enums & Literals ---

export type WaterType = "mineral";
export type OrderType = "delivery" | "walk_in";
export type PaymentMethod = "cash" | "online";
export type PaymentStatus = "paid" | "unpaid";
export type OrderStatus = "pending" | "delivered" | "cancelled";

// --- Domain Models ---

export type User = {
  id: string;
  name: string;
  username: string;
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
  customer_id?: string | null;
  customer_name?: string;
  customer_phone?: string;
  customer_address?: string;

  order_type: OrderType;
  water_type?: WaterType;

  round_refill_qty: number;
  slim_refill_qty: number;

  new_round_qty: number;
  new_slim_qty: number;
  bottled_500ml_qty?: number;
  bottled_1L_qty?: number;

  total_amount: number;

  payment_method: PaymentMethod;
  payment_status: PaymentStatus;

  status: OrderStatus;
  created_at: string;
  updated_at: string;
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
  created_at: string | Date;
};

// --- Dashboard & Analytics ---

export type DailyRevenueStat = {
  date: string; // YYYY-MM-DD
  revenue: number;
  gallons: number;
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

export type ActionResult<T = unknown> = {
  success: boolean;
  data?: T;
  error?: string;
  orderId?: string;
  customer?: { id: string; name: string };
};

// --- Billing & Calculations ---

export function calculateOrderTotal(
  quantities: {
    orderType?: OrderType;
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

  const isWalkIn = quantities.orderType === "walk_in";
  const refillRate = isWalkIn
    ? (pricing?.refill_walk_in ?? PRICING.refillWalkIn)
    : (pricing?.refill_delivery ?? PRICING.refillDelivery);

  const roundContainerRate = pricing?.round_container ?? PRICING.containers.round;
  const slimContainerRate = pricing?.slim_container ?? PRICING.containers.slim;
  const b500Rate = pricing?.bottled_500ml ?? PRICING.bottledWater.size500ml;
  const b1lRate = pricing?.bottled_1l ?? PRICING.bottledWater.size1L;

  return (
    (roundRefills + slimRefills) * refillRate +
    newRound * roundContainerRate +
    newSlim * slimContainerRate +
    bottled500ml * b500Rate +
    bottled1L * b1lRate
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

// --- Validation Schemas ---

const Qty = z.coerce
  .number()
  .int("Quantity must be a whole number")
  .min(0, "Must be 0 or greater.")
  .max(500, "Quantity cannot exceed 500 units.");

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

export const CreateOrderSchema = z
  .object({
    orderType: z.enum(["delivery", "walk_in"]).default("delivery"),
    customerId: z.string().trim().max(100).optional().nullable(),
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
    (data) => {
      if (data.orderType === "delivery") {
        return Boolean(data.customerId && data.customerId.trim().length > 0);
      }
      return true;
    },
    {
      message: "Please select a customer.",
      path: ["customerId"]
    }
  )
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

export const OrderFormSchema = CreateOrderSchema;
