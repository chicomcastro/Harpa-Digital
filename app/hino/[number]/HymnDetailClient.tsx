"use client";

import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { ArrowLeft, ArrowRight, Copy, Check, Type, Play, Pause, Volume2, ChevronDown, Heart, Share2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx } from "clsx";
import * as Popover from "@radix-ui/react-popover";
import type { Hymn } from "@shared/schema";

import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

interface HymnDetailClientProps {
  hymn: Hymn;
  prevHymn?: Hymn;
  nextHymn?: Hymn;
}

export function HymnDetailClient({ hymn, prevHymn, nextHymn }: HymnDetailClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [audioSource, setAudioSource] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [availableSources, setAvailableSources] = useState<number[]>([]);
  const [isCheckingSources, setIsCheckingSources] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);

  const formattedNumber = hymn.number.toString().padStart(3, '0');

  // Favorites logic
  useEffect(() => {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    setIsFavorite(favorites.includes(hymn.number));
  }, [hymn.number]);

  const toggleFavorite = async () => {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    let newFavorites;
    const action = isFavorite ? 'remove' : 'add';
    
    if (isFavorite) {
      newFavorites = favorites.filter((n: number) => n !== hymn.number);
    } else {
      newFavorites = [...favorites, hymn.number];
    }
    
    localStorage.setItem('favorites', JSON.stringify(newFavorites));
    setIsFavorite(!isFavorite);

    if (!isFavorite) {
      toast({
        title: "Favoritado com sucesso!",
        description: "Este hino foi adicionado aos seus favoritos.",
        action: (
          <button 
            onClick={() => router.push('/')}
            className="inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-xs font-medium ring-offset-background transition-colors hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
          >
            Abrir Favoritos
          </button>
        ),
      });
    }

    // Dual write to DB (best effort)
    try {
      let deviceId = localStorage.getItem('deviceId');
      if (!deviceId) {
        deviceId = Math.random().toString(36).substring(2, 15);
        localStorage.setItem('deviceId', deviceId);
      }
      
      await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hymnNumber: hymn.number, deviceId, action })
      });
    } catch (e) {
      console.warn("Failed to sync favorite with server", e);
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: `${hymn.number}. ${hymn.title} - Harpa Cristã`,
      text: `Confira o hino ${hymn.number} - ${hymn.title} na Harpa Cristã Digital`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (e) {
      if (e instanceof Error && e.name !== 'AbortError') {
        console.error("Error sharing", e);
      }
    }
  };

  const audioSources = [
    { 
      name: "Harpa Online", 
      url: `https://aharpacristaonline.com.br/audio/${formattedNumber}-${hymn?.title?.toLowerCase()?.normalize("NFD")?.replace(/[\u0300-\u036f]/g, "")?.replace(/\s+/g, '-')}.mp3`,
      reference: "aharpacristaonline.com.br",
      link: "https://aharpacristaonline.com.br/"
    },
    { 
      name: "Harpacrista.org", 
      url: `https://harpa.nyc3.digitaloceanspaces.com/${formattedNumber}.mp3`,
      reference: "harpacrista.org",
      link: "https://harpacrista.org/"
    }
  ];

  // Check audio availability for each source
  useEffect(() => {
    setIsCheckingSources(true);
    const checkSources = async () => {
      const available: number[] = [];
      
      // Use Promise.all to check all sources in parallel for speed
      const results = await Promise.all(audioSources.map(async (source, i) => {
        try {
          const response = await fetch(source.url, { 
            method: 'HEAD',
            mode: 'cors',
            cache: 'no-cache'
          });
          if (response.ok) return i;
        } catch (e) {
          console.warn(`HEAD check failed for ${source.name}:`, e);
          // Known reliable pattern for harpacrista.org, fallback if HEAD fails (likely CORS)
          if (source.reference === "harpacrista.org") return i;
        }
        return null;
      }));

      results.forEach(res => {
        if (res !== null) available.push(res);
      });
      
      setAvailableSources(available);
      if (available.length > 0) {
        // Only reset audioSource if current one is not available
        setAudioSource(prev => {
          if (!available.includes(prev)) {
            return available[0];
          }
          return prev;
        });
      }
      setIsCheckingSources(false);
    };
    checkSources();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hymn.number, formattedNumber]);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
  }, [hymn]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleAudioError = () => {
    setIsPlaying(false);
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCopy = () => {
    // Format lyrics for clipboard
    const verses = hymn.verses as Record<string, string>;
    let text = `${hymn.number}. ${hymn.title}\n\n`;
    
    Object.entries(verses).forEach(([key, verse]) => {
      text += `${verse.replace(/<br\s*\/?>/gi, '\n')}\n\n`;
      if (key === "1" && hymn.chorus) {
        text += `[Coro]\n${hymn.chorus.replace(/<br\s*\/?>/gi, '\n')}\n\n`;
      }
    });

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const textSizeClasses = {
    sm: "text-base",
    md: "text-lg md:text-xl",
    lg: "text-xl md:text-2xl"
  };

  const verses = hymn.verses as Record<string, string>;
  const verseKeys = Object.keys(verses).sort((a, b) => parseInt(a) - parseInt(b));

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />
      
      <main className="flex-1 container mx-auto px-4 py-8 max-w-3xl">
        {/* Header Navigation */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/hinos">
            <button className="flex items-center text-muted-foreground hover:text-foreground transition-colors group">
              <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
              Voltar
            </button>
          </Link>

          <div className="flex items-center gap-2">
            <button 
              onClick={toggleFavorite}
              className={clsx(
                "p-2 rounded-full transition-colors",
                isFavorite ? "text-red-500 bg-red-50 dark:bg-red-950/20" : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
              title={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
            >
              <Heart className={clsx("w-5 h-5", isFavorite && "fill-current")} />
            </button>

            <button 
              onClick={handleShare}
              className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              title="Compartilhar"
            >
              <Share2 className="w-5 h-5" />
            </button>

            <div className="relative group">
              <button 
                onClick={() => setFontSize(s => s === 'sm' ? 'md' : s === 'md' ? 'lg' : 'sm')}
                className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                title="Ajustar tamanho da fonte"
              >
                <Type className="w-5 h-5" />
              </button>
            </div>
            
            <button 
              onClick={handleCopy}
              className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors relative"
              title="Copiar letra"
            >
              <AnimatePresence mode='wait'>
                {copied ? (
                  <motion.div
                    key="check"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                  >
                    <Check className="w-5 h-5 text-green-500" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="copy"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                  >
                    <Copy className="w-5 h-5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Hymn Header */}
        <div className="text-center mb-8 border-b border-border/50 pb-8">
          <span className="inline-block px-3 py-1 bg-primary/10 text-primary font-mono font-bold rounded-lg mb-4">
            Nº {hymn.number}
          </span>
          <h1 className="text-3xl md:text-5xl font-display font-bold text-foreground leading-tight mb-8">
            {hymn.title}
          </h1>

          {/* Audio Player */}
          {isCheckingSources ? (
            <div className="max-w-md mx-auto bg-card border border-border rounded-2xl p-4 shadow-sm flex items-center justify-center py-8">
              <div className="w-5 h-5 text-primary animate-spin mr-2 border-2 border-primary border-t-transparent rounded-full" />
              <span className="text-xs text-muted-foreground font-medium">Buscando versões do hino...</span>
            </div>
          ) : availableSources.length > 0 ? (
            <div className="max-w-md mx-auto bg-card border border-border rounded-2xl p-4 shadow-sm">
              <audio 
                ref={audioRef}
                src={audioSources[audioSource].url}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onError={handleAudioError}
                onEnded={() => setIsPlaying(false)}
              />
              
              <div className="flex items-center gap-4 mb-4">
                <button 
                  onClick={togglePlay}
                  className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:scale-105 transition-transform"
                >
                  {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
                </button>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-muted-foreground">{formatTime(currentTime)}</span>
                    <span className="text-xs font-medium text-muted-foreground">{formatTime(duration)}</span>
                  </div>
                  <div 
                    className="h-1.5 w-full bg-muted rounded-full cursor-pointer relative"
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const percent = (e.clientX - rect.left) / rect.width;
                      if (audioRef.current) {
                        audioRef.current.currentTime = percent * duration;
                      }
                    }}
                  >
                    <div 
                      className="absolute top-0 left-0 h-full bg-primary rounded-full transition-all duration-150"
                      style={{ width: duration > 0 ? `${(currentTime / duration) * 100}%` : '0%' }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border/50">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Volume2 className="w-4 h-4" />
                  <span>Fonte: <strong><a href={audioSources[audioSource].link} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors underline decoration-dotted">{audioSources[audioSource].reference}</a></strong></span>
                </div>
                
                <Popover.Root>
                  <Popover.Trigger asChild>
                    {availableSources.length > 1 ? (
                      <button className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider text-muted-foreground hover:bg-muted transition-colors">
                        Outras Versões <ChevronDown className="w-3 h-3" />
                      </button>
                    ) : <div />}
                  </Popover.Trigger>
                  <Popover.Portal>
                    <Popover.Content 
                      className="z-[1000] w-48 bg-card border border-border p-2 rounded-xl shadow-xl animate-in fade-in zoom-in-95 duration-200"
                      sideOffset={5}
                    >
                      <div className="space-y-1">
                        {availableSources.map((idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              setAudioSource(idx);
                              setIsPlaying(false);
                            }}
                            className={clsx(
                              "w-full text-left px-3 py-2 rounded-lg text-xs transition-colors",
                              audioSource === idx 
                                ? "bg-primary/10 text-primary font-bold" 
                                : "text-muted-foreground hover:bg-muted"
                            )}
                          >
                            <div className="flex flex-col">
                              <span>Versão {idx + 1}</span>
                              <span className="text-[10px] opacity-70 font-normal">{audioSources[idx].name}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </Popover.Content>
                  </Popover.Portal>
                </Popover.Root>
              </div>
            </div>
          ) : (
            <div className="max-w-md mx-auto bg-muted/30 border border-border/50 rounded-2xl p-4 text-center">
              <span className="text-xs text-muted-foreground">Áudio não disponível para este hino</span>
            </div>
          )}
        </div>

        {/* Lyrics Content */}
        <div className={clsx(
          "space-y-10 font-serif leading-loose text-foreground/90 transition-all duration-300",
          textSizeClasses[fontSize]
        )}>
          {verseKeys.map((key, index) => (
            <div key={key}>
              <div className="relative pl-6 md:pl-0">
                <span className="absolute left-0 top-0 text-sm font-sans text-muted-foreground/50 font-bold select-none md:-ml-8 w-6 text-right">
                  {key}
                </span>
                <p dangerouslySetInnerHTML={{ __html: verses[key] }} />
              </div>

              {/* Show Chorus after first verse if it exists */}
              {index === 0 && hymn.chorus && (
                <div className="mt-8 ml-6 md:ml-8 pl-6 border-l-4 border-primary/20 bg-primary/5 py-6 pr-6 rounded-r-xl">
                  <span className="block text-xs font-sans font-bold text-primary mb-2 uppercase tracking-wider">
                    Coro
                  </span>
                  <p className="font-medium italic text-primary/80" dangerouslySetInnerHTML={{ __html: hymn.chorus }} />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer Navigation */}
        <div className="mt-16 pt-8 border-t border-border flex justify-between gap-4">
          {hymn.number > 1 ? (
            <Link href={`/hino/${hymn.number - 1}`} className="flex-1 max-w-[45%]">
              <div className="flex flex-col items-start cursor-pointer group">
                <span className="text-sm text-muted-foreground mb-1 group-hover:text-primary transition-colors flex items-center">
                  <ArrowLeft className="w-3 h-3 mr-1" /> Anterior
                </span>
                <span className="font-display font-medium truncate w-full text-left">
                  {prevHymn ? `${prevHymn.number}. ${prevHymn.title}` : `Hino ${hymn.number - 1}`}
                </span>
              </div>
            </Link>
          ) : <div className="flex-1"></div>}

          {hymn.number < 640 && (
            <Link href={`/hino/${hymn.number + 1}`} className="flex-1 max-w-[45%]">
              <div className="flex flex-col items-end cursor-pointer group">
                <span className="text-sm text-muted-foreground mb-1 group-hover:text-primary transition-colors flex items-center">
                  Próximo <ArrowRight className="w-3 h-3 ml-1" />
                </span>
                <span className="font-display font-medium truncate w-full text-right">
                  {nextHymn ? `${nextHymn.number}. ${nextHymn.title}` : `Hino ${hymn.number + 1}`}
                </span>
              </div>
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}

