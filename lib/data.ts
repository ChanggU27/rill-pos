import pool from "./db";
import {
  Customer,
  Order,
  PosMetrics,
  CustomerWithStats,
  DailyRevenueStat,
  StationPricing,
  PRICING
} from "./definitions";

import type { InventoryItem, InventoryLog } from "./definitions";

let schemaPromise: Promise<void> | null = null;
export async function ensureInventorySchema(): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      try {
        await pool.query(`
          ALTER TABLE orders ADD COLUMN IF NOT EXISTS bottled_500ml_qty INT DEFAULT 0;
          ALTER TABLE orders ADD COLUMN IF NOT EXISTS bottled_1l_qty INT DEFAULT 0;
          CREATE TABLE IF NOT EXISTS inventory (
            id VARCHAR(50) PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            category VARCHAR(50) NOT NULL,
            stock INT NOT NULL DEFAULT 0,
            low_stock_threshold INT NOT NULL DEFAULT 10,
            unit VARCHAR(20) NOT NULL DEFAULT 'units',
            unit_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
          );
          INSERT INTO inventory (id, name, category, stock, low_stock_threshold, unit, unit_price)
          VALUES 
            ('round_5gal', 'Round 5-Gallon Container', 'container', 50, 15, 'units', 150),
            ('slim_5gal', 'Slim 5-Gallon Container', 'container', 30, 15, 'units', 150),
            ('bottled_500ml', 'Bottled Water (500ml)', 'bottled_water', 120, 48, 'bottles', 10),
            ('bottled_1l', 'Bottled Water (1 Liter)', 'bottled_water', 60, 48, 'bottles', 15)
          ON CONFLICT (id) DO UPDATE
          SET low_stock_threshold = EXCLUDED.low_stock_threshold;
        
        CREATE TABLE IF NOT EXISTS inventory_logs (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          item_id VARCHAR(50) NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
          change_qty INT NOT NULL,
          previous_stock INT NOT NULL,
          new_stock INT NOT NULL,
          reason VARCHAR(50) NOT NULL,
          reference_id VARCHAR(100),
          notes TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS station_pricing(
          id VARCHAR(50) PRIMARY KEY,
          price NUMERIC(10, 2) NOT NULL,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        INSERT INTO station_pricing (id, price)
        VALUES
                  ('refill', 35),
          ('round_container', 150),
          ('slim_container', 150),
          ('bottled_500ml', 10),
          ('bottled_1l', 15)
        ON CONFLICT (id) DO NOTHING;
         
        CREATE INDEX IF NOT EXISTS idx_inventory_logs_created_at ON inventory_logs(created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_inventory_logs_item ON inventory_logs(item_id, created_at DESC);
        `);
      } catch (error) {
        console.error("Database Error [ensureInventorySchema]:", error);
        schemaPromise = null;
      }
    })();
  }
  return schemaPromise;
}

// 1. Comprehensive POS & Operations metrics
export async function fetchPosDashboardData(): Promise<PosMetrics> {
  try {
    await ensureInventorySchema();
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
      total_bottled_500ml: string;
      total_bottled_1l: string;
    }>(`
      WITH today_orders AS (
        SELECT *
        FROM orders
        WHERE status != 'cancelled'
          AND (created_at AT TIME ZONE 'Asia/Manila')::date = (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Manila')::date
      )
      SELECT 
        COUNT(*) AS total_orders,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total_amount ELSE 0 END), 0) AS total_paid,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' AND payment_method = 'cash' THEN total_amount ELSE 0 END), 0) AS cash_paid,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' AND payment_method IN ('online', 'gcash') THEN total_amount ELSE 0 END), 0) AS online_paid,
        COALESCE(SUM(CASE WHEN payment_status = 'unpaid' THEN total_amount ELSE 0 END), 0) AS unpaid,
        COUNT(CASE WHEN payment_status = 'unpaid' THEN 1 END) AS pending_orders,
        COALESCE(SUM(round_refill_qty), 0) AS total_round_refills,
        COALESCE(SUM(slim_refill_qty), 0) AS total_slim_refills,
        COALESCE(SUM(new_round_qty + new_slim_qty), 0) AS total_new_bottles,
        COALESCE(SUM(new_round_qty), 0) AS total_new_round,
        COALESCE(SUM(new_slim_qty), 0) AS total_new_slim,
        COALESCE(SUM(bottled_500ml_qty), 0) AS total_bottled_500ml,
        COALESCE(SUM(bottled_1l_qty), 0) AS total_bottled_1l
      FROM today_orders;
    `);

    const customerCountPromise = pool.query<{ count: string }>(
      "SELECT COUNT(*) AS count FROM customers"
    );
    const [ordersRes, customerRes] = await Promise.all([
      ordersStatsPromise,
      customerCountPromise
    ]);
    const row = ordersRes.rows[0];
    const onlineAmount = Number(row?.online_paid ?? 0);

    const totalNewRound = Number(row?.total_new_round ?? 0);
    const totalNewSlim = Number(row?.total_new_slim ?? 0);
    const totalNewContainers = Number(row?.total_new_bottles ?? 0);
    const totalBottled500ml = Number(row?.total_bottled_500ml ?? 0);
    const totalBottled1L = Number(row?.total_bottled_1l ?? 0);
    const totalRetailSold =
      totalNewContainers + totalBottled500ml + totalBottled1L;

    return {
      numberOfOrders: Number(row?.total_orders ?? 0),
      totalPaidRevenue: Number(row?.total_paid ?? 0),
      cashRevenue: Number(row?.cash_paid ?? 0),
      onlineRevenue: onlineAmount,
      unpaidReceivables: Number(row?.unpaid ?? 0),
      numberOfPendingOrders: Number(row?.pending_orders ?? 0),
      numberOfCustomers: Number(customerRes.rows[0]?.count ?? 0),
      totalRoundRefills: Number(row?.total_round_refills ?? 0),
      totalSlimRefills: Number(row?.total_slim_refills ?? 0),
      totalNewContainers,
      totalNewRoundContainers: totalNewRound,
      totalNewSlimContainers: totalNewSlim,
      totalBottled500ml,
      totalBottled1L,
      totalRetailSold
    };
  } catch (error) {
    console.error("Database Error [fetchPosDashboardData]:", error);
    throw new Error("Failed to fetch POS dashboard data.");
  }
}

// Fetch 7-day sparkline
export async function fetchWeeklyRevenue(): Promise<DailyRevenueStat[]> {
  try {
    const { rows } = await pool.query<{
      date: string;
      revenue: string;
      gallons: string;
    }>(`
      WITH past_7_days AS (
        SELECT (CURRENT_DATE AT TIME ZONE 'Asia/Manila' - (i || ' days')::interval)::date AS day
        FROM generate_series(6, 0, -1) AS i
      )
      SELECT 
        TO_CHAR(d.day, 'YYYY-MM-DD') AS date,
        COALESCE(SUM(CASE WHEN o.payment_status = 'paid' THEN o.total_amount ELSE 0 END), 0) AS revenue,
        COALESCE(
          ROUND(
            SUM(
              (o.round_refill_qty + o.slim_refill_qty) * 5 +
              (COALESCE(o.bottled_500ml_qty, 0) * 0.5 + COALESCE(o.bottled_1l_qty, 0) * 1.0) / 3.78541
            )::numeric, 1
          ), 0
        ) AS gallons
      FROM past_7_days d
      LEFT JOIN orders o 
        ON (o.created_at AT TIME ZONE 'Asia/Manila')::date = d.day 
        AND o.status != 'cancelled'
      GROUP BY d.day
      ORDER BY d.day ASC;
    `);

    return rows.map((r) => ({
      date: r.date,
      revenue: Number(r.revenue),
      gallons: Number(r.gallons)
    }));
  } catch (error) {
    console.error("Database Error [fetchWeeklyRevenue]:", error);
    return [];
  }
}

// fetch all customers for selection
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

// Fetch all customers with lifetime order stats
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

// Fetch recent orders specifically for the active POS dispatch queue (lightweight)
export async function fetchActiveOrders(limit = 150): Promise<Order[]> {
  try {
    await ensureInventorySchema();
    const query = `
      SELECT 
        orders.id, orders.customer_id, customers.name AS customer_name, customers.phone AS customer_phone, customers.address AS customer_address,
        orders.order_type, orders.water_type, orders.round_refill_qty, orders.slim_refill_qty, orders.new_round_qty, orders.new_slim_qty,
        orders.bottled_500ml_qty, orders.bottled_1l_qty AS "bottled_1L_qty",
        orders.total_amount, orders.payment_method, orders.payment_status, orders.status, orders.created_at, orders.updated_at
      FROM orders
      INNER JOIN customers ON orders.customer_id = customers.id
      ORDER BY orders.created_at DESC
      LIMIT $1;
    `;
    const { rows } = await pool.query<Order>(query, [limit]);
    return rows;
  } catch (error) {
    console.error("Database Error [fetchActiveOrders]:", error);
    throw new Error("Failed to fetch active POS orders.");
  }
}

export async function fetchLedgerOrders(): Promise<Order[]> {
  try {
    await ensureInventorySchema();
    const query = `
      SELECT 
        orders.id, orders.customer_id, customers.name AS customer_name, customers.phone AS customer_phone, customers.address AS customer_address,
        orders.order_type, orders.water_type, orders.round_refill_qty, orders.slim_refill_qty, orders.new_round_qty, orders.new_slim_qty,
        orders.bottled_500ml_qty, orders.bottled_1l_qty AS "bottled_1L_qty",
        orders.total_amount, orders.payment_method, orders.payment_status, orders.status, orders.created_at, orders.updated_at
      FROM orders
      INNER JOIN customers ON orders.customer_id = customers.id
      ORDER BY orders.created_at DESC
      LIMIT 1000;
    `;
    const { rows } = await pool.query<Order>(query);
    return rows;
  } catch (error) {
    console.error("Database Error [fetchLedgerOrders]:", error);
    throw new Error("Failed to fetch ledger orders.");
  }
}

export async function fetchInventory(): Promise<InventoryItem[]> {
  try {
    await ensureInventorySchema();
    const { rows } = await pool.query<InventoryItem>(`
    SELECT id, name, category, stock, low_stock_threshold, unit, unit_price, updated_at
    FROM inventory
    ORDER BY 
      CASE id
        WHEN 'slim_5gal' THEN 1
        WHEN 'round_5gal' THEN 2
        WHEN 'bottled_500ml' THEN 3
        WHEN 'bottled_1l' THEN 4
        ELSE 5
      END;
    `);
    return rows;
  } catch (error) {
    console.error("Database Error [fetchInventory]:", error);
    return [];
  }
}

export async function fetchInventoryLogs(
  itemId?: string,
  page: number = 1,
  pageSize: number = 10
): Promise<{
  logs: InventoryLog[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}> {
  await ensureInventorySchema();
  try {
    const offset = Math.max(0, (page - 1) * pageSize);

    const countQuery = itemId
      ? "SELECT COUNT(*) AS total FROM inventory_logs WHERE item_id = $1"
      : "SELECT COUNT(*) AS total FROM inventory_logs";
    const countParams = itemId ? [itemId] : [];

    const dataQuery = itemId
      ? `
        SELECT 
          l.id, l.item_id, l.change_qty, l.previous_stock, l.new_stock,
          l.reason, l.reference_id, l.notes, l.created_at,
          i.name AS item_name, i.unit AS item_unit
        FROM inventory_logs l
        JOIN inventory i ON l.item_id = i.id
        WHERE l.item_id = $1
        ORDER BY l.created_at DESC
        LIMIT $2 OFFSET $3
      `
      : `
        SELECT 
          l.id, l.item_id, l.change_qty, l.previous_stock, l.new_stock,
          l.reason, l.reference_id, l.notes, l.created_at,
          i.name AS item_name, i.unit AS item_unit
        FROM inventory_logs l
        JOIN inventory i ON l.item_id = i.id
        ORDER BY l.created_at DESC
        LIMIT $1 OFFSET $2
      `;

    const dataParams = itemId ? [itemId, pageSize, offset] : [pageSize, offset];
    const [countRes, dataRes] = await Promise.all([
      pool.query<{ total: string }>(countQuery, countParams),
      pool.query<InventoryLog>(dataQuery, dataParams)
    ]);
    const totalCount = parseInt(countRes.rows[0]?.total || "0", 10);
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

    return {
      logs: dataRes.rows,
      totalCount,
      totalPages,
      currentPage: page
    };
  } catch (error) {
    console.error("Database Error [fetchInventoryLogs]:", error);
    return {
      logs: [],
      totalCount: 0,
      totalPages: 1,
      currentPage: 1
    };
  }
}

export async function fetchStationPricing(): Promise<StationPricing> {
  const fallback: StationPricing = {
    refill: PRICING.refill,
    round_container: PRICING.containers.round,
    slim_container: PRICING.containers.slim,
    bottled_500ml: PRICING.bottledWater.size500ml,
    bottled_1l: PRICING.bottledWater.size1L
  };

  try {
    await ensureInventorySchema();
    const { rows } = await pool.query<{ id: string; price: string }>(
      "SELECT id, price FROM station_pricing;"
    );

    const priceMap = new Map(rows.map((r) => [r.id, Number(r.price)]));

    return {
      refill: priceMap.get("refill") ?? fallback.refill,
      round_container:
        priceMap.get("round_container") ?? fallback.round_container,
      slim_container: priceMap.get("slim_container") ?? fallback.slim_container,
      bottled_500ml: priceMap.get("bottled_500ml") ?? fallback.bottled_500ml,
      bottled_1l: priceMap.get("bottled_1l") ?? fallback.bottled_1l
    };
  } catch (error) {
    console.error("Database Error [fetchStationPricing]:", error);
    return fallback;
  }
}
