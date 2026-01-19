import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    // Debug: Check if DATABASE_URL is set
    if (!process.env.DATABASE_URL) {
      console.error("DATABASE_URL is not set in API route");
      return NextResponse.json(
        { message: "Database configuration error", error: "DATABASE_URL not set" },
        { status: 500 }
      );
    }
    
    const searchParams = request.nextUrl.searchParams;
    const input = api.hymns.list.input.parse({
      search: searchParams.get("search") || undefined,
      sort: searchParams.get("sort") || "number",
      page: searchParams.get("page") || "1",
      limit: searchParams.get("limit") || "20",
    });
    
    const result = await storage.getHymns(input);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Error in /api/hymns:", err);
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { message: "Invalid query parameters", errors: err.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { 
        message: "Internal server error",
        error: err instanceof Error ? err.message : String(err)
      },
      { status: 500 }
    );
  }
}

