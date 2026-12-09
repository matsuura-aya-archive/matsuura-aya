// 図と地図の部品を、外部の CDN からではなくサイトから配る（#173）。地図は押したときだけ、図は図のあるページを開いたときに読み込む（D-083）
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { APIRoute } from "astro";

const FILES: Record<string, [string, string]> = {
  "maplibre-gl.js": ["maplibre-gl/dist/maplibre-gl.js", "text/javascript"],
  "maplibre-gl.css": ["maplibre-gl/dist/maplibre-gl.css", "text/css"],
  "d3.min.js": ["d3/dist/d3.min.js", "text/javascript"],
  "plot.umd.min.js": ["@observablehq/plot/dist/plot.umd.min.js", "text/javascript"],
};

export function getStaticPaths() {
  return Object.keys(FILES).map((file) => ({ params: { file } }));
}

export const GET: APIRoute = ({ params }) => {
  const [path, type] = FILES[String(params.file)]!;
  return new Response(readFileSync(join(process.cwd(), "node_modules", path)), { headers: { "Content-Type": `${type}; charset=utf-8` } });
};
