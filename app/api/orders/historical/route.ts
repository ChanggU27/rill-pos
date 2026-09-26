import { NextResponse } from "next/server";
import pool from "@/lib/db";
import type { Order } from "@/lib/definitions";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const start = searchParams.get("start");
  const end = searchParams.get("end");

  if (!start || !end) {
    return NextResponse.json(
      { error: "Missing date parameters" },
      { status: 400 },
    );
  }

  const query = `
    SELECT 
      orders.id, orders.customer_id, customers.name AS customer_name, customers.phone AS customer_phone, customers.address AS customer_address,
      orders.order_type, orders.water_type, orders.round_refill_qty, orders.slim_refill_qty, orders.new_round_qty, orders.new_slim_qty,
      orders.total_amount, orders.payment_method, orders.payment_status, orders.status, orders.created_at, orders.updated_at
    FROM orders
    INNER JOIN customers ON orders.customer_id = customers.id
    WHERE orders.status != 'cancelled' 
      AND orders.created_at >= $1 
      AND orders.created_at <= $2
    ORDER BY orders.created_at DESC;
  `;

  try {
    const { rows } = await pool.query<Order>(query, [start, end]);
    return NextResponse.json(rows);
  } catch (error) {
    console.error("API Error [GET /api/orders/historical]:", error);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}
