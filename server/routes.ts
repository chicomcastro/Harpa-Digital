import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import fs from "fs/promises";
import path from "path";
import { InsertHymn } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // --- API Routes ---

  app.get(api.hymns.list.path, async (req, res) => {
    try {
      const input = api.hymns.list.input.parse(req.query);
      const result = await storage.getHymns(input);
      res.json(result);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid query parameters" });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.get(api.hymns.get.path, async (req, res) => {
    const number = Number(req.params.number);
    if (isNaN(number)) {
      return res.status(400).json({ message: "Invalid hymn number" });
    }
    const hymn = await storage.getHymnByNumber(number);
    if (!hymn) {
      return res.status(404).json({ message: "Hymn not found" });
    }
    res.json(hymn);
  });

  // --- Seeding Logic ---
  // We'll run this asynchronously when the server starts
  (async () => {
    try {
      const count = await storage.countHymns();
      if (count > 0) {
        console.log("Database already seeded with hymns.");
        return;
      }

      console.log("Seeding database with hymns...");
      const jsonPath = path.resolve(process.cwd(), "attached_assets/harpa_crista_640_hinos_1768759389717.json");
      const fileContent = await fs.readFile(jsonPath, "utf-8");
      const jsonData = JSON.parse(fileContent);

      const hymnsToInsert: InsertHymn[] = [];

      for (const [key, value] of Object.entries(jsonData)) {
        // Skip metadata keys if any (like "-1" which seems to be metadata in the snippet)
        const hymnNumber = Number(key);
        if (hymnNumber <= 0) continue;

        const hymnData = value as any;
        
        // Parse title "1 - Chuvas de Graça" -> "Chuvas de Graça"
        // Sometimes the format might vary, so we just try to strip the number prefix
        let title = hymnData.hino;
        const dashIndex = title.indexOf("-");
        if (dashIndex !== -1) {
          title = title.substring(dashIndex + 1).trim();
        }

        hymnsToInsert.push({
          number: hymnNumber,
          title: title,
          chorus: hymnData.coro || null,
          verses: hymnData.verses || {},
        });
      }

      // Batch insert in chunks to avoid query size limits
      const chunkSize = 100;
      for (let i = 0; i < hymnsToInsert.length; i += chunkSize) {
        const chunk = hymnsToInsert.slice(i, i + chunkSize);
        await storage.seedHymns(chunk);
      }
      
      console.log(`Successfully seeded ${hymnsToInsert.length} hymns.`);
    } catch (err) {
      console.error("Error seeding database:", err);
    }
  })();

  return httpServer;
}
