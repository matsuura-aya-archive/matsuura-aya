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

// ---- 個別のページ（/release/<番号>/）

export interface UfwCredit {
  /** ページの表記（作詞、作曲、編曲、出演など） */
  label: string;
  value: string;
}

export interface UfwTrack {
  no: number;
  title: string;
  duration: string | null;
  credits: UfwCredit[];
}

export interface UfwDisc {
  /** CD、DVD、Blu-ray など */
  media: string;
  /** 品番。付属ディスクでは「付属DVD」などの表記 */
  catalog: string;
  groups: { heading: string; tracks: UfwTrack[] }[];
}

export interface UfwDetail {
  url: string;
  title: string;
  artist: string;
  category: string;
  date: string | null;
  label: string | null;
  /** ページ上部に書かれた品番 */
  headCatalogs: string[];
  /** 税抜価格（版が 1 つのページの見出しにある値） */
  priceExTax: number | null;
  editions: { name: string | null; priceExTax: number | null; discs: UfwDisc[] }[];
}

function exTax(html: string | undefined | null): number | null {
  const m = /税抜価格\s*￥\s*([\d,]+)/.exec(html ?? "");
  return m ? Number(m[1]!.replace(/,/g, "")) : null;
}

function text(html: string): string {
  return html
    .replace(/<!-- -->/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/** 「2004.2.4」を YYYY-MM-DD にする */
export function ufwDate(s: string): string | null {
  const m = /^(\d{4})\.(\d{1,2})\.(\d{1,2})$/.exec(s.trim());
  return m ? `${m[1]}-${m[2]!.padStart(2, "0")}-${m[3]!.padStart(2, "0")}` : null;
}

/**
 * 個別のページの HTML から、発売日、レーベル、版ごとのディスクと収録内容を読む。
 * ページの部品（ReleaseEdition、TrackListItem など）の並びを順に読む
 */
export function parseDetailPage(html: string, url: string): UfwDetail {
  const head = (re: RegExp) => {
    const m = re.exec(html);
    return m ? text(m[1]!) : null;
  };
  const title = head(/<h1 class="ReleaseHead__mainName">([\s\S]*?)<\/h1>/);
  if (!title) throw new Error(`アップフロントワークスのページを読めなかった（作りが変わった可能性）: ${url}`);
  const detail: UfwDetail = {
    url,
    title,
    artist: head(/<\/h1>\s*<div class="paragraph-sm">([\s\S]*?)<\/div>/) ?? "",
    category: head(/StatusLabel--category">([\s\S]*?)<\/span>/) ?? "",
    date: ufwDate(head(/<dt>発売日:<\/dt>\s*<dd>([\s\S]*?)<\/dd>/) ?? ""),
    label: head(/<dt>レーベル:\s*<\/dt>\s*<dd>([\s\S]*?)<\/dd>/),
    priceExTax: exTax(text(/ReleaseHead__mainDetails[\s\S]*?<\/section>/.exec(html)?.[0] ?? "")),
    headCatalogs: [...text(/ReleaseHead__mainDetails[\s\S]*?<\/section>/.exec(html)?.[0] ?? "").matchAll(/\b[A-Z]{2,5}-\d{3,6}[A-Z]?\b/g)].map((m) => m[0]),
    editions: [],
  };

  const token =
    /class="ReleaseEdition[ "]|ReleaseEdition__name"><h2[^>]*>([\s\S]*?)<\/h2>|ReleaseEdition__coverName">([\s\S]*?)<\/div>|ReleaseEdition__mediaType">([\s\S]*?)<\/div><div[^>]*>([\s\S]*?)<\/div>|TrackList__head[^>]*><div[^>]*>([\s\S]*?)<\/div>|TrackListItem__index">([\s\S]*?)<\/div><div class="TrackListItem__title">([\s\S]*?)<\/div>(?:<div class="paragraph-sm TrackListItem__duration">([\s\S]*?)<\/div>)?(?:<div[^>]*TrackListItem__notes[^>]*>([\s\S]*?)<\/div><\/div>)?/g;
  let edition: UfwDetail["editions"][number] | null = null;
  let disc: UfwDisc | null = null;
  let group: UfwDisc["groups"][number] | null = null;
  for (const m of html.matchAll(token)) {
    if (m[0].startsWith('class="ReleaseEdition')) {
      edition = { name: null, priceExTax: null, discs: [] };
      detail.editions.push(edition);
    } else if (m[1] !== undefined) {
      if (edition) edition.name = text(m[1]) || null;
    } else if (m[2] !== undefined) {
      if (edition) edition.priceExTax = exTax(text(m[2]));
    } else if (m[3] !== undefined) {
      if (!edition) detail.editions.push((edition = { name: null, priceExTax: null, discs: [] }));
      disc = { media: text(m[3]), catalog: text(m[4]!), groups: [] };
      edition.discs.push(disc);
      group = null;
    } else if (m[5] !== undefined) {
      if (!disc) continue;
      group = { heading: text(m[5]), tracks: [] };
      disc.groups.push(group);
    } else if (m[6] !== undefined) {
      if (!disc) continue;
      if (!group) disc.groups.push((group = { heading: "", tracks: [] }));
      const credits = [...(m[9] ?? "").matchAll(/<span[^>]*>([\s\S]*?)<\/span>/g)]
        .map((c) => text(c[1]!))
        .map((c) => {
          const i = c.indexOf("：");
          return i > 0 ? { label: c.slice(0, i), value: c.slice(i + 1).trim() } : { label: "", value: c };
        })
        .filter((c) => c.value);
      group.tracks.push({ no: Number(text(m[6]).replace(/\.$/, "")), title: text(m[7]!), duration: m[8] ? text(m[8]) || null : null, credits });
    }
  }
  return detail;
}

export async function upfrontDetail(url: string, options: FetchOptions = {}): Promise<UfwDetail> {
  return parseDetailPage(await fetchText(url, options), url);
}
