import { pgTable, text, serial, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const hymns = pgTable("hymns", {
  id: serial("id").primaryKey(),
  number: integer("number").notNull().unique(),
  title: text("title").notNull(),
  chorus: text("chorus"),
  verses: jsonb("verses").$type<Record<string, string>>().notNull(), // Storing verses as { "1": "text", ... }
});

export const favorites = pgTable("favorites", {
  id: serial("id").primaryKey(),
  hymnNumber: integer("hymn_number").notNull(),
  deviceId: text("device_id").notNull(), // To allow some level of persistence without full auth
});

export const insertHymnSchema = createInsertSchema(hymns).omit({ id: true });
export const insertFavoriteSchema = createInsertSchema(favorites).omit({ id: true });

export type Hymn = typeof hymns.$inferSelect;
export type InsertHymn = z.infer<typeof insertHymnSchema>;
export type Favorite = typeof favorites.$inferSelect;
export type InsertFavorite = z.infer<typeof insertFavoriteSchema>;

export type HymnResponse = Hymn;
export type HymnListResponse = {
  items: Hymn[];
  total: number;
};
