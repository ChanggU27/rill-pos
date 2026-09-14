import pool from "./db";
import type { Customer, Order, PosMetrics } from "./definitions";

// 1. Comprehensive POS & Operations metrics
export async function fetchPosDashboardData(): Promise<PosMetrics> {
  const client = await pool.connect();
  try {
    const ordersStatsPromise = client.query<{
      total_orders: string;
      total_paid: string;
      cash_paid: string;
      gcash_paid: string;
      unpaid: string;
      pending_orders: string;
      total_round_refills: string;
      total_slim_refills: string;
      total_new_bottles: string;
    }>(`
      SELECT 
        COUNT(*) AS total_orders,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total_amount ELSE 0 END), 0) AS total_paid,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' AND payment_method = 'cash' THEN total_amount ELSE 0 END), 0) AS cash_paid,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' AND payment_method IN ('gcash', 'online') THEN total_amount ELSE 0 END), 0) AS gcash_paid,
        COALESCE(SUM(CASE WHEN payment_status = 'unpaid' THEN total_amount ELSE 0 END), 0) AS unpaid,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) AS pending_orders,
        COALESCE(SUM(round_refill_qty), 0) AS total_round_refills,
        COALESCE(SUM(slim_refill_qty), 0) AS total_slim_refills,
        COALESCE(SUM(new_round_qty + new_slim_qty), 0) AS total_new_bottles
      FROM orders;
    `);

    const customerCountPromise = client.query<{ count: string }>(
      "SELECT COUNT(*) AS count FROM customers",
    );

    const [ordersRes, customerRes] = await Promise.all([
      ordersStatsPromise,
      customerCountPromise,
    ]);

    const row = ordersRes.rows[0];

    return {
      numberOfOrders: Number(row?.total_orders ?? 0),
      totalPaidRevenue: Number(row?.total_paid ?? 0),
      cashRevenue: Number(row?.cash_paid ?? 0),
      gcashRevenue: Number(row?.gcash_paid ?? 0),
      unpaidReceivables: Number(row?.unpaid ?? 0),
      numberOfPendingOrders: Number(row?.pending_orders ?? 0),
      numberOfCustomers: Number(customerRes.rows[0]?.count ?? 0),
      totalRoundRefills: Number(row?.total_round_refills ?? 0),
      totalSlimRefills: Number(row?.total_slim_refills ?? 0),
      totalNewBottles: Number(row?.total_new_bottles ?? 0),
    };
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch POS dashboard data.");
  } finally {
    client.release();
  }
}

// Backwards-compatible wrapper
export async function fetchDashboardCardData() {
  const data = await fetchPosDashboardData();
  return {
    numberOfOrders: data.numberOfOrders,
    totalPaidRevenue: data.totalPaidRevenue,
    numberOfPendingOrders: data.numberOfPendingOrders,
    numberOfCustomers: data.numberOfCustomers,
  };
}

// 2. Fetch latest orders with relational join
export async function fetchLatestOrders(): Promise<Order[]> {
  const client = await pool.connect();
  try {
    const query = `
      SELECT 
        orders.id,
        orders.customer_id,
        customers.name AS customer_name,
        customers.phone AS customer_phone,
        customers.address AS customer_address,
        orders.order_type,
        orders.round_refill_qty,
        orders.slim_refill_qty,
        orders.new_round_qty,
        orders.new_slim_qty,
        orders.total_amount,
        orders.payment_method,
        orders.payment_status,
        orders.status,
        orders.created_at,
        orders.updated_at
      FROM orders
      INNER JOIN customers ON orders.customer_id = customers.id
      ORDER BY orders.created_at DESC
      LIMIT 10;
    `;
    const { rows } = await client.query<Order>(query);
    return rows;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch latest orders.");
  } finally {
    client.release();
  }
}

// 3. fetch all customers for selection
export async function fetchCustomers(): Promise<Customer[]> {
  const client = await pool.connect();
  try {
    const { rows } = await client.query<Customer>(`
      SELECT id, name, phone, address, created_at
      FROM customers
      ORDER BY name ASC;
      `);
    return rows;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch all customers.");
  } finally {
    client.release();
  }
}
