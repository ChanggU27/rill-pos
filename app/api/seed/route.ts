import { NextResponse } from "next/server";
import { seedDatabase } from "@/lib/seed";

export async function GET(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Database seeding is disabled in production." },
      { status: 403 },
    );
  }

  const { searchParams } = new URL(request.url);
  const secret = searchParams.get("secret");
  const expectedSecret = process.env.ADMIN_PIN;

  if (!expectedSecret || secret !== expectedSecret) {
    return NextResponse.json(
      { error: "Unauthorized: Missing or invalid secret key." },
      { status: 401 },
    );
  }

  try {
    await seedDatabase();
    return NextResponse.json({
      message: "Database initialized and seeded successfully!",
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to seed database.",
      },
      { status: 300 },
    );
  }
}
