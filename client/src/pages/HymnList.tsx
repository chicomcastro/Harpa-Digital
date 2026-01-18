import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Navigation } from "@/components/Navigation";
import { SearchInput } from "@/components/SearchInput";
import { HymnCard } from "@/components/HymnCard";
import { useHymns } from "@/hooks/use-hymns";
import { Loader2, ArrowLeft, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function HymnList() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialQuery = searchParams.get("q") || "";

  const [search, setSearch] = useState(initialQuery);
  const [debouncedSearch, setDebouncedSearch] = useState(initialQuery);
  const [page, setPage] = useState(1);
  const LIMIT = 50;

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset to page 1 on search change
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading, isError } = useHymns({ 
    search: debouncedSearch,
    page,
    limit: LIMIT,
    sort: "number"
  });

  const totalPages = data ? Math.ceil(data.total / LIMIT) : 1;

  useEffect(() => {
    document.title = "Lista de Hinos - Harpa Cristã";
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Hinário</h1>
            <p className="text-muted-foreground mt-1">
              {data ? `${data.total} hinos encontrados` : "Carregando hinos..."}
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
        ) : data?.items.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-lg text-muted-foreground">Nenhum hino encontrado para "{debouncedSearch}"</p>
            <button 
              onClick={() => setSearch("")}
              className="mt-4 text-primary hover:underline font-medium"
            >
              Limpar busca
            </button>
          </div>
        ) : (
          <>
            <motion.div 
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {data?.items.map((hymn, idx) => (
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
