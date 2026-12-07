// Wayback Machine の Save Page Now 2（SPN2）の API（docs/PLAN.md §6.2、#104）。
// 依頼（POST /save）と完了の確認（/save/status）を分け、依頼は完了を待たずに次々と出す。
// 制限は公式の文書「Save Page Now 2 Public API Docs」（2026-07-22 更新）による:
//   - 1 分の依頼: 認証あり 7 件、なし 3 件。1 日: 認証あり 3 万件、なし 200 件
//   - 同時に処理できる件数は /save/status/user の available と processing で分かる
//   - 状態は 1 時間以内に確かめる
// 認証は archive.org のアカウントの S3 キー（`Authorization: LOW <access>:<secret>`）。キーは
// リポジトリの外のファイル ~/.config/matsuura-aya/archive-org-s3（1 行で `<access>:<secret>`、mode 600）から読む。
// キーは会話・リポジトリ・ログ・出力に書かない
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export const SPN2_KEY_FILE = join(homedir(), ".config", "matsuura-aya", "archive-org-s3");

/** キーを読む。`<access>:<secret>` の形でなければ使わない */
export function readSpn2Key(file = process.env.AYA_ARCHIVE_ORG_S3 ?? SPN2_KEY_FILE): string | null {
  try {
    return parseSpn2Key(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

export function parseSpn2Key(text: string): string | null {
  const line = text.trim();
  return /^[^\s:]+:[^\s:]+$/.test(line) ? line : null;
}

/** 依頼の最小の間隔（ミリ秒）。1 分の上限（認証あり 7、なし 3）に少し余裕を持たせる */
export function submitIntervalMs(authenticated: boolean): number {
  return authenticated ? 9_000 : 21_000;
}

/**
 * if_not_archived_within の値（秒）。これより新しい保存があれば、SPN2 は保存し直さずにそれを返す。
 * 返る保存は「今から N 秒以内」なので、取得日の前後 days 日に入るように、取得日の days 日前までに限る。
 * 取得日から days 日を過ぎていたら、近い保存とは言えないので使わない（null。SPN2 の既定の 1 時間になる）
 */
export function notArchivedWithin(accessed: string | null, now: Date, days = 30): number | null {
  if (!accessed) return null;
  const a = Date.parse(`${accessed}T00:00:00Z`);
  if (Number.isNaN(a)) return null;
  const since = Math.floor((now.getTime() - a) / 1000);
  if (since > days * 86400) return null;
  return Math.max(since, 0) + days * 86400;
}

export type SubmitResult =
  | { kind: "job"; jobId: string }
  /** 同時の件数か 1 分の上限に当たった。少し待てば通る */
  | { kind: "busy"; message: string }
  /** 1 日の上限に当たった。今日はもう頼めない */
  | { kind: "daily-limit"; message: string }
  /** この URL は頼めない */
  | { kind: "rejected"; message: string };

/** POST /save の応答を分ける */
export function classifySubmit(status: number, body: unknown): SubmitResult {
  const b = (body ?? {}) as { job_id?: unknown; message?: unknown; status_ext?: unknown };
  if (typeof b.job_id === "string" && b.job_id) return { kind: "job", jobId: b.job_id };
  const message = [b.status_ext, b.message].filter((x) => typeof x === "string").join(" ") || `HTTP ${status}`;
  if (/daily|per day|too-many-daily/i.test(message) && !/this url/i.test(message)) return { kind: "daily-limit", message };
  if (status === 429 || status >= 500 || /session|concurrent|limit|too many|try again|busy|overload/i.test(message)) return { kind: "busy", message };
  return { kind: "rejected", message };
}

export type JobState =
  | { kind: "pending" }
  | { kind: "success"; snapshot: string }
  | { kind: "error"; reason: string; retryable: boolean };

/** SPN2 の側の一時的な失敗。やり直せば通ることがある */
const RETRYABLE = new Set([
  "error:soft-time-limit-exceeded",
  "error:browsing-timeout",
  "error:read-timeout",
  "error:cannot-fetch",
  "error:job-failed",
  "error:internal-server-error",
  "error:proxy-error",
  "error:no-browsers-available",
  "error:celery",
  "error:capture-location-error",
  "error:protocol-error",
  "error:user-session-limit",
  "error:too-many-requests",
  "error:service-unavailable",
  "error:bad-gateway",
  "error:gateway-timeout",
]);

/** /save/status の 1 件を状態にする */
export function parseJobStatus(body: unknown): JobState {
  const b = (body ?? {}) as { status?: unknown; timestamp?: unknown; original_url?: unknown; status_ext?: unknown; message?: unknown };
  if (b.status === "success" && typeof b.timestamp === "string" && /^\d{14}$/.test(b.timestamp) && typeof b.original_url === "string") {
    return { kind: "success", snapshot: `https://web.archive.org/web/${b.timestamp}/${b.original_url}` };
  }
  if (b.status === "error") {
    const ext = typeof b.status_ext === "string" ? b.status_ext : "error:unknown";
    return { kind: "error", reason: ext, retryable: RETRYABLE.has(ext) };
  }
  return { kind: "pending" };
}

/** SPN2 との通信。テストでは差し替える */
export interface Spn2Client {
  authenticated: boolean;
  submit(url: string, ifNotArchivedWithin: number | null): Promise<SubmitResult>;
  /** job_id ごとの状態。取れなかったものは入れない */
  status(jobIds: string[]): Promise<Map<string, JobState>>;
  /** 同時に処理できる件数（/save/status/user の available と processing の和）。分からなければ null */
  capacity(): Promise<number | null>;
}

export function httpSpn2Client(key: string | null, userAgent: string): Spn2Client {
  const headers = (): Record<string, string> => ({
    Accept: "application/json",
    "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
    "User-Agent": userAgent,
    ...(key ? { Authorization: `LOW ${key}` } : {}),
  });
  return {
    authenticated: key !== null,
    async submit(url, within) {
      const body = new URLSearchParams({ url });
      if (within !== null) body.set("if_not_archived_within", String(within));
      try {
        const res = await fetch("https://web.archive.org/save", { method: "POST", headers: headers(), body, signal: AbortSignal.timeout(60_000) });
        const text = await res.text();
        let json: unknown = null;
        try {
          json = JSON.parse(text);
        } catch {
          json = { message: text.slice(0, 200) };
        }
        return classifySubmit(res.status, json);
      } catch (e) {
        return { kind: "busy", message: `unreachable: ${(e as Error).message}` };
      }
    },
    async capacity() {
      try {
        const res = await fetch(`https://web.archive.org/save/status/user?_t=${Date.now()}`, { headers: headers(), signal: AbortSignal.timeout(30_000) });
        if (!res.ok) return null;
        const j = (await res.json()) as { available?: unknown; processing?: unknown };
        const n = Number(j.available ?? 0) + Number(j.processing ?? 0);
        return Number.isFinite(n) && n > 0 ? n : null;
      } catch {
        return null;
      }
    },
    async status(jobIds) {
      const out = new Map<string, JobState>();
      if (jobIds.length === 0) return out;
      try {
        const res = await fetch("https://web.archive.org/save/status", {
          method: "POST",
          headers: headers(),
          body: new URLSearchParams({ job_ids: jobIds.join(",") }),
          signal: AbortSignal.timeout(60_000),
        });
        if (!res.ok) return out;
        const json = (await res.json()) as unknown;
        // 1 件なら 1 つの物、複数なら配列で返る
        for (const item of Array.isArray(json) ? json : [json]) {
          const id = (item as { job_id?: unknown })?.job_id;
          if (typeof id === "string") out.set(id, parseJobStatus(item));
        }
      } catch {
        // 次の確認でまた取る
      }
      return out;
    },
  };
}

export interface SaveTask {
  id: string;
  url: string;
  accessed: string | null;
}

export type SaveOutcome = { task: SaveTask; snapshot: string; jobId: string } | { task: SaveTask; error: string };

export interface RunOptions {
  /** 同時に待つ件数の上限（認証ありでも SPN2 の側で同時の件数が決まる。超えると busy が返る） */
  concurrency: number;
  /** 1 件の依頼をあきらめるまでの時間 */
  jobTimeoutMs: number;
  /** この時刻を過ぎたら新しい依頼を出さない（待っているものは jobTimeoutMs まで待つ） */
  deadline: number;
  /** 一時的な失敗のやり直しの回数 */
  retries: number;
  pollMs: number;
  now: () => number;
  sleep: (ms: number) => Promise<void>;
  /** 1 件の結果が出るたびに呼ぶ（その場で data/sources に書く） */
  onResult: (r: SaveOutcome) => void;
  log?: (line: string) => void;
}

/**
 * 依頼を次々と出し、まとめて状態を確かめる。結果は出た順に onResult に渡す。
 * 期限を過ぎて頼めなかったものは返す（次の実行で続きから頼む）
 */
export async function runSaves(client: Spn2Client, tasks: SaveTask[], o: RunOptions): Promise<{ unsent: SaveTask[]; dailyLimit: boolean }> {
  const queue = tasks.map((task) => ({ task, attempts: 0 }));
  const inflight = new Map<string, { task: SaveTask; attempts: number; since: number }>();
  const interval = submitIntervalMs(client.authenticated);
  let nextSubmit = 0;
  let lastPoll = 0;
  let dailyLimit = false;
  const log = o.log ?? (() => {});

  while ((queue.length > 0 && !dailyLimit && o.now() < o.deadline) || inflight.size > 0) {
    // 依頼を出す
    if (queue.length > 0 && !dailyLimit && o.now() < o.deadline && inflight.size < o.concurrency && o.now() >= nextSubmit) {
      const item = queue.shift()!;
      nextSubmit = o.now() + interval;
      const r = await client.submit(item.task.url, notArchivedWithin(item.task.accessed, new Date(o.now())));
      if (r.kind === "job") {
        inflight.set(r.jobId, { ...item, since: o.now() });
        log(`依頼 ${item.task.id} ${r.jobId}`);
      } else if (r.kind === "busy") {
        // 先頭に戻し、間を空ける
        queue.unshift(item);
        nextSubmit = o.now() + Math.max(interval, 30_000);
        log(`混雑 ${item.task.id}: ${r.message}`);
      } else if (r.kind === "daily-limit") {
        queue.unshift(item);
        dailyLimit = true;
        log(`1 日の上限: ${r.message}`);
      } else {
        o.onResult({ task: item.task, error: `rejected:${r.message}` });
      }
      continue;
    }
    // 状態を確かめる
    if (inflight.size > 0 && o.now() - lastPoll >= o.pollMs) {
      lastPoll = o.now();
      const states = await client.status([...inflight.keys()]);
      for (const [jobId, item] of [...inflight]) {
        const st = states.get(jobId);
        if (st?.kind === "success") {
          inflight.delete(jobId);
          o.onResult({ task: item.task, snapshot: st.snapshot, jobId });
        } else if (st?.kind === "error") {
          inflight.delete(jobId);
          if (st.retryable && item.attempts < o.retries && o.now() < o.deadline) {
            queue.push({ task: item.task, attempts: item.attempts + 1 });
            log(`やり直す ${item.task.id}: ${st.reason}`);
          } else o.onResult({ task: item.task, error: st.reason });
        } else if (o.now() - item.since > o.jobTimeoutMs) {
          inflight.delete(jobId);
          o.onResult({ task: item.task, error: "timeout" });
        }
      }
      continue;
    }
    // 次にすることまで待つ
    const waits: number[] = [];
    if (queue.length > 0 && !dailyLimit && o.now() < o.deadline && inflight.size < o.concurrency) waits.push(nextSubmit - o.now());
    if (inflight.size > 0) waits.push(lastPoll + o.pollMs - o.now());
    await o.sleep(Math.max(250, Math.min(...(waits.length ? waits : [1000]))));
  }
  return { unsent: queue.map((q) => q.task), dailyLimit };
}
