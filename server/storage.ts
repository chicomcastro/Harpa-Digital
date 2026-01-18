import { db } from "./db";
import { hymns, type Hymn, type InsertHymn } from "@shared/schema";
import { asc, desc, like, or, eq, sql } from "drizzle-orm";

export interface IStorage {
  getHymns(params: {
    search?: string;
    sort?: "number" | "title";
    page: number;
    limit: number;
  }): Promise<{ items: Hymn[]; total: number }>;
  getHymnByNumber(number: number): Promise<Hymn | undefined>;
  seedHymns(hymns: InsertHymn[]): Promise<void>;
  countHymns(): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  async getHymns({
    search,
    sort = "number",
    page,
    limit,
  }: {
    search?: string;
    sort?: "number" | "title";
    page: number;
    limit: number;
  }): Promise<{ items: Hymn[]; total: number }> {
    const offset = (page - 1) * limit;

    let whereClause = undefined;
    if (search) {
      const searchLower = `%${search.toLowerCase()}%`;
      // Search in number (cast to text), title, chorus, and verse content
      // Note: searching deep in JSONB verses might be slow without specific indexing, 
      // but for <1000 records it is instantaneous.
      // We'll search title and content mainly.
      whereClause = or(
        like(hymns.title, searchLower),
        like(sql`CAST(${hymns.number} AS TEXT)`, searchLower),
        like(hymns.chorus, searchLower),
        // Simple text search on the JSON string representation for verses
        sql`${hymns.verses}::text ILIKE ${searchLower}` 
      );
    }

    const [countResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(hymns)
      .where(whereClause);

    const total = Number(countResult.count);

    const orderBy = sort === "title" ? asc(hymns.title) : asc(hymns.number);

    const items = await db
      .select()
      .from(hymns)
      .where(whereClause)
      .orderBy(orderBy)
      .limit(limit)
      .offset(offset);

    return { items, total };
  }

  async getHymnByNumber(number: number): Promise<Hymn | undefined> {
    const [hymn] = await db
      .select()
      .from(hymns)
      .where(eq(hymns.number, number));
    return hymn;
  }

  async seedHymns(data: InsertHymn[]): Promise<void> {
    if (data.length === 0) return;
    // Batch insert
    await db.insert(hymns).values(data).onConflictDoNothing();
  }

  async countHymns(): Promise<number> {
    const [result] = await db.select({ count: sql<number>`count(*)` }).from(hymns);
    return Number(result.count);
  }
}

export const storage = new DatabaseStorage();
