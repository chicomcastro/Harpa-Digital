import { storage } from "@/lib/storage";

export async function generateStaticParams() {
  try {
    // Get all hymn numbers for static generation
    const numbers = await storage.getAllHymnNumbers();
    
    return numbers.map((number) => ({
      number: number.toString(),
    }));
  } catch (error) {
    console.error("Error generating static params:", error);
    // Return empty array if database is not available during build
    // This allows the build to complete even if DB is not accessible
    return [];
  }
}

