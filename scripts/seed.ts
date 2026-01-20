import { storage } from "@/lib/storage";
import { InsertHymn } from "@shared/schema";
import fs from "fs";
import path from "path";

async function seedDatabase() {
  try {
    console.log("🌱 Iniciando seeding do banco de dados...");

    // Verificar se já existem hinos
    const count = await storage.countHymns();
    if (count > 0) {
      console.log(`✅ Banco já possui ${count} hinos. Pulando seeding.`);
      return;
    }

    // Ler arquivo JSON (tentar múltiplos caminhos)
    const possiblePaths = [
      path.resolve(process.cwd(), "data", "harpa_crista_640_hinos.json"),
      path.resolve(process.cwd(), "harpa_crista_640_hinos.json"),
    ];
    
    let jsonPath: string | null = null;
    for (const possiblePath of possiblePaths) {
      if (fs.existsSync(possiblePath)) {
        jsonPath = possiblePath;
        console.log(`✅ Arquivo encontrado em: ${jsonPath}`);
        break;
      }
    }
    
    if (!jsonPath) {
      throw new Error(`Arquivo não encontrado. Procurado em: ${possiblePaths.join(", ")}`);
    }

    const fileContent = fs.readFileSync(jsonPath, "utf-8");
    const jsonData = JSON.parse(fileContent);

    const hymnsToInsert: InsertHymn[] = [];

    for (const [key, value] of Object.entries(jsonData)) {
      // Pular metadados (chave "-1")
      const hymnNumber = Number(key);
      if (hymnNumber <= 0 || isNaN(hymnNumber)) continue;

      const hymnData = value as any;
      
      // Parse title "1 - Chuvas de Graça" -> "Chuvas de Graça"
      let title = hymnData.hino || "";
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

    // Ordenar por número
    hymnsToInsert.sort((a, b) => a.number - b.number);

    console.log(`📝 Processando ${hymnsToInsert.length} hinos...`);

    // Batch insert em chunks de 100
    const chunkSize = 100;
    for (let i = 0; i < hymnsToInsert.length; i += chunkSize) {
      const chunk = hymnsToInsert.slice(i, i + chunkSize);
      await storage.seedHymns(chunk);
      console.log(`✅ Inseridos ${Math.min(i + chunkSize, hymnsToInsert.length)}/${hymnsToInsert.length} hinos...`);
    }
    
    const finalCount = await storage.countHymns();
    console.log(`🎉 Seeding concluído! ${finalCount} hinos inseridos no banco de dados.`);
  } catch (err) {
    console.error("❌ Erro durante o seeding:", err);
    process.exit(1);
  }
}

seedDatabase();

