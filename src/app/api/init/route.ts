
import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/db";
import { seedProfiles } from "@/lib/seed";

export async function GET() {
  try {
    await getDatabase();
    await seedProfiles();

    const db = await getDatabase();

    const result = db.exec(`
      SELECT COUNT(*) AS total
      FROM profiles
    `);

    const totalProfiles = Number(
      result[0]?.values[0]?.[0] ?? 0
    );

    return NextResponse.json({
      success: true,
      message: "Database initialized successfully.",
      totalProfiles,
    });
  } catch (error) {
    console.error("Database initialization failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Database initialization failed.",
      },
      { status: 500 }
    );
  }
}
