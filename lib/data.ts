import pool from "./db";
import type {
  Customer,
  Order,
  PosMetrics,
  CustomerWithStats,
} from "./definitions";

export function getDailyCutoffDate(now = new Date(), cutoffHour = 0): Date {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(now);
  const getPart = (type: string) => parts.find((p) => p.type === type)!.value;
  const year = parseInt(getPart("year"), 10);
  const month = parseInt(getPart("month"), 10) - 1;
  const day = parseInt(getPart("day"), 10);
  const hour = parseInt(getPart("hour"), 10);

  const cutoffDay = hour < cutoffHour ? day - 1 : day;
  return new Date(Date.UTC(year, month, cutoffDay, cutoffHour - 8, 0, 0, 0));
}

// 1. Comprehensive POS & Operations metrics
export async function fetchPosDashboardData(): Promise<PosMetrics> {
  try {
    const cutoffDate = getDailyCutoffDate();
    const ordersStatsPromise = pool.query<{
      total_orders: string;
      total_paid: string;
      cash_paid: string;
      online_paid: string;
      unpaid: string;
      pending_orders: string;
      total_round_refills: string;
      total_slim_refills: string;
      total_new_bottles: string;
      total_new_round: string;
      total_new_slim: string;
    }>(
      `
      SELECT 
        COUNT(CASE WHEN created_at >= $1 THEN 1 END) AS total_orders,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total_amount ELSE 0 END), 0) AS total_paid,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' AND payment_method = 'cash' THEN total_amount ELSE 0 END), 0) AS cash_paid,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' AND payment_method IN ('online', 'gcash') THEN total_amount ELSE 0 END), 0) AS online_paid,
        COALESCE(SUM(CASE WHEN payment_status = 'unpaid' AND created_at >= $1 THEN total_amount ELSE 0 END), 0) AS unpaid,
        COUNT(CASE WHEN payment_status = 'unpaid' AND created_at >= $1 THEN 1 END) AS pending_orders,
        COALESCE(SUM(CASE WHEN created_at >= $1 THEN round_refill_qty ELSE 0 END), 0) AS total_round_refills,
        COALESCE(SUM(CASE WHEN created_at >= $1 THEN slim_refill_qty ELSE 0 END), 0) AS total_slim_refills,
        COALESCE(SUM(CASE WHEN created_at >= $1 THEN new_round_qty + new_slim_qty ELSE 0 END), 0) AS total_new_bottles,
        COALESCE(SUM(CASE WHEN created_at >= $1 THEN new_round_qty ELSE 0 END), 0) AS total_new_round,
        COALESCE(SUM(CASE WHEN created_at >= $1 THEN new_slim_qty ELSE 0 END), 0) AS total_new_slim
      FROM orders
      WHERE status != 'cancelled'
        AND (created_at >= $1 OR updated_at >= $1);
    `,
      [cutoffDate],
    );
    const customerCountPromise = pool.query<{ count: string }>(
      "SELECT COUNT(*) AS count FROM customers",
    );
    const [ordersRes, customerRes] = await Promise.all([
      ordersStatsPromise,
      customerCountPromise,
    ]);
    const row = ordersRes.rows[0];
    const onlineAmount = Number(row?.online_paid ?? 0);

    const totalNewRound = Number(row?.total_new_round ?? 0);
    const totalNewSlim = Number(row?.total_new_slim ?? 0);
    const totalNewContainers = Number(row?.total_new_bottles ?? 0);

    return {
      numberOfOrders: Number(row?.total_orders ?? 0),
      totalPaidRevenue: Number(row?.total_paid ?? 0),
      cashRevenue: Number(row?.cash_paid ?? 0),
      onlineRevenue: onlineAmount,
      gcashRevenue: onlineAmount,
      unpaidReceivables: Number(row?.unpaid ?? 0),
      numberOfPendingOrders: Number(row?.pending_orders ?? 0),
      numberOfCustomers: Number(customerRes.rows[0]?.count ?? 0),
      totalRoundRefills: Number(row?.total_round_refills ?? 0),
      totalSlimRefills: Number(row?.total_slim_refills ?? 0),
      totalNewContainers,
      totalNewRoundContainers: totalNewRound,
      totalNewSlimContainers: totalNewSlim,

      totalNewBottles: totalNewContainers,
      totalNewRoundBottles: totalNewRound,
      totalNewSlimBottles: totalNewSlim,
    };
  } catch (error) {
    console.error("Database Error [fetchPosDashboardData]:", error);
    throw new Error("Failed to fetch POS dashboard data.");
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
  try {
    const query = `
      SELECT 
        orders.id,
        orders.customer_id,
        customers.name AS customer_name,
        customers.phone AS customer_phone,
        customers.address AS customer_address,
        orders.order_type,
        orders.water_type,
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
      WHERE orders.status != 'cancelled'
      ORDER BY orders.created_at DESC
      LIMIT 10;
    `;
    const { rows } = await pool.query<Order>(query);
    return rows;
  } catch (error) {
    console.error("Database Error [fetchLatestOrders]:", error);
    throw new Error("Failed to fetch latest orders.");
  }
}

// 3. fetch all customers for selection
export async function fetchCustomers(): Promise<Customer[]> {
  try {
    const { rows } = await pool.query<Customer>(`
      SELECT id, name, phone, address, created_at
      FROM customers
      ORDER BY name ASC;
    `);
    return rows;
  } catch (error) {
    console.error("Database Error [fetchCustomers]:", error);
    throw new Error("Failed to fetch all customers.");
  }
}

// 4. Fetch all customers with lifetime order stats
export async function fetchCustomersWithStats(): Promise<CustomerWithStats[]> {
  try {
    const { rows } = await pool.query<CustomerWithStats>(`
      SELECT
        c.id,
        c.name,
        c.phone,
        c.address,
        c.created_at,
        COUNT(o.id)::int AS total_orders,
        COALESCE(SUM(CASE WHEN o.payment_status = 'paid' THEN o.total_amount ELSE 0 END), 0)::float AS total_spent,
        MAX(o.created_at) AS last_order_date
      FROM customers c
      LEFT JOIN orders o ON c.id = o.customer_id AND o.status != 'cancelled'
      GROUP BY c.id, c.name, c.phone, c.address, c.created_at
      ORDER BY c.name ASC;
    `);
    return rows;
  } catch (error) {
    console.error("Database Error [fetchCustomersWithStats]:", error);
    throw new Error("Failed to fetch customers with stats.");
  }
}

export async function fetchLedgerOrders(): Promise<Order[]> {
  try {
    const query = `
      SELECT 
        orders.id, orders.customer_id, customers.name AS customer_name, customers.phone AS customer_phone, customers.address AS customer_address,
        orders.order_type, orders.water_type, orders.round_refill_qty, orders.slim_refill_qty, orders.new_round_qty, orders.new_slim_qty,
        orders.total_amount, orders.payment_method, orders.payment_status, orders.status, orders.created_at, orders.updated_at
      FROM orders
      INNER JOIN customers ON orders.customer_id = customers.id
      ORDER BY orders.created_at DESC
      LIMIT 3000;
    `;
    const { rows } = await pool.query<Order>(query);
    return rows;
  } catch (error) {
    console.error("Database Error [fetchLedgerOrders]:", error);
    throw new Error("Failed to fetch ledger orders.");
  }
}
