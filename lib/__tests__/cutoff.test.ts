import { describe, it, expect, vi, beforeEach } from "vitest";
import { fetchPosDashboardData } from "@/lib/data";
import pool from "@/lib/db";
vi.mock("@/lib/dal", () => ({
  requireSession: vi.fn().mockResolvedValue({ userId: "test-user", username: "test", name: "Test User" }),
}));


describe("POS Daily Dashboard Metrics & Manila Cutoff", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches today's POS metrics using Manila timezone cutoff CTE", async () => {
    const mockOrderRow = {
      total_orders: "12",
      total_paid: "4500",
      cash_paid: "3000",
      online_paid: "1500",
      unpaid: "350",
      pending_orders: "1",
      total_round_refills: "20",
      total_slim_refills: "15",
      total_new_bottles: "4",
      total_new_round: "2",
      total_new_slim: "2",
      total_bottled_500ml: "24",
      total_bottled_1l: "12"
    };

    const mockCustomerRow = { count: "8" };

    const querySpy = vi
      .spyOn(pool, "query")
      .mockImplementation(async (sql: unknown) => {
        const sqlText =
          typeof sql === "string"
            ? sql
            : (sql as { text?: string })?.text || "";
        if (sqlText.includes("FROM today_orders")) {
          return { rows: [mockOrderRow], rowCount: 1 } as never;
        }
        if (sqlText.includes("FROM customers")) {
          return { rows: [mockCustomerRow], rowCount: 1 } as never;
        }
        return { rows: [], rowCount: 0 } as never;
      });

    const metrics = await fetchPosDashboardData();

    // Verify SQL query contains the CTE and Manila timezone cutoff
    const ordersQuery = querySpy.mock.calls.find((call) => {
      const sqlText =
        typeof call[0] === "string"
          ? call[0]
          : (call[0] as { text?: string })?.text || "";
      return sqlText.includes("today_orders AS");
    });

    expect(ordersQuery).toBeDefined();
    const querySql =
      typeof ordersQuery![0] === "string"
        ? ordersQuery![0]
        : (ordersQuery![0] as { text: string }).text;
    expect(querySql).toContain("today_orders AS");
    expect(querySql).toContain("today_orders AS");
    expect(querySql).toContain("date_trunc('day', CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Manila')");

    // Verify parsed numeric metrics
    expect(metrics.numberOfOrders).toBe(12);
    expect(metrics.totalPaidRevenue).toBe(4500);
    expect(metrics.cashRevenue).toBe(3000);
    expect(metrics.onlineRevenue).toBe(1500);
    expect(metrics.unpaidReceivables).toBe(350);
    expect(metrics.numberOfPendingOrders).toBe(1);
    expect(metrics.numberOfCustomers).toBe(8);

    // Verify volumes (refills, containers, bottled water)
    expect(metrics.totalRoundRefills).toBe(20);
    expect(metrics.totalSlimRefills).toBe(15);
    expect(metrics.totalNewContainers).toBe(4);
    expect(metrics.totalNewRoundContainers).toBe(2);
    expect(metrics.totalNewSlimContainers).toBe(2);
    expect(metrics.totalBottled500ml).toBe(24);
    expect(metrics.totalBottled1L).toBe(12);
    expect(metrics.totalRetailSold).toBe(40); // 4 containers + 24 + 12 = 40
  });

  it("evaluates Manila midnight boundary correctly for ISO timestamps", () => {
    const toManilaDate = (isoString: string) => {
      return new Date(isoString).toLocaleDateString("en-CA", {
        timeZone: "Asia/Manila"
      });
    };

    // 11:59 PM Manila (15:59 UTC on Sept 17) belongs to Sept 17
    expect(toManilaDate("2026-09-17T15:59:00Z")).toBe("2026-09-17");

    // 12:00 AM Midnight Manila (16:00 UTC on Sept 17) rolls over to Sept 18
    expect(toManilaDate("2026-09-17T16:00:00Z")).toBe("2026-09-18");

    // 12:05 AM Manila (16:05 UTC on Sept 17) belongs to Sept 18
    expect(toManilaDate("2026-09-17T16:05:00Z")).toBe("2026-09-18");
  });
});
