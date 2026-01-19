import { storage } from "@/lib/storage";
import fs from "fs";
import path from "path";

async function generateStaticData() {
  try {
    console.log("📦 Gerando dados estáticos...");

    // Buscar todos os hinos
    const allHymns = await storage.getHymns({
      page: 1,
      limit: 10000, // Buscar todos
      sort: "number",
    });

    // Criar diretório public se não existir
    const publicDir = path.resolve(process.cwd(), "public");
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }

    // Salvar todos os hinos em um arquivo JSON (será copiado para out/ durante build)
    const dataPath = path.join(publicDir, "hymns-data.json");
    fs.writeFileSync(
      dataPath,
      JSON.stringify(allHymns, null, 2),
      "utf-8"
    );

    console.log(`✅ Dados estáticos gerados: ${allHymns.items.length} hinos`);
    console.log(`📄 Arquivo salvo em: ${dataPath}`);
  } catch (err) {
    console.error("❌ Erro ao gerar dados estáticos:", err);
    process.exit(1);
  }
}

generateStaticData();

