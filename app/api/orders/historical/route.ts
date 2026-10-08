import { NextResponse } from "next/server";
import pool from "@/lib/db";
import type { Order } from "@/lib/definitions";
import { getSession } from "@/lib/session";
import { z } from "zod";

const HistoricalOrdersQuerySchema = z
  .object({
    start: z.string().datetime({ message: "Invalid start date format." }),
    end: z.string().datetime({ message: "Invalid end date format." }),
  })
  .refine(
    (data) => new Date(data.start) <= new Date(data.end),
    { message: "Start date must be before or equal to end date.", path: ["start"] }
  );

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parseResult = HistoricalOrdersQuerySchema.safeParse({
    start: searchParams.get("start"),
    end: searchParams.get("end"),
  });

  if (!parseResult.success) {
    return NextResponse.json(
      { error: parseResult.error.issues[0]?.message ?? "Invalid parameters." },
      { status: 400 }
    );
  }

  const { start, end } = parseResult.data;

  // Maximum query cap to prevent Node.js OOM
  const query = `
    SELECT 
      orders.id, orders.customer_id, customers.name AS customer_name, 
      customers.phone AS customer_phone,
      orders.order_type, orders.water_type, orders.round_refill_qty, orders.slim_refill_qty, 
      orders.new_round_qty, orders.new_slim_qty,
      COALESCE(orders.bottled_500ml_qty, 0) AS bottled_500ml_qty, 
      COALESCE(orders.bottled_1l_qty, 0) AS "bottled_1L_qty",
      orders.total_amount, orders.payment_method, orders.payment_status, 
      orders.status, orders.created_at, orders.updated_at
    FROM orders
    INNER JOIN customers ON orders.customer_id = customers.id
    WHERE orders.status != 'cancelled' 
      AND orders.created_at >= $1 
      AND orders.created_at <= $2
    ORDER BY orders.created_at DESC
    LIMIT 15000;
  `;

  try {
    const { rows } = await pool.query<Order>(query, [start, end]);
    return NextResponse.json(rows, {
      headers: {
        "Cache-Control": "private, max-age=60, stale-while-revalidate=120",
      },
    });

  } catch (error: unknown) {
    console.error("API Error [GET /api/orders/historical]:", error);
    return NextResponse.json({ error: "Failed to fetch historical orders." }, { status: 500 });
  }
}
