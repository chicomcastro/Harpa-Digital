"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun, Music } from "lucide-react";
import { useEffect, useState } from "react";
import { clsx } from "clsx";

export function Navigation() {
  const pathname = usePathname();
  const [isDark, setIsDark] = useState(false);

  // Initialize theme from system preference or local storage if we had it
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="p-2 rounded-lg bg-primary/5 text-primary group-hover:bg-primary/10 transition-colors">
            <Music className="w-5 h-5" />
          </div>
          <span className="font-display font-semibold text-lg tracking-tight text-foreground">
            Harpa Cristã
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <Link href="/hinos">
            <span className={clsx(
              "text-sm font-medium transition-colors hover:text-primary cursor-pointer",
              pathname?.startsWith("/hinos") ? "text-primary" : "text-muted-foreground"
            )}>
              Hinário
            </span>
          </Link>
          
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            aria-label="Toggle dark mode"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </nav>
  );
}

