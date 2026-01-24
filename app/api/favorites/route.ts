import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { favorites } from "@/shared/schema";
import { eq, and } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { hymnNumber, deviceId, action } = body;

    if (!hymnNumber || !deviceId) {
      return NextResponse.json({ message: "Missing data" }, { status: 400 });
    }

    const db = getDb();

    if (action === "add") {
      await db.insert(favorites).values({ hymnNumber, deviceId }).onConflictDoNothing();
    } else if (action === "remove") {
      await db.delete(favorites).where(
        and(
          eq(favorites.hymnNumber, hymnNumber),
          eq(favorites.deviceId, deviceId)
        )
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Favorites API Error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
