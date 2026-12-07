// archive-sources の実行（取得と書き込み）。判断の部分は archive.ts
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { cdxWindow, extensionFor, groupByCdxPrefix, hasPrivateCopy, pickExisting, planArchive, setField, type ArchiveSource } from "./archive.ts";
import { httpSpn2Client, readSpn2Key, runSaves, type SaveTask } from "./spn2.ts";
import { normalizeUrl, parseCdx, WAYBACK_INTERVAL_MS, type CdxRow } from "./wayback.ts";
import { PRIVATE_ROOT, userAgent } from "./http.ts";

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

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

/**
 * CDX で、取得日の前後の保存（状態 200）を取る。`url` は「up-front-works.jp/release/*」のような前方一致か、1 件の URL。
 * 取れなければ null
 */
async function cdxRows(url: string, window: { from: string; to: string }, timeoutMs: number): Promise<CdxRow[] | null> {
  const q = new URLSearchParams({ url, output: "json", fl: "timestamp,original", from: window.from, to: window.to, limit: String(CDX_LIMIT) });
  q.append("filter", "statuscode:200");
  try {
    const res = await fetch(`https://web.archive.org/cdx/search/cdx?${q}`, { headers: { "User-Agent": userAgent() }, signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) return null;
    const text = await res.text();
    return parseCdx(text.trim() ? JSON.parse(text) : []);
  } catch {
    return null;
  }
}

/**
 * 出典のまとまりの既存の保存を探す。5 件以上なら前方一致で 1 回に調べ、応答がなければ（大きいサイトでは 504 になる）
 * 1 件ずつ調べる。1 件ずつでも 2 回続けて応答がなければ、そのまとまりはあきらめる。`until` を過ぎたら調べない。
 * 調べなかった分は SPN2 の if_not_archived_within に任せる（取得日の前後の保存があれば、保存し直さずに返る）
 */
export async function findExisting(prefix: string, group: ArchiveSource[], today: string, until = Infinity): Promise<{ found: Map<string, string>; queries: number; skipped: number }> {
  const found = new Map<string, string>();
  let queries = 0;
  if (group.length >= 5 && Date.now() < until) {
    queries++;
    const rows = await cdxRows(`${prefix}*`, cdxWindow(group, today), 60_000);
    // 上限まで返ったら一部しか見えていないので、1 件ずつに切り替える
    if (rows && rows.length < CDX_LIMIT) return { found: pickExisting(group, rows, normalizeUrl), queries, skipped: 0 };
    await sleep(WAYBACK_INTERVAL_MS);
  }
  let misses = 0;
  let done = 0;
  for (const s of group) {
    if (misses >= 2 || Date.now() >= until) break;
    queries++;
    const rows = await cdxRows(s.url!, cdxWindow([s], today), 30_000);
    done++;
    if (rows) {
      misses = 0;
      for (const [id, url] of pickExisting([s], rows, normalizeUrl)) found.set(id, url);
    } else misses++;
    await sleep(WAYBACK_INTERVAL_MS);
  }
  return { found, queries, skipped: group.length - done };
}

const CDX_LIMIT = 20_000;

/** 同時に archive-sources を走らせない（同じ出典に二重に頼まない） */
function takeLock(file: string): (() => void) | null {
  try {
    writeFileSync(file, String(process.pid), { flag: "wx" });
  } catch {
    const pid = Number(readFileSync(file, "utf8"));
    let alive = false;
    try {
      process.kill(pid, 0);
      alive = true;
    } catch {
      alive = false;
    }
    if (alive) return null;
    writeFileSync(file, String(process.pid));
  }
  return () => rmSync(file, { force: true });
}

export interface ArchiveOptions {
  limit: number;
  write: boolean;
  today: string;
  /** Wayback への依頼を出す時間の上限（分）。過ぎたら新しい依頼を出さず、待っているものだけを待つ */
  maxMinutes: number;
}

export async function archiveSources(root: string, { limit, write, today, maxMinutes }: ArchiveOptions): Promise<number> {
  if (!existsSync(join(PRIVATE_ROOT, "sources"))) {
    console.error(`非公開領域がない: ${PRIVATE_ROOT}/sources`);
    return 1;
  }
  mkdirSync(join(PRIVATE_ROOT, "queue"), { recursive: true });
  const unlock = takeLock(join(PRIVATE_ROOT, "queue", "archive.lock"));
  if (!unlock) {
    console.error("別の archive-sources が動いている（queue/archive.lock）");
    return 1;
  }
  try {
    return await run(root, { limit, write, today, maxMinutes });
  } finally {
    unlock();
  }
}

async function run(root: string, { limit, write, today, maxMinutes }: ArchiveOptions): Promise<number> {
  const sources = readSources(root);
  const plan = planArchive(sources, (id) => hasPrivateCopy(PRIVATE_ROOT, id));
  const log = join(PRIVATE_ROOT, "queue", "archive-log.jsonl");
  const record = (entry: Record<string, unknown>) => appendFileSync(log, `${JSON.stringify({ date: today, ...entry })}\n`);
  const summary = { waiting_copy: plan.copy.length, waiting_wayback: plan.wayback.length, copied: 0, wayback_found: 0, wayback_saved: 0, wayback_left: 0, failed: 0, daily_limit: false, changed_files: [] as string[] };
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

  // Wayback: まず CDX で取得日の前後の保存をまとめて探し、なければ SPN2 に頼む（依頼と確認を分け、完了を待たずに次を頼む）
  const targets = plan.wayback.slice(0, limit);
  const progress = (line: string) => console.error(`[archive] ${line}`);
  const toSave: SaveTask[] = [];
  // CDX が混んでいる日に、ここで時間を使い切らない（調べ残しは SPN2 の側で既存の保存が返る）
  const cdxUntil = Date.now() + Math.min(15, maxMinutes / 4) * 60_000;
  for (const [prefix, group] of groupByCdxPrefix(targets)) {
    const { found, queries, skipped } = await findExisting(prefix, group, today, cdxUntil);
    progress(`CDX ${prefix}: ${group.length} 件中 ${found.size} 件に保存がある（問い合わせ ${queries} 回${skipped ? `、調べなかった ${skipped} 件` : ""}）`);
    for (const s of group) {
      const url = found.get(s.id);
      if (url) {
        summary.wayback_found++;
        record({ id: s.id, step: "wayback", result: "existing", snapshot: url });
        touch(s, "wayback", url);
      } else toSave.push({ id: s.id, url: s.url!, accessed: s.accessed });
    }
  }

  const key = readSpn2Key();
  const client = httpSpn2Client(key, userAgent());
  const capacity = (await client.capacity()) ?? (key ? 3 : 1);
  progress(`SPN2 に ${toSave.length} 件を頼む（${key ? "認証あり" : "認証なし"}、同時 ${capacity} 件）`);
  const byId = new Map(targets.map((s) => [s.id, s]));
  const { unsent, dailyLimit } = await runSaves(client, toSave, {
    concurrency: capacity,
    jobTimeoutMs: 10 * 60_000,
    deadline: Date.now() + maxMinutes * 60_000,
    retries: 2,
    pollMs: 10_000,
    now: Date.now,
    sleep,
    log: progress,
    onResult: (r) => {
      const s = byId.get(r.task.id)!;
      if ("snapshot" in r) {
        // 新しく保存したものと、if_not_archived_within で既存の保存が返ったものは区別できない
        summary.wayback_saved++;
        record({ id: s.id, step: "wayback", result: "saved", snapshot: r.snapshot, job_id: r.jobId });
        touch(s, "wayback", r.snapshot);
        progress(`保存 ${s.id} ${r.snapshot}`);
      } else {
        summary.failed++;
        record({ id: s.id, step: "wayback", result: `save-failed:${r.error}`, snapshot: null });
        progress(`失敗 ${s.id}: ${r.error}`);
      }
    },
  });
  summary.wayback_left = unsent.length;
  summary.daily_limit = dailyLimit;
  summary.changed_files = summary.changed_files.map((f) => f.slice(root.length + 1));
  console.log(JSON.stringify(summary));
  return 0;
}
