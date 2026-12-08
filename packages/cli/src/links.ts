// 外部リンクの死活の検査（docs/PLAN.md §6.4。週次は .github/workflows/linkcheck.yml）
// 対象: Wayback の保存のない出典の URL（切れたら根拠を失う）と、配信のリンク（Apple Music・YouTube）
import type { EntityFile } from "@aya/schema";

export interface LinkTarget {
  url: string;
  /** そのリンクを持つ実体の ID */
  from: string[];
}

export interface LinkResult extends LinkTarget {
  ok: boolean;
  /** 自動の取得を断られた（401・403・429）。切れているかは分からないので、切れたものには数えない */
  blocked: boolean;
  status: number | null;
  error?: string;
}

export function linkTargets(entities: EntityFile[]): LinkTarget[] {
  const map = new Map<string, Set<string>>();
  const add = (url: string, id: string) => {
    if (!/^https?:\/\//.test(url)) return;
    if (!map.has(url)) map.set(url, new Set());
    map.get(url)!.add(id);
  };
  for (const e of entities) {
    const d = e.data;
    const id = String(d.id);
    if (d.type === "source" && typeof d.url === "string" && !d.wayback) add(d.url, id);
    const s = d.streaming as { apple_music?: string | null; youtube?: string | null } | undefined;
    if (s?.apple_music) add(s.apple_music.startsWith("http") ? s.apple_music : `https://music.apple.com/jp/album/${s.apple_music}`, id);
    if (s?.youtube) add(s.youtube.startsWith("http") ? s.youtube : `https://www.youtube.com/watch?v=${s.youtube}`, id);
  }
  return [...map.entries()].map(([url, from]) => ({ url, from: [...from].sort() })).sort((a, b) => a.url.localeCompare(b.url));
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function check(url: string): Promise<{ status: number | null; error?: string }> {
  const headers = { "User-Agent": "matsuura-aya-archive-linkcheck/1.0" };
  try {
    let res = await fetch(url, { method: "HEAD", redirect: "follow", headers, signal: AbortSignal.timeout(20_000) });
    // HEAD を受け付けないサイトがあるので、失敗したら GET で取り直す
    if (res.status >= 400) res = await fetch(url, { method: "GET", redirect: "follow", headers, signal: AbortSignal.timeout(20_000) });
    return { status: res.status };
  } catch (e) {
    return { status: null, error: e instanceof Error ? e.message : String(e) };
  }
}

/** 同じホストには 2 秒あけ、ホストをまたいで 4 本まで並べる */
export async function checkLinks(targets: LinkTarget[], intervalMs = 2000): Promise<LinkResult[]> {
  const byHost = new Map<string, LinkTarget[]>();
  for (const t of targets) {
    const host = new URL(t.url).host;
    if (!byHost.has(host)) byHost.set(host, []);
    byHost.get(host)!.push(t);
  }
  const queues = [...byHost.values()];
  const results: LinkResult[] = [];
  const worker = async () => {
    for (;;) {
      const q = queues.shift();
      if (!q) return;
      for (const t of q) {
        const r = await check(t.url);
        const blocked = r.status === 401 || r.status === 403 || r.status === 429;
        results.push({ ...t, ...r, blocked, ok: blocked || (r.status !== null && r.status < 400) });
        await sleep(intervalMs);
      }
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  return results.sort((a, b) => a.url.localeCompare(b.url));
}

export function renderLinkReport(results: LinkResult[]): string {
  const bad = results.filter((r) => !r.ok);
  const blocked = results.filter((r) => r.blocked).length;
  let out = `外部リンク ${results.length} 件のうち、切れているもの ${bad.length} 件（自動の取得を断られて確かめられないもの ${blocked} 件は除く）。\n`;
  if (bad.length === 0) return out;
  out += "\n| URL | 状態 | 実体 |\n|---|---|---|\n";
  for (const r of bad) out += `| ${r.url} | ${r.status ?? r.error ?? "?"} | ${r.from.map((f) => `\`${f}\``).join("、")} |\n`;
  return out;
}
