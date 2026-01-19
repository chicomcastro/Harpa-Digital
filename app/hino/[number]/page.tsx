import { notFound } from "next/navigation";
import { storage } from "@/lib/storage";
import { HymnDetailClient } from "./HymnDetailClient";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ number: string }>;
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

  return <HymnDetailClient hymn={hymn} />;
}
