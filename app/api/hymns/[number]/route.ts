import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ number: string }> }
) {
  const resolvedParams = await params;
  const number = Number(resolvedParams.number);
  
  if (isNaN(number)) {
    return NextResponse.json(
      { message: "Invalid hymn number" },
      { status: 400 }
    );
  }
  
  const hymn = await storage.getHymnByNumber(number);
  
  if (!hymn) {
    return NextResponse.json(
      { message: "Hymn not found" },
      { status: 404 }
    );
  }
  
  return NextResponse.json(hymn);
}

