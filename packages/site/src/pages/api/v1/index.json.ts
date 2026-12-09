// 機械向けの入口（#174。D-081）。種類ごとの JSON と、実体ごとの JSON・Markdown の URL の形
import type { APIRoute } from "astro";
import { apiIndex } from "../../../lib/machine.ts";

export const GET: APIRoute = () => new Response(JSON.stringify(apiIndex(), null, 1), { headers: { "Content-Type": "application/json; charset=utf-8" } });
