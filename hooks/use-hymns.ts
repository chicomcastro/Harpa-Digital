import { useQuery } from "@tanstack/react-query";
import { api, buildUrl, type HymnListQuery } from "@shared/routes";

// GET /api/hymns
export function useHymns(params?: HymnListQuery) {
  return useQuery({
    queryKey: [api.hymns.list.path, params],
    queryFn: async () => {
      // Filter out undefined/null/empty params
      const cleanParams = Object.fromEntries(
        Object.entries(params || {}).filter(([_, v]) => v != null && v !== '')
      );
      
      const url = buildUrl(api.hymns.list.path);
      const queryString = new URLSearchParams(cleanParams as Record<string, string>).toString();
      const finalUrl = queryString ? `${url}?${queryString}` : url;

      const res = await fetch(finalUrl, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch hymns");
      return api.hymns.list.responses[200].parse(await res.json());
    },
    // Keep data fresh for a while since hymn content is static
    staleTime: 1000 * 60 * 5, 
  });
}

// GET /api/hymns/:number
export function useHymn(number: number) {
  return useQuery({
    queryKey: [api.hymns.get.path, number],
    queryFn: async () => {
      const url = buildUrl(api.hymns.get.path, { number });
      const res = await fetch(url, { credentials: "include" });
      
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch hymn");
      
      return api.hymns.get.responses[200].parse(await res.json());
    },
    enabled: !!number && !isNaN(number),
  });
}
