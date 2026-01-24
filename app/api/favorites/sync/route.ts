import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { favorites } from "@/shared/schema";
import { eq, inArray } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { hymnNumbers, deviceId } = body;

    if (!Array.isArray(hymnNumbers) || !deviceId) {
      return NextResponse.json({ message: "Invalid data" }, { status: 400 });
    }

    const db = getDb();
    
    // Simple sync: ensure all numbers in hymnNumbers exist for this device
    for (const num of hymnNumbers) {
      await db.insert(favorites).values({ hymnNumber: num, deviceId }).onConflictDoNothing();
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Sync API Error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
