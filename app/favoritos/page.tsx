"use client";

import { useState, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { HymnCard } from "@/components/HymnCard";
import { Loader2, Heart, ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Hymn } from "@shared/schema";

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<Hymn[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const favNumbers = JSON.parse(localStorage.getItem('favorites') || '[]');
    if (favNumbers.length > 0) {
      Promise.all(favNumbers.map((num: number) => 
        fetch(`/api/hymns/${num}`).then(res => res.ok ? res.json() : null)
      )).then(results => {
        setFavorites(results.filter(h => h !== null));
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />
      
      <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors mb-4 group">
            <ArrowLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" />
            Voltar para o início
          </Link>
          <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
            <Heart className="w-8 h-8 text-red-500 fill-current" />
            Seus Favoritos
          </h1>
          <p className="text-muted-foreground mt-1">
            {favorites.length} {favorites.length === 1 ? 'hino favoritado' : 'hinos favoritados'}
          </p>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">Carregando seus favoritos...</p>
          </div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-20 bg-muted/30 rounded-2xl border border-dashed border-border">
            <Heart className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-lg text-muted-foreground font-medium">Você ainda não tem hinos favoritos.</p>
            <Link href="/hinos" className="mt-4 inline-block text-primary hover:underline font-medium">
              Explorar o hinário
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map((hymn, idx) => (
              <HymnCard key={hymn.id} hymn={hymn} index={idx} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
