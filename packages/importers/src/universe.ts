// 全件の一覧（docs/PLAN.md §5.8）。外部の一覧を突き合わせ、登録済みのものに印を付ける
import { mbUrl, type MbRelease, type MbReleaseGroup } from "./musicbrainz.ts";
import type { UfwRelease } from "./upfront.ts";
import { wdUrl, type WdWork } from "./wikidata.ts";

export interface Registered {
  id: string;
  musicbrainz?: string | null;
  wikidata?: string | null;
}

export interface UniverseRow {
  title: string;
  kind: string;
  mb: MbReleaseGroup | null;
  wd: WdWork | null;
  /** 公式（アップフロントワークス）の該当するリリース。品番で MusicBrainz の盤に結ぶ */
  official: UfwRelease[];
  registered: string | null;
  notes: string[];
}

function mbKind(rg: MbReleaseGroup): string {
  return [rg.primaryType ?? "Other", ...rg.secondaryTypes].join(" + ");
}

/** 精度の違い（2006 と 2006-11-29）だけなら同じとみなす */
export function sameDate(a: string, b: string): boolean {
  return a.startsWith(b) || b.startsWith(a);
}

/** MusicBrainz の作品と Wikidata の項目を、Wikidata にある MusicBrainz の ID（P436）で結ぶ */
export function mergeUniverse(
  mb: MbReleaseGroup[],
  wd: WdWork[],
  registered: Registered[],
  official: { releases: UfwRelease[]; mbReleases: MbRelease[] } = { releases: [], mbReleases: [] },
): UniverseRow[] {
  const norm = (c: string) => c.toUpperCase().replace(/[‐－―–—]/g, "-").replace(/\s+/g, "");
  const rgByCatalog = new Map<string, string>();
  for (const r of official.mbReleases) for (const c of r.catalogNumbers) rgByCatalog.set(norm(c), r.releaseGroup);
  const officialByRg = new Map<string, UfwRelease[]>();
  const officialOnly: UfwRelease[] = [];
  for (const o of official.releases) {
    const rg = o.catalogNos.map((c) => rgByCatalog.get(norm(c))).find(Boolean);
    if (rg) officialByRg.set(rg, [...(officialByRg.get(rg) ?? []), o]);
    else officialOnly.push(o);
  }

  const byRg = new Map<string, WdWork>();
  const unmatched: WdWork[] = [];
  for (const w of wd) {
    if (w.mbReleaseGroup && !byRg.has(w.mbReleaseGroup)) byRg.set(w.mbReleaseGroup, w);
    else unmatched.push(w);
  }
  const regByMb = new Map(registered.filter((r) => r.musicbrainz).map((r) => [r.musicbrainz!, r.id]));
  const regByWd = new Map(registered.filter((r) => r.wikidata).map((r) => [r.wikidata!, r.id]));

  const rows: UniverseRow[] = [];
  const seenRg = new Set<string>();
  for (const rg of mb) {
    seenRg.add(rg.mbid);
    const w = byRg.get(rg.mbid) ?? null;
    const off = officialByRg.get(rg.mbid) ?? [];
    officialByRg.delete(rg.mbid);
    const notes: string[] = [];
    const offDate = off.map((o) => o.date).filter((d): d is string => Boolean(d)).sort()[0];
    if (offDate && rg.firstReleaseDate && !sameDate(offDate, rg.firstReleaseDate)) notes.push("公式と MusicBrainz で初出の日付が違う");
    if (offDate && w?.date && !sameDate(offDate, w.date)) notes.push("公式と Wikidata で初出の日付が違う");
    if (!offDate && w?.date && rg.firstReleaseDate && !sameDate(w.date, rg.firstReleaseDate)) notes.push("初出の日付が違う");
    rows.push({
      title: rg.title,
      kind: mbKind(rg),
      mb: rg,
      wd: w,
      official: off,
      registered: regByMb.get(rg.mbid) ?? (w ? regByWd.get(w.qid) ?? null : null),
      notes,
    });
  }
  // MusicBrainz の一覧にない作品を指す Wikidata の項目（名義に松浦が入っていない作品など）
  for (const [rg, w] of byRg) {
    if (!seenRg.has(rg)) unmatched.push(w);
  }
  for (const w of unmatched) {
    const notes = [w.mbReleaseGroup ? "MusicBrainz では松浦の名義の一覧にない" : "MusicBrainz との対応がない"];
    rows.push({
      title: w.label ?? w.qid,
      kind: w.kinds.join("、") || "（不明）",
      mb: null,
      wd: w,
      official: [],
      registered: regByWd.get(w.qid) ?? (w.mbReleaseGroup ? regByMb.get(w.mbReleaseGroup) ?? null : null),
      notes,
    });
  }
  // MusicBrainz の盤には結べたが、松浦の名義の作品の一覧にないもの・品番で結べないもの
  for (const o of [...[...officialByRg.values()].flat(), ...officialOnly]) {
    rows.push({ title: o.title, kind: o.category, mb: null, wd: null, official: [o], registered: null, notes: ["MusicBrainz の松浦の作品にない（品番で結べない）"] });
  }
  const dateOf = (r: UniverseRow) => r.mb?.firstReleaseDate ?? r.official[0]?.date ?? r.wd?.date ?? "9999";
  return rows.sort((a, b) => dateOf(a).localeCompare(dateOf(b)) || a.title.localeCompare(b.title, "ja"));
}

const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/([[\]])/g, "\\$1");

export function renderUniverse(rows: UniverseRow[], accessed: string): string {
  const reg = rows.filter((r) => r.registered).length;
  let out = `# 全件の一覧: 松浦の音楽（作品）

PLAN §5.8 の「全件」のうち、MusicBrainz と Wikidata の分。\`pnpm aya-import universe-music\` で作る生成物なので、手で直さない。
Wikipedia の作品一覧との突き合わせは、まだ入れていない。

- 出典: アップフロントワークス公式サイトのリリース一覧（名義に「松浦亜弥」を含むもの。信頼度 A）、MusicBrainz（松浦亜弥の名義を含む release group）、Wikidata（演者 P175 が松浦亜弥 Q181844 の項目）。MusicBrainz と Wikidata は CC0
- 公式のリリースは、品番で MusicBrainz の盤に結び、その作品の行に並べる
- 取得日: ${accessed}
- 件数: ${rows.length}（公式 ${rows.filter((r) => r.official.length > 0).length}、MusicBrainz ${rows.filter((r) => r.mb).length}、Wikidata ${rows.filter((r) => r.wd).length}、両方 ${rows.filter((r) => r.mb && r.wd).length}）。登録済み ${reg}

| 題名 | 種類 | 発売日（公式） | 初出（MusicBrainz） | 初出（Wikidata） | 公式 | MusicBrainz | Wikidata | 登録 | 注記 |
|---|---|---|---|---|---|---|---|---|---|
`;
  for (const r of rows) {
    const off = [...r.official].sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""));
    out += `| ${cell(r.title)} | ${cell(r.kind)} | ${off[0]?.date ?? ""} | ${r.mb?.firstReleaseDate ?? ""} | ${r.wd?.date ?? ""} | ${off.map((o) => `[${o.catalogNos[0] ?? o.id}](${o.url})`).join("、")} | ${
      r.mb ? `[${r.mb.mbid.slice(0, 8)}](${mbUrl("release-group", r.mb.mbid)})` : r.wd?.mbReleaseGroup ? `[${r.wd.mbReleaseGroup.slice(0, 8)}](${mbUrl("release-group", r.wd.mbReleaseGroup)})` : ""
    } | ${r.wd ? `[${r.wd.qid}](${wdUrl(r.wd.qid)})` : ""} | ${r.registered ? `\`${r.registered}\`` : ""} | ${r.notes.join("、")} |\n`;
  }
  return out;
}
