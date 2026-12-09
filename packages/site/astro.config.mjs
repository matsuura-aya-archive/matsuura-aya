// @ts-check
// サイトは Astro 単体（ADR 0007）。部品とデザインは src/ に自前で持つ
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

/** ビルドの後に Pagefind の索引を作る（#172。src/lib/search-index.ts） */
const searchIndex = () => ({
  name: "aya-search-index",
  hooks: {
    "astro:build:done": async ({ dir, logger }) => {
      const { buildSearchIndex } = await import("./src/lib/search-index.ts");
      await buildSearchIndex(fileURLToPath(dir), (s) => logger.info(s));
    },
  },
});

export default defineConfig({
  // 公開前は tailnet 内のプレビューだけ（docs/PLAN.md §9.2）
  site: process.env.AYA_SITE_URL ?? "http://localhost",
  base: process.env.AYA_BASE_PATH ?? "/",
  outDir: process.env.AYA_OUT_DIR ?? "./dist",
  trailingSlash: "always",
  integrations: [sitemap(), searchIndex()],
});
