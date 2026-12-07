// 外部 API の取得。速度の制限、再試行、手元のキャッシュ（docs/PLAN.md §2.4）
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/**
 * User-Agent。MusicBrainz は連絡先を求める（D-042）。連絡先は AYA_CONTACT か、
 * リポジトリの外のファイル ~/.config/matsuura-aya/contact（運営者が置く。作業ユーザーだけが読める）から読む。
 * 連絡先はリポジトリ・ログ・出力に書かない
 */
export function userAgent(): string {
  const contact = process.env.AYA_CONTACT ?? readContact();
  return `matsuura-aya-archive/0.1 (unofficial non-commercial fan archive${contact ? `; ${contact}` : ""})`;
}

function readContact(): string | undefined {
  try {
    const text = readFileSync(join(homedir(), ".config", "matsuura-aya", "contact"), "utf8").trim();
    return text || undefined;
  } catch {
    return undefined;
  }
}

export interface FetchOptions {
  /** 同じホストへの間隔（ミリ秒）。MusicBrainz は 1 秒に 1 回まで */
  minIntervalMs?: number;
  /** キャッシュを使わずに取り直す */
  refresh?: boolean;
  headers?: Record<string, string>;
  retries?: number;
}

const lastRequest = new Map<string, number>();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const PRIVATE_ROOT = "/media/recordings/matsuura-aya-private";

/**
 * 応答の置き場所。取得した出典の本文は非公開データなので、vm-lab のディスクではなく非公開領域に置く。
 * 非公開領域がない環境（CI など）では、使い捨ての ~/.cache を使う
 */
export function cacheDir(): string {
  if (process.env.AYA_IMPORT_CACHE) return process.env.AYA_IMPORT_CACHE;
  if (existsSync(join(PRIVATE_ROOT, "sources"))) return join(PRIVATE_ROOT, "cache", "importers");
  return join(homedir(), ".cache", "aya-importers");
}

/** JSON を取る。応答はキャッシュに置き、同じ URL は取り直さない（`refresh` を除く） */
export async function fetchJson<T = unknown>(url: string, options: FetchOptions = {}): Promise<T> {
  return JSON.parse(await fetchText(url, { ...options, headers: { Accept: "application/json", ...options.headers } })) as T;
}

/** 本文を文字列（UTF-8）で取る。キャッシュと再試行は fetchJson と同じ */
export async function fetchText(url: string, options: FetchOptions = {}): Promise<string> {
  return fetchBytes(url, options, (bytes) => new TextDecoder().decode(bytes));
}

/**
 * 本文を `decode` で文字列にして取る（Shift_JIS のページなど）。キャッシュには文字列にした後の UTF-8 を置く
 */
export async function fetchBytes(url: string, options: FetchOptions, decode: (bytes: Uint8Array) => string): Promise<string> {
  const key = createHash("sha256").update(url).digest("hex").slice(0, 32);
  const file = join(cacheDir(), `${key}.txt`);
  if (!options.refresh && existsSync(file)) return readFileSync(file, "utf8");

  const host = new URL(url).host;
  const interval = options.minIntervalMs ?? 1100;
  const retries = options.retries ?? 4;
  for (let attempt = 0; ; attempt++) {
    const wait = (lastRequest.get(host) ?? 0) + interval - Date.now();
    if (wait > 0) await sleep(wait);
    lastRequest.set(host, Date.now());
    const res = await fetch(url, { headers: { "User-Agent": userAgent(), ...options.headers } });
    if (res.ok) {
      const text = decode(new Uint8Array(await res.arrayBuffer()));
      mkdirSync(cacheDir(), { recursive: true });
      writeFileSync(file, text);
      return text;
    }
    // 混雑（502・503・504）と速度超過（429）は待って取り直す
    if ([429, 502, 503, 504].includes(res.status) && attempt < retries) {
      await sleep(interval * 2 ** (attempt + 1));
      continue;
    }
    throw new Error(`取得に失敗した（${res.status}）: ${url}`);
  }
}
