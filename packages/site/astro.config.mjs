// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { existsSync } from "node:fs";

const groups = [
  ["人物", "people"], ["グループ", "groups"], ["組織", "organizations"],
  ["作品", "release-groups"], ["盤", "releases"], ["音源", "recordings"], ["楽曲", "works"],
  ["ツアー", "tours"], ["公演", "performances"], ["会場", "venues"],
  ["制作物", "productions"], ["出演", "appearances"], ["出版物", "publications"], ["掲載", "features"],
  ["受賞", "awards"], ["マイルストーン", "milestones"], ["発言", "quotes"], ["文化的影響", "cultural-references"],
  ["ニュース", "news"], ["出典", "sources"],
];

export default defineConfig({
  // 公開前は tailnet 内のプレビューだけ（docs/PLAN.md §9.2）
  site: process.env.AYA_SITE_URL ?? "http://localhost",
  base: process.env.AYA_BASE_PATH ?? "/",
  outDir: process.env.AYA_OUT_DIR ?? "./dist",
  integrations: [
    starlight({
      title: "松浦亜弥 非公式情報アーカイブ",
      description: "松浦亜弥に関する情報を出典付きで記録する、ファンによる非公式のアーカイブ",
      defaultLocale: "root",
      locales: { root: { label: "日本語", lang: "ja" } },
      components: { Footer: "./src/components/Footer.astro" },
      customCss: ["./src/styles/custom.css"],
      // 名前順の隣の項目への「前へ」「次へ」は意味がないので出さない（#83）
      pagination: false,
      sidebar: [
        { label: "このサイトについて", link: "/about/" },
        { label: "年表", link: "/timeline/" },
        { label: "ディスコグラフィ", link: "/discography/" },
        { label: "網羅率", link: "/coverage/" },
        // 種類の一覧ページへのリンクだけを置く（D-050）。scripts/gen-pages.ts が作った種類だけ
        ...groups
          .filter(([, dir]) => existsSync(new URL(`./src/content/docs/${dir}/index.md`, import.meta.url)))
          .map(([label, dir]) => ({ label, link: `/${dir}/` })),
      ],
    }),
  ],
});
