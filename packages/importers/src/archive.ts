// 出典の保存（docs/PLAN.md §6.2）。LLM を使わない
// - 非公開の写しがない出典は、本文を取り、非公開領域の sources/<出典のスラッグ>/<日付>.<拡張子> に置く（上書きしない）
// - wayback がない出典は、取得日の前後の保存を探し、なければ Wayback Machine に保存を頼む
// 待ちの一覧は別に持たず、data/sources/ の状態から求める
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

export interface ArchiveSource {
  id: string;
  file: string;
  url: string | null;
  wayback: string | null;
  private_copy: boolean;
  accessed: string | null;
}

/** 保存の対象にしない URL（X の投稿は §6.2 の 3 で別に扱う） */
const SKIP_HOSTS = /^(?:x\.com|twitter\.com|mobile\.twitter\.com)$/;

export function archivable(url: string | null): url is string {
  if (!url || !/^https?:\/\//.test(url)) return false;
  try {
    return !SKIP_HOSTS.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

/** 非公開の写しのフォルダにファイルがあるか */
export function hasPrivateCopy(privateRoot: string, id: string): boolean {
  const dir = join(privateRoot, "sources", id.replace(/^sources\//, ""));
  return existsSync(dir) && readdirSync(dir).length > 0;
}

/** 写しが要るもの、Wayback が要るもの */
export function planArchive(sources: ArchiveSource[], hasCopy: (id: string) => boolean): { copy: ArchiveSource[]; wayback: ArchiveSource[] } {
  const targets = sources.filter((s) => archivable(s.url));
  return {
    copy: targets.filter((s) => !hasCopy(s.id)),
    wayback: targets.filter((s) => !s.wayback),
  };
}

/** frontmatter の 1 行の値を書き換える（その行が null・false のときだけ） */
export function setField(text: string, key: "wayback" | "private_copy", value: string): string {
  const empty = key === "wayback" ? "null" : "false";
  const re = new RegExp(`^(${key}:)[ \\t]*(?:${empty})?[ \\t]*$`, "m");
  return re.test(text) ? text.replace(re, `$1 ${value}`) : text;
}

/** 取得日（YYYY-MM-DD）の前後 days 日に入る保存か */
export function nearAccessed(timestamp: string, accessed: string | null, days = 30): boolean {
  if (!accessed) return true;
  const t = Date.UTC(+timestamp.slice(0, 4), +timestamp.slice(4, 6) - 1, +timestamp.slice(6, 8));
  const a = Date.parse(`${accessed}T00:00:00Z`);
  return Math.abs(t - a) <= days * 86400 * 1000;
}

/** Wayback の保存の URL から、時刻（14 桁）を取り出す */
export function snapshotTimestamp(url: string): string | null {
  return /web\.archive\.org\/web\/(\d{14})/.exec(url)?.[1] ?? null;
}

/** 応答の種類から拡張子を決める */
export function extensionFor(contentType: string | null): string {
  const t = (contentType ?? "").toLowerCase();
  if (t.includes("html")) return "html";
  if (t.includes("json")) return "json";
  if (t.includes("pdf")) return "pdf";
  if (t.includes("xml")) return "xml";
  return "txt";
}

/** 1 回の CDX の前方一致で調べる単位（ホストと最初のパスの段）。例: up-front-works.jp/release/ */
export function cdxPrefix(url: string): string {
  const u = new URL(url);
  const first = u.pathname.split("/")[1] ?? "";
  return `${u.host.replace(/^www\./, "")}/${first ? `${first}/` : ""}`;
}

/** 出典をまとめて調べる単位に分ける */
export function groupByCdxPrefix(sources: ArchiveSource[]): Map<string, ArchiveSource[]> {
  const out = new Map<string, ArchiveSource[]>();
  for (const s of sources) {
    if (!s.url) continue;
    const p = cdxPrefix(s.url);
    out.set(p, [...(out.get(p) ?? []), s]);
  }
  return out;
}

/** 取得日の前後 days 日の範囲（CDX の from と to、YYYYMMDD） */
export function cdxWindow(sources: ArchiveSource[], today: string, days = 30): { from: string; to: string } {
  const dates = sources.map((s) => s.accessed ?? today).sort();
  const shift = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86400_000).toISOString().slice(0, 10).replaceAll("-", "");
  return { from: shift(dates[0]!, -days), to: shift(dates.at(-1)!, days) };
}

/**
 * CDX の行（状態 200 の保存）から、出典ごとに取得日にいちばん近い保存を選ぶ。
 * URL は normalize（http と https、www の有無などをまとめる形）で比べる。取得日の前後 days 日に入らないものは使わない
 */
export function pickExisting(
  sources: ArchiveSource[],
  rows: { timestamp: string; original: string }[],
  normalize: (url: string) => string,
  days = 30,
): Map<string, string> {
  const byKey = new Map<string, { timestamp: string; original: string }[]>();
  for (const r of rows) {
    const k = normalize(r.original);
    byKey.set(k, [...(byKey.get(k) ?? []), r]);
  }
  const out = new Map<string, string>();
  for (const s of sources) {
    if (!s.url) continue;
    const near = (byKey.get(normalize(s.url)) ?? []).filter((r) => nearAccessed(r.timestamp, s.accessed, days));
    if (near.length === 0) continue;
    const at = s.accessed ? Date.parse(`${s.accessed}T00:00:00Z`) : Date.now();
    const dist = (ts: string) => Math.abs(Date.UTC(+ts.slice(0, 4), +ts.slice(4, 6) - 1, +ts.slice(6, 8), +ts.slice(8, 10), +ts.slice(10, 12)) - at);
    const best = near.reduce((a, b) => (dist(b.timestamp) < dist(a.timestamp) ? b : a));
    out.set(s.id, `https://web.archive.org/web/${best.timestamp}/${best.original}`);
  }
  return out;
}
