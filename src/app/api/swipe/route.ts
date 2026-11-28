
import { NextRequest, NextResponse } from "next/server";
import { getDatabase, saveDatabase } from "@/lib/db";
import type { Profile, SwipeDirection } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const profileId = Number(body.profileId);
    const direction = body.direction as SwipeDirection;

    if (
      !Number.isInteger(profileId) ||
      profileId <= 0 ||
      !["like", "pass"].includes(direction)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid swipe data." },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    // Check whether the profile exists.
    const profileResult = db.exec(
      "SELECT * FROM profiles WHERE id = ?",
      [profileId]
    );

    if (!profileResult.length || !profileResult[0].values.length) {
      return NextResponse.json(
        { success: false, message: "Profile not found." },
        { status: 404 }
      );
    }

    // Prevent duplicate swipes.
    const existingSwipe = db.exec(
      "SELECT id FROM swipes WHERE profile_id = ?",
      [profileId]
    );

    if (existingSwipe.length && existingSwipe[0].values.length) {
      return NextResponse.json(
        { success: false, message: "You have already swiped on this profile." },
        { status: 409 }
      );
    }

    // Record the swipe.
    db.run(
      "INSERT INTO swipes (profile_id, direction) VALUES (?, ?)",
      [profileId, direction]
    );

    let isMatch = false;
    let matchedProfile: Profile | null = null;

    // A match happens only when both users like each other.
    if (direction === "like") {
      const likeResult = db.exec(
        "SELECT liked_user FROM profiles WHERE id = ?",
        [profileId]
      );

      const alreadyLikedUser = Number(
        likeResult[0]?.values[0]?.[0] ?? 0
      );

      if (alreadyLikedUser === 1) {
        db.run(
          "INSERT INTO matches (profile_id) VALUES (?)",
          [profileId]
        );

        isMatch = true;

        const row = profileResult[0].values[0];

        matchedProfile = {
          id: Number(row[0]),
          name: String(row[1]),
          age: Number(row[2]),
          photo: String(row[3]),
          bio: String(row[4]),
          city: String(row[5]),
          college: String(row[6]),
          interests: JSON.parse(String(row[7])),
        };
      }
    }

    // Persist the database to disk.
    saveDatabase();

    return NextResponse.json({
      success: true,
      isMatch,
      match: matchedProfile,
      message: isMatch
        ? "It's a match!"
        : direction === "like"
          ? "Profile liked successfully."
          : "Profile passed successfully.",
    });
  } catch (error) {
    console.error("Swipe API error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to process swipe." },
      { status: 500 }
    );
  }
}
