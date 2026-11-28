
import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/db";
import { seedProfiles } from "@/lib/seed";

export async function GET() {
  try {
    await getDatabase();
    await seedProfiles();

    const db = await getDatabase();

    const result = db.exec(`
      SELECT
        COUNT(*) AS total,
        SUM(liked_user) AS likes_received
      FROM profiles
    `);

    const values = result[0]?.values[0] ?? [0, 0];

    return NextResponse.json({
      success: true,
      message: "Database initialized successfully.",
      totalProfiles: Number(values[0]),
      profilesWhoLikedUser: Number(values[1]),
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
