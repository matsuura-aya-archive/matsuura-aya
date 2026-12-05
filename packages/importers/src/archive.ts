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
