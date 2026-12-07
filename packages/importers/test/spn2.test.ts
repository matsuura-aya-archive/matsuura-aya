import { describe, expect, it } from "vitest";
import { cdxPrefix, cdxWindow, groupByCdxPrefix, pickExisting } from "../src/archive.ts";
import { classifySubmit, notArchivedWithin, parseJobStatus, parseSpn2Key, runSaves, type JobState, type SaveOutcome, type Spn2Client, type SubmitResult } from "../src/spn2.ts";
import { normalizeUrl } from "../src/wayback.ts";

const src = (id: string, url: string, accessed = "2026-12-04") => ({ id, file: `${id}.md`, url, wayback: null, private_copy: false, accessed });

describe("SPN2 の応答", () => {
  it("キーは 1 行の <access>:<secret> だけを受け付ける", () => {
    expect(parseSpn2Key("abc:def\n")).toBe("abc:def");
    expect(parseSpn2Key("abc")).toBeNull();
    expect(parseSpn2Key("a b:c")).toBeNull();
    expect(parseSpn2Key("")).toBeNull();
  });

  it("if_not_archived_within は、返る保存が取得日の前後 30 日に入る長さにする", () => {
    const now = new Date("2026-12-07T00:00:00Z");
    expect(notArchivedWithin("2026-12-04", now)).toBe(3 * 86400 + 30 * 86400);
    expect(notArchivedWithin("2026-12-08", now)).toBe(30 * 86400);
    expect(notArchivedWithin("2026-10-01", now)).toBeNull();
    expect(notArchivedWithin(null, now)).toBeNull();
  });

  it("依頼の応答を分ける", () => {
    expect(classifySubmit(200, { url: "https://a/", job_id: "j1" })).toEqual({ kind: "job", jobId: "j1" });
    expect(classifySubmit(429, { message: "You have already reached the limit of active sessions." }).kind).toBe("busy");
    expect(classifySubmit(200, { status: "error", status_ext: "error:user-session-limit", message: "..." }).kind).toBe("busy");
    expect(classifySubmit(200, { message: "You cannot make more than 30000 captures per day." }).kind).toBe("daily-limit");
    expect(classifySubmit(200, { status_ext: "error:too-many-daily-captures", message: "This URL has been captured 10 times today." }).kind).toBe("rejected");
    expect(classifySubmit(200, { status_ext: "error:blocked-url", message: "blocked" }).kind).toBe("rejected");
  });

  it("状態を読む", () => {
    expect(parseJobStatus({ status: "success", job_id: "j", timestamp: "20261207010203", original_url: "https://a.example/x" })).toEqual({
      kind: "success",
      snapshot: "https://web.archive.org/web/20261207010203/https://a.example/x",
    });
    expect(parseJobStatus({ status: "pending", job_id: "j" })).toEqual({ kind: "pending" });
    expect(parseJobStatus({ status: "error", status_ext: "error:not-found" })).toEqual({ kind: "error", reason: "error:not-found", retryable: false });
    expect(parseJobStatus({ status: "error", status_ext: "error:browsing-timeout" })).toEqual({ kind: "error", reason: "error:browsing-timeout", retryable: true });
  });
});

/** 時計を進めるだけの偽の SPN2。job は依頼から `takes` ミリ秒で終わる */
function fakeClient(opts: { authenticated?: boolean; takes?: number; script?: (url: string, n: number) => SubmitResult | undefined; outcome?: (url: string, attempt: number) => JobState }) {
  let t = 0;
  const jobs = new Map<string, { url: string; at: number; attempt: number }>();
  const attempts = new Map<string, number>();
  const submits: { url: string; at: number; within: number | null }[] = [];
  let maxInflight = 0;
  const client: Spn2Client = {
    authenticated: opts.authenticated ?? true,
    async submit(url, within) {
      submits.push({ url, at: t, within });
      const scripted = opts.script?.(url, submits.length);
      if (scripted) return scripted;
      const attempt = (attempts.get(url) ?? 0) + 1;
      attempts.set(url, attempt);
      const id = `j${submits.length}`;
      jobs.set(id, { url, at: t, attempt });
      const running = [...jobs.values()].filter((j) => t - j.at < (opts.takes ?? 60_000)).length;
      maxInflight = Math.max(maxInflight, running);
      return { kind: "job", jobId: id };
    },
    async status(ids) {
      const out = new Map<string, JobState>();
      for (const id of ids) {
        const j = jobs.get(id)!;
        if (t - j.at < (opts.takes ?? 60_000)) out.set(id, { kind: "pending" });
        else out.set(id, opts.outcome?.(j.url, j.attempt) ?? { kind: "success", snapshot: `https://web.archive.org/web/20261207000000/${j.url}` });
      }
      return out;
    },
    async capacity() {
      return 3;
    },
  };
  return {
    client,
    submits,
    get maxInflight() {
      return maxInflight;
    },
    clock: { now: () => t, sleep: async (ms: number) => void (t += ms) },
  };
}

const tasks = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `sources/s${i}`, url: `https://a.example/${i}`, accessed: "2026-12-04" }));

describe("SPN2 への依頼", () => {
  it("完了を待たずに次を頼み、同時の件数と 1 分の上限を守る", async () => {
    const f = fakeClient({ takes: 90_000 });
    const results: SaveOutcome[] = [];
    const r = await runSaves(f.client, tasks(10), { concurrency: 3, jobTimeoutMs: 600_000, deadline: Infinity, retries: 2, pollMs: 10_000, ...f.clock, onResult: (x) => results.push(x) });
    expect(r.unsent).toEqual([]);
    expect(results.filter((x) => "snapshot" in x)).toHaveLength(10);
    // 1 件目の完了を待たずに 3 件まで頼む
    expect(f.submits.slice(0, 3).every((s) => s.at < 90_000)).toBe(true);
    // 同時に走るのは 3 件まで
    expect(f.maxInflight).toBeLessThanOrEqual(3);
    // 依頼の間隔は 1 分に 7 件を超えない
    for (let i = 7; i < f.submits.length; i++) expect(f.submits[i]!.at - f.submits[i - 7]!.at).toBeGreaterThanOrEqual(60_000);
    // 1 件ずつ待つ（1 件 90 秒）より速い
    expect(f.clock.now()).toBeLessThan(10 * 90_000 / 2);
  });

  it("一時的な失敗はやり直し、恒久的な失敗はそのまま返す", async () => {
    const f = fakeClient({
      takes: 20_000,
      outcome: (url, attempt) =>
        url.endsWith("/0") && attempt === 1
          ? { kind: "error", reason: "error:browsing-timeout", retryable: true }
          : url.endsWith("/1")
            ? { kind: "error", reason: "error:not-found", retryable: false }
            : { kind: "success", snapshot: `https://web.archive.org/web/20261207000000/${url}` },
    });
    const results: SaveOutcome[] = [];
    await runSaves(f.client, tasks(3), { concurrency: 3, jobTimeoutMs: 600_000, deadline: Infinity, retries: 2, pollMs: 5_000, ...f.clock, onResult: (x) => results.push(x) });
    const by = new Map(results.map((x) => [x.task.id, x]));
    expect("snapshot" in by.get("sources/s0")!).toBe(true);
    expect(by.get("sources/s1")).toMatchObject({ error: "error:not-found" });
    expect(f.submits.filter((s) => s.url.endsWith("/0"))).toHaveLength(2);
  });

  it("混雑なら間を空けて同じものを頼み直し、1 日の上限なら残りを返す", async () => {
    const f = fakeClient({
      takes: 10_000,
      script: (_url, n) => (n === 1 ? { kind: "busy", message: "session limit" } : n === 4 ? { kind: "daily-limit", message: "captures per day" } : undefined),
    });
    const results: SaveOutcome[] = [];
    const r = await runSaves(f.client, tasks(5), { concurrency: 3, jobTimeoutMs: 600_000, deadline: Infinity, retries: 2, pollMs: 5_000, ...f.clock, onResult: (x) => results.push(x) });
    expect(f.submits[1]!.url).toBe(f.submits[0]!.url);
    expect(f.submits[1]!.at - f.submits[0]!.at).toBeGreaterThanOrEqual(30_000);
    expect(r.dailyLimit).toBe(true);
    expect(r.unsent.map((x) => x.id)).toEqual(["sources/s2", "sources/s3", "sources/s4"]);
    expect(results).toHaveLength(2);
  });

  it("期限を過ぎたら新しく頼まず、待っているものは待つ", async () => {
    const f = fakeClient({ takes: 30_000 });
    const results: SaveOutcome[] = [];
    const r = await runSaves(f.client, tasks(10), { concurrency: 3, jobTimeoutMs: 600_000, deadline: 20_000, retries: 2, pollMs: 5_000, ...f.clock, onResult: (x) => results.push(x) });
    expect(f.submits.length).toBe(3);
    expect(results).toHaveLength(3);
    expect(r.unsent).toHaveLength(7);
  });

  it("終わらない依頼は時間切れにする", async () => {
    const f = fakeClient({ takes: Infinity });
    const results: SaveOutcome[] = [];
    await runSaves(f.client, tasks(1), { concurrency: 3, jobTimeoutMs: 60_000, deadline: Infinity, retries: 2, pollMs: 5_000, ...f.clock, onResult: (x) => results.push(x) });
    expect(results).toEqual([{ task: tasks(1)[0], error: "timeout" }]);
  });

  it("認証なしなら 1 分に 3 件を超えない", async () => {
    const f = fakeClient({ authenticated: false, takes: 1_000 });
    await runSaves(f.client, tasks(6), { concurrency: 1, jobTimeoutMs: 600_000, deadline: Infinity, retries: 2, pollMs: 1_000, ...f.clock, onResult: () => {} });
    for (let i = 3; i < f.submits.length; i++) expect(f.submits[i]!.at - f.submits[i - 3]!.at).toBeGreaterThanOrEqual(60_000);
  });
});

describe("CDX で既存の保存をまとめて探す", () => {
  it("ホストと最初のパスの段でまとめる", () => {
    expect(cdxPrefix("https://up-front-works.jp/release/2688/")).toBe("up-front-works.jp/release/");
    expect(cdxPrefix("https://www.oricon.co.jp/prof/1/")).toBe("oricon.co.jp/prof/");
    expect(cdxPrefix("https://example.com/")).toBe("example.com/");
    const g = groupByCdxPrefix([src("sources/a", "https://up-front-works.jp/release/1/"), src("sources/b", "https://up-front-works.jp/release/2/"), src("sources/c", "https://natalie.mu/music/news/1")]);
    expect([...g.keys()]).toEqual(["up-front-works.jp/release/", "natalie.mu/music/"]);
  });

  it("範囲は取得日のいちばん古いものから新しいものの前後 30 日", () => {
    expect(cdxWindow([src("a", "https://a/", "2026-12-06"), src("b", "https://a/", "2026-12-04")], "2026-12-07")).toEqual({ from: "20261104", to: "20270105" });
  });

  it("書き方の違う URL も同じページとみなし、取得日にいちばん近い保存を選ぶ", () => {
    const sources = [src("sources/a", "https://up-front-works.jp/release/1/"), src("sources/b", "https://up-front-works.jp/release/2/"), src("sources/c", "https://up-front-works.jp/release/3/")];
    const rows = [
      { timestamp: "20261120000000", original: "http://up-front-works.jp:80/release/1/" },
      { timestamp: "20261205000000", original: "https://up-front-works.jp/release/1/" },
      // 取得日から 30 日より前は使わない
      { timestamp: "20261001000000", original: "https://up-front-works.jp/release/2/" },
    ];
    const found = pickExisting(sources, rows, normalizeUrl);
    expect(found.get("sources/a")).toBe("https://web.archive.org/web/20261205000000/https://up-front-works.jp/release/1/");
    expect(found.has("sources/b")).toBe(false);
    expect(found.has("sources/c")).toBe(false);
  });
});
