import { notFound } from "next/navigation";
import { storage } from "@/lib/storage";
import { HymnDetailClient } from "./HymnDetailClient";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ number: string }>;
}

export async function generateStaticParams() {
  try {
    // Get all hymn numbers for static generation
    const numbers = await storage.getAllHymnNumbers();
    
    if (numbers.length === 0) {
      console.warn("No hymns found in database, generating default set");
      // Generate params for hinos 1-640 as fallback
      return Array.from({ length: 640 }, (_, i) => ({
        number: (i + 1).toString(),
      }));
    }
    
    return numbers.map((number) => ({
      number: number.toString(),
    }));
  } catch (error) {
    console.error("Error generating static params:", error);
    // Return default set of 640 hinos if database is not available
    // This allows the build to complete even if DB is not accessible
    console.warn("Using fallback: generating params for hinos 1-640");
    return Array.from({ length: 640 }, (_, i) => ({
      number: (i + 1).toString(),
    }));
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const number = parseInt(resolvedParams.number);
  
  if (isNaN(number)) {
    return {
      title: "Hino não encontrado - Harpa Cristã",
    };
  }

  const hymn = await storage.getHymnByNumber(number);
  
  if (!hymn) {
    return {
      title: "Hino não encontrado - Harpa Cristã",
    };
  }

  return {
    title: `${hymn.number}. ${hymn.title} - Harpa Cristã`,
    description: `Hino ${hymn.number} da Harpa Cristã: ${hymn.title}`,
  };
}

export default async function HymnDetailPage({ params }: PageProps) {
  const resolvedParams = await params;
  const number = parseInt(resolvedParams.number);
  
  if (isNaN(number)) {
    notFound();
  }

  const hymn = await storage.getHymnByNumber(number);
  
  if (!hymn) {
    notFound();
  }

  // Fetch neighbor hymns for navigation titles
  const [prevHymn, nextHymn] = await Promise.all([
    hymn.number > 1 ? storage.getHymnByNumber(hymn.number - 1) : null,
    hymn.number < 640 ? storage.getHymnByNumber(hymn.number + 1) : null,
  ]);

  return (
    <HymnDetailClient 
      hymn={hymn} 
      prevHymn={prevHymn || undefined} 
      nextHymn={nextHymn || undefined} 
    />
  );
}
