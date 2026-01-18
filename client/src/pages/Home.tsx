import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Navigation } from "@/components/Navigation";
import { SearchInput } from "@/components/SearchInput";
import { motion } from "framer-motion";
import { ArrowRight, Music, BookOpen, Heart } from "lucide-react";

export default function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const [_, setLocation] = useLocation();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchTerm.trim();
    if (query) {
      const num = parseInt(query);
      if (!isNaN(num) && num > 0 && num <= 640) {
        setLocation(`/hino/${num}`);
      } else {
        setLocation(`/hinos?q=${encodeURIComponent(query)}`);
      }
    }
  };

  useEffect(() => {
    document.title = "Harpa Cristã - Hinário Digital";
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <Navigation />

      <main className="flex-1 container mx-auto px-4 flex flex-col items-center justify-center -mt-16">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center w-full max-w-2xl"
        >
          <div className="mb-6 inline-flex items-center justify-center p-3 bg-primary/5 rounded-full ring-1 ring-primary/20">
            <Music className="w-8 h-8 text-primary" />
          </div>
          
          <h1 className="text-4xl md:text-6xl font-display font-bold text-foreground mb-4 tracking-tight">
            Harpa Cristã
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-lg mx-auto leading-relaxed">
            Hinário oficial das Assembleias de Deus no Brasil.
            Louve a Deus com os hinos que marcaram gerações.
          </p>

          <form onSubmit={handleSearch} className="w-full max-w-lg mx-auto mb-12">
            <SearchInput 
              value={searchTerm} 
              onChange={setSearchTerm} 
              placeholder="Buscar por número, título ou letra..."
              className="shadow-xl shadow-primary/5"
              autoFocus
            />
            <div className="mt-4 flex gap-3 justify-center">
              <button 
                type="submit"
                className="inline-flex items-center px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
              >
                Buscar Hino
              </button>
              <button 
                type="button"
                onClick={() => setLocation('/hinos')}
                className="inline-flex items-center px-6 py-2.5 rounded-lg bg-secondary text-secondary-foreground font-medium text-sm hover:bg-secondary/80 transition-colors"
              >
                Ver Todos
                <ArrowRight className="ml-2 w-4 h-4" />
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left max-w-3xl mx-auto">
            {[
              { icon: BookOpen, title: "640 Hinos", desc: "Acervo completo e original" },
              { icon: Music, title: "Louvor", desc: "Adoração em espírito e verdade" },
              { icon: Heart, title: "Devocional", desc: "Inspiração para seu dia a dia" }
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + (i * 0.1) }}
                className="p-4 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/20 transition-colors"
              >
                <item.icon className="w-5 h-5 text-primary mb-2" />
                <h3 className="font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </main>
      
      <footer className="py-6 text-center text-sm text-muted-foreground">
        <p>© 2025 Harpa Cristã Digital. Feito com reverência.</p>
      </footer>
    </div>
  );
}
