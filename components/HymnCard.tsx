"use client";

import Link from "next/link";
import { Music, Heart } from "lucide-react";
import type { Hymn } from "@shared/schema";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface HymnCardProps {
  hymn: Hymn;
  index?: number;
}

export function HymnCard({ hymn, index = 0 }: HymnCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    setIsFavorite(favorites.includes(hymn.number));
  }, [hymn.number]);

  return (
    <Link href={`/hino/${hymn.number}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.05 }}
        className="group cursor-pointer bg-card rounded-xl p-4 border border-border/50 shadow-sm hover:shadow-md hover:border-primary/20 transition-all duration-300 h-full flex items-start gap-4 relative overflow-hidden"
      >
        {isFavorite && (
          <div className="absolute top-0 right-0 p-1.5 bg-red-500/10 text-red-500 rounded-bl-xl">
            <Heart className="w-3.5 h-3.5 fill-current" />
          </div>
        )}
        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/5 flex items-center justify-center text-primary font-bold font-mono text-sm group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
          {hymn.number}
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-semibold text-foreground text-lg truncate group-hover:text-primary transition-colors">
            {hymn.title}
          </h3>
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
            {hymn.chorus || (hymn.verses && (hymn.verses as Record<string, string>)["1"]) || "Clique para ver a letra..."}
          </p>
        </div>

        <div className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
          <Music className="w-4 h-4" />
        </div>
      </motion.div>
    </Link>
  );
}

