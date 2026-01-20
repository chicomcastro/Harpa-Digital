"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Navigation } from "@/components/Navigation";
import { SearchInput } from "@/components/SearchInput";
import { HymnCard } from "@/components/HymnCard";
import { Loader2, ArrowLeft, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import type { Hymn } from "@shared/schema";

interface HymnListResponse {
  items: Hymn[];
  total: number;
}

function HymnListContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams?.get("q") || "";

  const [search, setSearch] = useState(initialQuery);
  const [debouncedSearch, setDebouncedSearch] = useState(initialQuery);
  const [page, setPage] = useState(1);
  const [allHymns, setAllHymns] = useState<Hymn[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const LIMIT = 50;

  // Load static data on mount
  useEffect(() => {
    // Detect basePath from current location (for GitHub Pages)
    // If path starts with /Harpa-Digital, use that as basePath
    const getBasePath = () => {
      if (typeof window === 'undefined') return '';
      const path = window.location.pathname;
      // Check if we're on GitHub Pages (path like /Harpa-Digital/...)
      const parts = path.split('/').filter(Boolean);
      if (parts.length > 0 && parts[0] !== 'hinos' && parts[0] !== 'hino' && parts[0] !== '') {
        return `/${parts[0]}`;
      }
      return '';
    };
    
    const basePath = getBasePath();
    const dataPath = `${basePath}/hymns-data.json`;
    
    fetch(dataPath)
      .then(res => res.json())
      .then((data: HymnListResponse) => {
        setAllHymns(data.items);
        setIsLoading(false);
      })
      .catch(() => {
        setIsError(true);
        setIsLoading(false);
      });
  }, []);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Filter hymns client-side
  const filteredHymns = allHymns.filter(hymn => {
    if (!debouncedSearch) return true;
    
    const searchLower = debouncedSearch.toLowerCase();
    const searchNum = parseInt(debouncedSearch);
    
    return (
      hymn.title.toLowerCase().includes(searchLower) ||
      hymn.number === searchNum ||
      (hymn.chorus && hymn.chorus.toLowerCase().includes(searchLower)) ||
      (hymn.verses && JSON.stringify(hymn.verses).toLowerCase().includes(searchLower))
    );
  });

  // Sort hymns
  const sortedHymns = [...filteredHymns].sort((a, b) => {
    return a.number - b.number;
  });

  // Paginate
  const totalPages = Math.ceil(sortedHymns.length / LIMIT);
  const paginatedHymns = sortedHymns.slice(
    (page - 1) * LIMIT,
    page * LIMIT
  );

  const handleClearSearch = () => {
    setSearch("");
    router.push("/hinos");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Hinário</h1>
            <p className="text-muted-foreground mt-1">
              {!isLoading ? `${sortedHymns.length} hinos encontrados` : "Carregando hinos..."}
            </p>
          </div>
          
          <div className="w-full md:w-80">
            <SearchInput 
              value={search} 
              onChange={setSearch} 
              placeholder="Filtrar hinos..."
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">Buscando louvores...</p>
          </div>
        ) : isError ? (
          <div className="text-center py-20 rounded-2xl bg-destructive/5 border border-destructive/10">
            <p className="text-destructive font-medium">Não foi possível carregar os hinos.</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-background border border-border rounded-lg shadow-sm hover:bg-muted transition-colors"
            >
              Tentar novamente
            </button>
          </div>
        ) : paginatedHymns.length === 0 && debouncedSearch ? (
          <div className="text-center py-20">
            <p className="text-lg text-muted-foreground">Nenhum hino encontrado para "{debouncedSearch}"</p>
            <button 
              onClick={handleClearSearch}
              className="mt-4 text-primary hover:underline font-medium"
            >
              Limpar busca
            </button>
          </div>
        ) : paginatedHymns.length === 0 && !debouncedSearch ? (
          <div className="text-center py-20">
            <p className="text-lg text-muted-foreground">Nenhum hino cadastrado no banco de dados.</p>
          </div>
        ) : (
          <>
            <motion.div 
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {paginatedHymns.map((hymn, idx) => (
                <HymnCard key={hymn.id} hymn={hymn} index={idx % 10} />
              ))}
            </motion.div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-12 flex justify-center items-center gap-4">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2 rounded-lg border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                
                <span className="text-sm font-medium text-muted-foreground">
                  Página <span className="text-foreground">{page}</span> de {totalPages}
                </span>

                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-2 rounded-lg border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function HymnList() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex flex-col">
        <Navigation />
        <div className="container mx-auto px-4 py-8 max-w-5xl">
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">Carregando...</p>
          </div>
        </div>
      </div>
    }>
      <HymnListContent />
    </Suspense>
  );
}

