import { z } from "zod";
import { hymns } from "./schema";

export const errorSchemas = {
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  hymns: {
    list: {
      method: "GET" as const,
      path: "/api/hymns",
      input: z.object({
        search: z.string().optional(),
        sort: z.enum(["number", "title"]).optional().default("number"),
        page: z.coerce.number().optional().default(1),
        limit: z.coerce.number().optional().default(20),
      }),
      responses: {
        200: z.object({
          items: z.array(z.custom<typeof hymns.$inferSelect>()),
          total: z.number(),
        }),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/hymns/:number",
      responses: {
        200: z.custom<typeof hymns.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type HymnListQuery = z.infer<typeof api.hymns.list.input>;
