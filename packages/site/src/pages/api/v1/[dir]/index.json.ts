// 種類ごとの JSON（#174。D-081）。全件の記録（データ、確認状態、URL）。実体ごとの JSON は Worker がここから取り出す
import type { APIRoute } from "astro";
import { apiTypes, typeIndex } from "../../../../lib/machine.ts";

export function getStaticPaths() {
  return apiTypes().map(([type, dir]) => ({ params: { dir }, props: { type } }));
}

export const GET: APIRoute = ({ props }) =>
  new Response(JSON.stringify(typeIndex(String(props.type))), { headers: { "Content-Type": "application/json; charset=utf-8" } });
