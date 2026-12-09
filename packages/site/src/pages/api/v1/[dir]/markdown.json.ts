// 種類ごとの Markdown（#174）。ID → Markdown の表。実体ごとの .md は Worker がここから取り出して返す
import type { APIRoute } from "astro";
import { apiTypes, markdownIndex } from "../../../../lib/machine.ts";

export function getStaticPaths() {
  return apiTypes().map(([type, dir]) => ({ params: { dir }, props: { type } }));
}

export const GET: APIRoute = ({ props }) =>
  new Response(JSON.stringify(markdownIndex(String(props.type))), { headers: { "Content-Type": "application/json; charset=utf-8" } });
