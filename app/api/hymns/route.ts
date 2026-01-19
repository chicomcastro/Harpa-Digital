import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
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
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { message: "Invalid query parameters" },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

