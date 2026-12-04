// 全件の一覧（docs/PLAN.md §5.8）。外部の一覧を突き合わせ、登録済みのものに印を付ける
import { mbUrl, type MbReleaseGroup } from "./musicbrainz.ts";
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
export function mergeUniverse(mb: MbReleaseGroup[], wd: WdWork[], registered: Registered[]): UniverseRow[] {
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
    const notes: string[] = [];
    if (w?.date && rg.firstReleaseDate && !sameDate(w.date, rg.firstReleaseDate)) notes.push("初出の日付が違う");
    rows.push({
      title: rg.title,
      kind: mbKind(rg),
      mb: rg,
      wd: w,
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
      registered: regByWd.get(w.qid) ?? (w.mbReleaseGroup ? regByMb.get(w.mbReleaseGroup) ?? null : null),
      notes,
    });
  }
  const dateOf = (r: UniverseRow) => r.mb?.firstReleaseDate ?? r.wd?.date ?? "9999";
  return rows.sort((a, b) => dateOf(a).localeCompare(dateOf(b)) || a.title.localeCompare(b.title, "ja"));
}

const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/([[\]])/g, "\\$1");

export function renderUniverse(rows: UniverseRow[], accessed: string): string {
  const reg = rows.filter((r) => r.registered).length;
  let out = `# 全件の一覧: 松浦の音楽（作品）

PLAN §5.8 の「全件」のうち、MusicBrainz と Wikidata の分。\`pnpm aya-import universe-music\` で作る生成物なので、手で直さない。
アップフロント公式のディスコグラフィと Wikipedia の作品一覧との突き合わせは、まだ入れていない。

- 出典: MusicBrainz（松浦亜弥の名義を含む release group）、Wikidata（演者 P175 が松浦亜弥 Q181844 の項目）。どちらも CC0
- 取得日: ${accessed}
- 件数: ${rows.length}（MusicBrainz ${rows.filter((r) => r.mb).length}、Wikidata ${rows.filter((r) => r.wd).length}、両方 ${rows.filter((r) => r.mb && r.wd).length}）。登録済み ${reg}

| 題名 | 種類 | 初出（MusicBrainz） | 初出（Wikidata） | MusicBrainz | Wikidata | 登録 | 注記 |
|---|---|---|---|---|---|---|---|
`;
  for (const r of rows) {
    out += `| ${cell(r.title)} | ${cell(r.kind)} | ${r.mb?.firstReleaseDate ?? ""} | ${r.wd?.date ?? ""} | ${
      r.mb ? `[${r.mb.mbid.slice(0, 8)}](${mbUrl("release-group", r.mb.mbid)})` : r.wd?.mbReleaseGroup ? `[${r.wd.mbReleaseGroup.slice(0, 8)}](${mbUrl("release-group", r.wd.mbReleaseGroup)})` : ""
    } | ${r.wd ? `[${r.wd.qid}](${wdUrl(r.wd.qid)})` : ""} | ${r.registered ? `\`${r.registered}\`` : ""} | ${r.notes.join("、")} |\n`;
  }
  return out;
}
