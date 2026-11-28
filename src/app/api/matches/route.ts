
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
        p.interests,
        m.matched_at
      FROM matches m
      INNER JOIN profiles p
        ON p.id = m.profile_id
      ORDER BY m.matched_at DESC;
    `);

    const matches: Profile[] = (result[0]?.values ?? []).map(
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
      matches,
      total: matches.length,
    });
  } catch (error) {
    console.error("Matches API error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load matches." },
      { status: 500 }
    );
  }
}
