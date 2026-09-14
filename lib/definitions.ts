import { z } from "zod";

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

export type Order = {
  id: string;
  customer_id: string;
  customer_name?: string;
  customer_phone?: string;
  customer_address?: string;
  user_id?: string;
  order_type: "delivery" | "pickup";
  round_refill_qty: number;
  slim_refill_qty: number;
  new_round_qty: number;
  new_slim_qty: number;
  total_amount: number;
  payment_method: "cash" | "gcash" | "online";
  payment_status: "paid" | "unpaid";
  status: "pending" | "delivered" | "cancelled";
  created_at: string;
  updated_at: string;
};

export type PosMetrics = {
  numberOfOrders: number;
  totalPaidRevenue: number;
  cashRevenue: number;
  gcashRevenue: number;
  unpaidReceivables: number;
  numberOfPendingOrders: number;
  numberOfCustomers: number;
  totalRoundRefills: number;
  totalSlimRefills: number;
  totalNewBottles: number;
};

export const OrderFormSchema = z
  .object({
    customerId: z.string({ error: "Please select a customer." }),
    orderType: z.enum(["delivery", "pickup"]),
    roundRefillQty: z.coerce.number().min(0, "Must be 0 or greater"),
    slimRefillQty: z.coerce.number().min(0, "Must be 0 or greater"),
    newRoundQty: z.coerce.number().min(0, "Must be 0 or greater"),
    newSlimQty: z.coerce.number().min(0, "Must be 0 or greater"),
    paymentMethod: z.enum(["cash", "online"]),
    paymentStatus: z.enum(["paid", "unpaid"]),
    status: z.enum(["pending", "delivered", "cancelled"]),
  })
  .refine(
    (data) =>
      data.roundRefillQty > 0 ||
      data.slimRefillQty > 0 ||
      data.newRoundQty > 0 ||
      data.newSlimQty > 0,
    {
      message: "At least one gallon item must be ordered.",
      path: ["roundRefillQty"],
    },
  );
