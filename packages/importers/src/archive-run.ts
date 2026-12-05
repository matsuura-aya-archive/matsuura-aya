// archive-sources の実行（取得と書き込み）。判断の部分は archive.ts
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { extensionFor, hasPrivateCopy, nearAccessed, planArchive, setField, snapshotTimestamp, type ArchiveSource } from "./archive.ts";
import { PRIVATE_ROOT, userAgent } from "./http.ts";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function readSources(root: string): ArchiveSource[] {
  const dir = join(root, "data", "sources");
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md") && f !== "README.md")
    .map((f) => {
      const text = readFileSync(join(dir, f), "utf8");
      const fm = (parse(text.split(/^---\s*$/m)[1] ?? "") ?? {}) as Record<string, unknown>;
      return {
        id: String(fm.id),
        file: join(dir, f),
        url: typeof fm.url === "string" ? fm.url : null,
        wayback: typeof fm.wayback === "string" ? fm.wayback : null,
        private_copy: fm.private_copy === true,
        accessed: fm.accessed ? String(fm.accessed) : null,
      };
    });
}

/** Wayback の取得。503（混雑・制限）は間隔を延ばしてやり直す */
async function wbFetch(url: string, init: RequestInit = {}): Promise<Response | null> {
  for (let i = 0; i < 4; i++) {
    try {
      const res = await fetch(url, { ...init, headers: { "User-Agent": userAgent() }, redirect: "follow", signal: AbortSignal.timeout(120_000) });
      if (res.status !== 503 && res.status !== 429) return res;
    } catch {
      // 接続の失敗もやり直す
    }
    await sleep(15_000 * (i + 1));
  }
  return null;
}

async function findOrSaveSnapshot(s: ArchiveSource): Promise<{ url: string | null; how: string }> {
  const ts = (s.accessed ?? "").replaceAll("-", "");
  const avail = await wbFetch(`https://archive.org/wayback/available?url=${encodeURIComponent(s.url!)}${ts ? `&timestamp=${ts}` : ""}`);
  if (avail?.ok) {
    const closest = ((await avail.json()) as { archived_snapshots?: { closest?: { available?: boolean; url?: string; timestamp?: string } } }).archived_snapshots?.closest;
    if (closest?.available && closest.url && closest.timestamp && nearAccessed(closest.timestamp, s.accessed)) {
      return { url: closest.url.replace(/^http:/, "https:"), how: "existing" };
    }
  }
  const saved = await wbFetch(`https://web.archive.org/save/${s.url}`);
  if (saved && saved.ok && snapshotTimestamp(saved.url)) return { url: saved.url.replace(/^http:/, "https:"), how: "saved" };
  return { url: null, how: saved ? `save-failed:${saved.status}` : "save-failed:unreachable" };
}

export async function archiveSources(root: string, limit: number, write: boolean, today: string): Promise<number> {
  if (!existsSync(join(PRIVATE_ROOT, "sources"))) {
    console.error(`非公開領域がない: ${PRIVATE_ROOT}/sources`);
    return 1;
  }
  const sources = readSources(root);
  const plan = planArchive(sources, (id) => hasPrivateCopy(PRIVATE_ROOT, id));
  const log = join(PRIVATE_ROOT, "queue", "archive-log.jsonl");
  mkdirSync(join(PRIVATE_ROOT, "queue"), { recursive: true });
  const record = (entry: Record<string, unknown>) => appendFileSync(log, `${JSON.stringify({ date: today, ...entry })}\n`);
  const summary = { waiting_copy: plan.copy.length, waiting_wayback: plan.wayback.length, copied: 0, wayback_found: 0, wayback_saved: 0, failed: 0, changed_files: [] as string[] };
  const touch = (s: ArchiveSource, key: "wayback" | "private_copy", value: string) => {
    if (!write) return;
    const text = readFileSync(s.file, "utf8");
    const next = setField(text, key, value);
    if (next !== text) {
      writeFileSync(s.file, next);
      if (!summary.changed_files.includes(s.file)) summary.changed_files.push(s.file);
    }
  };

  // 非公開の写し（上書きしない）
  for (const s of plan.copy.slice(0, limit)) {
    // 当時の保存がある出典は、今の URL（転送先が別のページのことがある）ではなく保存から写す
    let res: Response | null = null;
    if (s.wayback) res = await wbFetch(s.wayback.replace(/\/web\/(\d{14})\//, "/web/$1id_/"));
    else {
      try {
        res = await fetch(s.url!, { headers: { "User-Agent": userAgent() }, redirect: "follow", signal: AbortSignal.timeout(60_000) });
      } catch {
        res = null;
      }
    }
    if (!res || !res.ok) {
      summary.failed++;
      record({ id: s.id, step: "copy", result: `failed:${res?.status ?? "unreachable"}` });
      continue;
    }
    const dir = join(PRIVATE_ROOT, "sources", s.id.replace(/^sources\//, ""));
    mkdirSync(dir, { recursive: true });
    const file = join(dir, `${today}.${extensionFor(res.headers.get("content-type"))}`);
    if (!existsSync(file)) writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    summary.copied++;
    record({ id: s.id, step: "copy", result: "ok" });
    if (!s.private_copy) touch(s, "private_copy", "true");
    await sleep(1_000);
  }

  // Wayback（取得日の前後の保存があれば使い、なければ保存を頼む）
  for (const s of plan.wayback.slice(0, limit)) {
    const { url, how } = await findOrSaveSnapshot(s);
    record({ id: s.id, step: "wayback", result: how, snapshot: url });
    if (url) {
      if (how === "existing") summary.wayback_found++;
      else summary.wayback_saved++;
      touch(s, "wayback", url);
    } else summary.failed++;
    await sleep(10_000);
  }
  summary.changed_files = summary.changed_files.map((f) => f.slice(root.length + 1));
  console.log(JSON.stringify(summary));
  return 0;
}
