// Wayback Machine の保存ページを CDX API で一覧にし、取り込みの作業の一覧にする（docs/PLAN.md §2.3、D-048、#94）
import { fetchBytes, fetchText, type FetchOptions } from "./http.ts";

/** Wayback への間隔。CDX と保存ページの取得は、混雑させないように 1 件ずつ間を空ける */
export const WAYBACK_INTERVAL_MS = 3000;

export interface CdxRow {
  timestamp: string;
  original: string;
  mimetype: string;
  /** 本文の要約値。同じなら中身が同じ */
  digest: string;
}

/** CDX の JSON（先頭の行が列名）を行にする */
export function parseCdx(json: unknown): CdxRow[] {
  if (!Array.isArray(json) || json.length === 0) return [];
  const [head, ...rows] = json as string[][];
  const at = (name: string) => head!.indexOf(name);
  const [t, o, m, d] = [at("timestamp"), at("original"), at("mimetype"), at("digest")];
  if (t < 0 || o < 0) throw new Error("CDX の列に timestamp と original がない");
  return rows.map((r) => ({ timestamp: r[t]!, original: r[o]!, mimetype: m >= 0 ? r[m]! : "", digest: d >= 0 ? r[d]! : "" }));
}

/**
 * 同じページの別の書き方（http と https、www の有無、:80、末尾の ? や &）を 1 つにまとめる形。
 * クエリの並びは保つ（サイトによって意味が変わりうるため）
 */
export function normalizeUrl(url: string): string {
  return url
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/^([^/]+):80(?=\/|$)/, "$1")
    .replace(/[?&]+$/, "")
    .replace(/%40/gi, "@");
}

export interface WaybackPage {
  /** normalizeUrl の形 */
  key: string;
  /** いちばん新しい保存の元の URL */
  original: string;
  first: string;
  last: string;
  captures: number;
  /** 中身の違う版ごとの最初の保存（古い順）。同じページでも、時期によって載っている内容が変わるもの（その時の新曲の紹介など）がある */
  versions: { timestamp: string; original: string }[];
}

/** 行を同じページごとにまとめる。HTML だけを残す */
export function groupPages(rows: CdxRow[], match?: RegExp): WaybackPage[] {
  const pages = new Map<string, WaybackPage>();
  const seen = new Map<string, Map<string, { timestamp: string; original: string }>>();
  for (const r of rows) {
    if (r.mimetype && !/html/i.test(r.mimetype)) continue;
    const key = normalizeUrl(r.original);
    if (match && !match.test(key)) continue;
    let p = pages.get(key);
    if (!p) {
      p = { key, original: r.original, first: r.timestamp, last: r.timestamp, captures: 1, versions: [] };
      pages.set(key, p);
    } else {
      p.captures++;
      if (r.timestamp < p.first) p.first = r.timestamp;
      if (r.timestamp > p.last) [p.last, p.original] = [r.timestamp, r.original];
    }
    const digests = (seen.get(key) ?? new Map<string, { timestamp: string; original: string }>());
    seen.set(key, digests);
    const v = digests.get(r.digest);
    if (!v || r.timestamp < v.timestamp) digests.set(r.digest, { timestamp: r.timestamp, original: r.original });
  }
  for (const [key, digests] of seen) pages.get(key)!.versions = [...digests.values()].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  return [...pages.values()].sort((a, b) => a.key.localeCompare(b.key));
}

/** 保存ページの URL。`raw` は Wayback の枠を付けない元の本文（id_） */
export function snapshotUrl(timestamp: string, original: string, raw = false): string {
  return `https://web.archive.org/web/${timestamp}${raw ? "id_" : ""}/${original}`;
}

/** CDX で前方一致の保存を取る（HTML で状態 200 だけ）。`prefix` は「tsunku.net/」のような形 */
export async function cdxList(prefix: string, options: FetchOptions = {}): Promise<CdxRow[]> {
  // 画像などを除いて応答を小さくする（全件だと混雑時に 504 になる）
  const q = new URLSearchParams({ url: `${prefix}*`, output: "json", fl: "timestamp,original,mimetype,digest" });
  q.append("filter", "statuscode:200");
  q.append("filter", "mimetype:text/html");
  const text = await fetchText(`https://web.archive.org/cdx/search/cdx?${q}`, { minIntervalMs: WAYBACK_INTERVAL_MS, ...options });
  return parseCdx(text.trim() ? JSON.parse(text) : []);
}

/**
 * HTML の文字コードを判定して文字列にする。meta の charset を優先し、なければ UTF-8 として読めるかで決め、
 * だめなら Shift_JIS とみなす（2000 年代の日本のサイトに多い）
 */
export function decodeHtml(bytes: Uint8Array): string {
  const head = new TextDecoder("latin1").decode(bytes.subarray(0, 4096));
  const meta = /charset\s*=\s*["']?([\w-]+)/i.exec(head)?.[1]?.toLowerCase();
  const label = meta === "x-sjis" || meta === "sjis" || meta === "windows-31j" ? "shift_jis" : meta;
  if (label) {
    try {
      return new TextDecoder(label).decode(bytes);
    } catch {
      // 知らない名前なら下の判定に任せる
    }
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("shift_jis").decode(bytes);
  }
}

/** 保存ページの元の本文を取る。本文は非公開領域のキャッシュに置かれる（http.ts） */
export async function fetchSnapshot(capture: { timestamp: string; original: string }, options: FetchOptions = {}): Promise<string> {
  return fetchBytes(snapshotUrl(capture.timestamp, capture.original, true), { minIntervalMs: WAYBACK_INTERVAL_MS, ...options }, decodeHtml);
}

/** 表示用の日付（YYYY-MM-DD） */
export function tsDate(ts: string): string {
  return `${ts.slice(0, 4)}-${ts.slice(4, 6)}-${ts.slice(6, 8)}`;
}

/**
 * 一覧を Markdown にする（docs/universe/wayback/ に置く生成物）。
 * 処理済みは、出典（data/sources）の url か wayback がそのページを指しているもの
 */
export function renderWaybackList(name: string, prefix: string, match: string | undefined, pages: WaybackPage[], used: Map<string, string[]>, accessed: string): string {
  const done = pages.filter((p) => used.has(p.key)).length;
  let out = `# Wayback の保存ページ: ${name}

\`pnpm aya-import wayback-list\` で作る生成物なので、手で直さない（PLAN §2.3、D-048）。

- 対象: \`${prefix}\` の保存${match ? `のうち、\`${match}\` に当たるもの` : ""}（HTML、状態 200）
- 同じページの書き方の違い（http と https、www、:80）はまとめた。保存の日付はいちばん古いものと新しいもの
- 処理済み: 出典（\`data/sources\`）の url か wayback がそのページを指している
- 取得日: ${accessed}
- 件数: ${pages.length}（処理済み ${done}）

| ページ | 最初の保存 | 最後の保存 | 保存の数 | 中身の版 | 出典 |
|---|---|---|---|---|---|
`;
  for (const p of pages) {
    out += `| [${p.key.replace(/\|/g, "\\|")}](${snapshotUrl(p.last, p.original)}) | ${tsDate(p.first)} | ${tsDate(p.last)} | ${p.captures} | ${p.versions.length} | ${(used.get(p.key) ?? []).map((id) => `\`${id}\``).join("、")} |\n`;
  }
  return out;
}

/** 出典の url と wayback から、指しているページ（normalizeUrl の形）を取り出す */
export function sourcePageKeys(url: string | null | undefined, wayback: string | null | undefined): string[] {
  const keys: string[] = [];
  if (url) keys.push(normalizeUrl(url));
  const m = wayback ? /web\.archive\.org\/web\/\d+(?:[a-z]{2}_)?\/(.+)$/.exec(wayback) : null;
  if (m) keys.push(normalizeUrl(m[1]!));
  return [...new Set(keys)];
}
