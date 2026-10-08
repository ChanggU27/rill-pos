import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { getSession } from "@/lib/session";

export async function GET() {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const query = `
      SELECT 
        TO_CHAR(created_at AT TIME ZONE 'Asia/Manila', 'YYYY-MM-DD') AS date,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total_amount ELSE 0 END), 0)::float AS revenue
      FROM orders
      WHERE status != 'cancelled'
      GROUP BY 1
      ORDER BY 1 ASC;
    `;

        const { rows } = await pool.query<{ date: string; revenue: number }>(query);

        const dailyMap: Record<string, number> = {};
        for (const row of rows) {
            dailyMap[row.date] = Number(row.revenue);
        }

        return NextResponse.json(dailyMap, {
            headers: {
                "Cache-Control": "private, max-age=60, stale-while-revalidate=120",
            },
        });
    } catch (error: unknown) {
        console.error("API Error [GET /api/orders/daily-revenue]:", error);
        return NextResponse.json(
            { error: "Failed to fetch daily revenue." },
            { status: 500 }
        );
    }
}
