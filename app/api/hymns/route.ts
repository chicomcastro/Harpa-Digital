import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const queryParams = Object.fromEntries(searchParams.entries());
    
    const input = api.hymns.list.input.parse({
      ...queryParams,
      page: queryParams.page ? Number(queryParams.page) : undefined,
      limit: queryParams.limit ? Number(queryParams.limit) : undefined,
    });
    
    const result = await storage.getHymns(input);

    // If there's a search, we want to prioritize favorites if provided in context
    // For now, the client will handle sorting since favorites are in localStorage
    
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ message: "Invalid query parameters" }, { status: 400 });
    }
    console.error("API Error:", err);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
