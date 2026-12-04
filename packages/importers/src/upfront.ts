// アップフロントワークス公式サイトのリリース一覧（信頼度 A）。
// 一覧のページに埋め込まれた版と年の一覧から、年ごとの JSON（/json/<版>/<年>_releases.json）を取る
import { fetchJson, fetchText, type FetchOptions } from "./http.ts";

export const UFW = "https://up-front-works.jp";

export interface UfwRelease {
  id: number;
  title: string;
  releaseName: string;
  date: string | null;
  category: string;
  /** 品番。組になった盤は複数 */
  catalogNos: string[];
  url: string;
}

interface RawUfw {
  id: number;
  title: string;
  releaseName: string;
  date?: string;
  categoryLabel?: string;
  catalogNo?: string;
  link: string;
}

/** 一覧のページの HTML から、JSON の版（versionDir）と年の一覧を読む */
export function parseListPage(html: string): { versionDir: string; years: string[] } {
  const text = html.replace(/&quot;/g, '"');
  const version = /"versionDir":\[0,"([^"]+)"\]/.exec(text)?.[1];
  const yearsRaw = /"years":\[1,(\[[^\]]*(?:\][^\]]*)*?\])\]/.exec(text)?.[1];
  if (!version || !yearsRaw) throw new Error("アップフロントワークスの一覧のページから版と年を読めなかった（サイトの作りが変わった可能性）");
  const years = [...yearsRaw.matchAll(/\[0,"(\d{4})"\]/g)].map((m) => m[1]!);
  return { versionDir: version, years };
}

export function parseUfw(raw: RawUfw): UfwRelease {
  return {
    id: raw.id,
    title: raw.title,
    releaseName: raw.releaseName,
    date: raw.date && /^\d{4}-\d{2}-\d{2}$/.test(raw.date) ? raw.date : null,
    category: raw.categoryLabel ?? "",
    catalogNos: (raw.catalogNo ?? "").split(/[,、]/).map((c) => c.trim()).filter(Boolean),
    url: new URL(raw.link, UFW).href,
  };
}

/** 名義に `name` を含むリリースを、指定した年の範囲で取る */
export async function upfrontReleases(name: string, fromYear: number, toYear: number, options: FetchOptions = {}): Promise<UfwRelease[]> {
  // 版は更新のたびに変わるので、一覧のページはキャッシュせずに取る
  const { versionDir, years } = parseListPage(await fetchText(`${UFW}/release/`, { ...options, refresh: true }));
  const out: UfwRelease[] = [];
  for (const y of years.filter((y) => Number(y) >= fromYear && Number(y) <= toYear)) {
    const page = await fetchJson<{ items: RawUfw[] }>(`${UFW}/json/${versionDir}/${y}_releases.json`, options);
    out.push(...page.items.filter((i) => i.releaseName.includes(name)).map(parseUfw));
  }
  return out;
}
