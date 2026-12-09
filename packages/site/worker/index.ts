// 公開サイトの Worker（#174。D-079、D-081）。静的アセットにないときだけ動く（wrangler.jsonc の assets）。
// 実体ごとの JSON と Markdown（/api/v1/works/addicted.json、.md）を、静的な種類ごとの JSON から 1 件を取り出して返す。
// 静的なファイルを実体の数だけ増やさないため（Workers の無料枠は静的ファイル 20,000 個まで）
interface Env {
  ASSETS: { fetch(req: Request | string): Promise<Response> };
}

const ENTITY = /^\/api\/v1\/([a-z-]+)\/([^/]+)\.(json|md)$/;
const CC0 = "https://creativecommons.org/publicdomain/zero/1.0/";

function headers(type: string, canonical?: string): Headers {
  const h = new Headers({
    "Content-Type": `${type}; charset=utf-8`,
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "public, max-age=3600",
  });
  const links = [`<${CC0}>; rel="license"`];
  if (canonical) links.push(`<${canonical}>; rel="canonical"`);
  h.set("Link", links.join(", "));
  return h;
}

const notFound = (message: string) =>
  new Response(JSON.stringify({ error: "not_found", message }), { status: 404, headers: headers("application/json") });

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const m = ENTITY.exec(url.pathname);
    if (!m || (req.method !== "GET" && req.method !== "HEAD")) return env.ASSETS.fetch(req);
    const [, dir, slug, ext] = m as unknown as [string, string, string, "json" | "md"];
    const id = `${dir}/${decodeURIComponent(slug)}`;
    if (ext === "json") {
      const res = await env.ASSETS.fetch(new URL(`/api/v1/${dir}/index.json`, url).href);
      if (!res.ok) return notFound(`種類 ${dir} はない`);
      const index = (await res.json()) as { items: { id: string; url: string }[] };
      const item = index.items.find((x) => x.id === id);
      if (!item) return notFound(`${id} はない`);
      return new Response(JSON.stringify(item, null, 1), { headers: headers("application/json", item.url) });
    }
    const res = await env.ASSETS.fetch(new URL(`/api/v1/${dir}/markdown.json`, url).href);
    if (!res.ok) return notFound(`種類 ${dir} はない`);
    const md = ((await res.json()) as Record<string, string>)[id];
    if (!md) return notFound(`${id} はない`);
    const canonical = /^url: (.+)$/m.exec(md)?.[1];
    return new Response(md, { headers: headers("text/markdown", canonical) });
  },
};
