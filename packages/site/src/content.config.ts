// scripts/gen-pages.ts が作る Markdown のページ（ADR 0007 のつなぎ）。ID はページのパス（`songs/addicted`、`songs`、`about`）
import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const legacy = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/docs",
    generateId: ({ entry }) => entry.replace(/\.md$/, "").replace(/(^|\/)index$/, ""),
  }),
  schema: z
    .object({
      title: z.string(),
      description: z.string().optional(),
      head: z.array(z.object({ tag: z.string(), attrs: z.record(z.string(), z.any()).optional(), content: z.string().optional() })).optional(),
    })
    .passthrough(),
});

export const collections = { legacy };
