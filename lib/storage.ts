import { getDb } from "./db";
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
  getAllHymnNumbers(): Promise<number[]>;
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
    const db = getDb();
    const offset = (page - 1) * limit;

    let whereClause = undefined;
    if (search) {
      const searchLower = `%${search.toLowerCase()}%`;
      const searchNum = parseInt(search);
      
      whereClause = or(
        like(hymns.title, searchLower),
        !isNaN(searchNum) ? eq(hymns.number, searchNum) : undefined,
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
    const db = getDb();
    const [hymn] = await db
      .select()
      .from(hymns)
      .where(eq(hymns.number, number));
    return hymn;
  }

  async getAllHymnNumbers(): Promise<number[]> {
    const db = getDb();
    const results = await db
      .select({ number: hymns.number })
      .from(hymns)
      .orderBy(asc(hymns.number));
    return results.map(r => r.number);
  }

  async seedHymns(data: InsertHymn[]): Promise<void> {
    if (data.length === 0) return;
    const db = getDb();
    // Batch insert
    await db.insert(hymns).values(data).onConflictDoNothing();
  }

  async countHymns(): Promise<number> {
    const db = getDb();
    const [result] = await db.select({ count: sql<number>`count(*)` }).from(hymns);
    return Number(result.count);
  }
}

export const storage = new DatabaseStorage();

