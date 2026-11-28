
import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/db";
import type { Profile } from "@/types";

export async function GET() {
  try {
    const db = await getDatabase();

    const result = db.exec(`
      SELECT
        p.id,
        p.name,
        p.age,
        p.photo,
        p.bio,
        p.city,
        p.college,
        p.interests
      FROM profiles p
      WHERE NOT EXISTS (
        SELECT 1
        FROM swipes s
        WHERE s.profile_id = p.id
      )
      ORDER BY p.id ASC;
    `);

    const profiles: Profile[] = (result[0]?.values ?? []).map(
      (row) => ({
        id: Number(row[0]),
        name: String(row[1]),
        age: Number(row[2]),
        photo: String(row[3]),
        bio: String(row[4]),
        city: String(row[5]),
        college: String(row[6]),
        interests: JSON.parse(String(row[7])),
      })
    );

    return NextResponse.json({
      success: true,
      profiles,
      total: profiles.length,
    });
  } catch (error) {
    console.error("Feed API error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load discovery feed." },
      { status: 500 }
    );
  }
}
