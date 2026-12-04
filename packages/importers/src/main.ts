#!/usr/bin/env node
// 外部の一覧からの取り込み（docs/PLAN.md §10.1 の import-musicbrainz の下ごしらえ）
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { loadDataset } from "@aya/schema";
import { MATSUURA_MBID, artistReleaseGroups, releaseGroupReleases } from "./musicbrainz.ts";
import { upfrontDetail, upfrontReleases } from "./upfront.ts";
import { attachWikipedia, mergeUniverse, renderUniverse, type Registered } from "./universe.ts";
import { MATSUURA_QID, performerWorks } from "./wikidata.ts";
import { fetchWikitext, parseWorksList, wpUrl } from "./wikipedia.ts";

const WP_PAGE = "松浦亜弥";
/** 記事「松浦亜弥」の作品の節。節の名前が変わったら直す */
const WP_SECTIONS = [
  "シングル",
  "デジタル・シングル",
  "企画シングル",
  "オリジナル・アルバム",
  "企画アルバム",
  "ベスト・アルバム",
  "ハワイ限定ベスト・アルバム",
  "サウンドトラック",
  "その他参加作品",
  "DVD/VHS（シングル）",
  "DVD/VHS（コンサート）",
  "Blu-ray（コンサート）",
];

const USAGE = `使い方: pnpm aya-import <コマンド> [--refresh]

  universe-music   公式・MusicBrainz・Wikidata・Wikipedia から松浦の作品の全件の一覧を作り、docs/universe/music.md に書く

  upfront-details  公式の松浦のリリースの個別のページをすべて取り（非公開領域のキャッシュに置く）、
                   読めたディスク・曲数と、読めなかったページを表示する。--json で読んだ内容を出す

  --refresh        キャッシュ（非公開領域の cache/importers、AYA_IMPORT_CACHE）を使わずに取り直す`;

const root = join(import.meta.dirname, "../../..");

function today(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
}

async function universeMusic(refresh: boolean): Promise<number> {
  const mb = await artistReleaseGroups(MATSUURA_MBID, { refresh });
  const mbReleases = [];
  for (const rg of mb) mbReleases.push(...(await releaseGroupReleases(rg.mbid, { refresh })));
  const wd = await performerWorks(MATSUURA_QID, { refresh });
  const official = await upfrontReleases("松浦亜弥", 2000, 2100, { refresh });
  const wp = await fetchWikitext(WP_PAGE, { refresh });
  const wpItems = parseWorksList(wp.wikitext, WP_SECTIONS);
  if (wpItems.length === 0) throw new Error("Wikipedia の作品の節を読めなかった（節の名前が変わった可能性）");
  const { entities } = loadDataset(root);
  const registered: Registered[] = entities
    .filter((e) => e.data.type === "release-group")
    .map((e) => {
      const ext = (e.data.external_ids ?? {}) as { musicbrainz?: string | null; wikidata?: string | null };
      return { id: String(e.data.id), musicbrainz: ext.musicbrainz, wikidata: ext.wikidata };
    });
  const rows = attachWikipedia(mergeUniverse(mb, wd, registered, { releases: official, mbReleases }), wpItems);
  const dir = join(root, "docs/universe");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "music.md"), renderUniverse(rows, today(), wpUrl(WP_PAGE, wp.revid)));
  console.log(`docs/universe/music.md: ${rows.length} 件（公式 ${official.length}、MusicBrainz ${mb.length}（盤 ${mbReleases.length}）、Wikidata ${wd.length}、Wikipedia ${wpItems.length}）`);
  return 0;
}

async function upfrontDetails(refresh: boolean, json: boolean): Promise<number> {
  const list = await upfrontReleases("松浦亜弥", 2000, 2100, { refresh });
  const details = [];
  const problems: string[] = [];
  for (const r of list) {
    try {
      const d = await upfrontDetail(r.url, { refresh });
      details.push(d);
      const discs = d.editions.flatMap((e) => e.discs);
      const tracks = discs.flatMap((x) => x.groups.flatMap((g) => g.tracks));
      if (discs.length === 0 || tracks.length === 0) problems.push(`収録内容がない: ${r.title} ${r.url}`);
      if (!d.date) problems.push(`発売日を読めない: ${r.title} ${r.url}`);
      if (!json) console.log(`${d.date ?? "?"} ${d.category}\t${d.title}\t版 ${d.editions.length}、ディスク ${discs.length}、曲 ${tracks.length}`);
    } catch (e) {
      problems.push(String(e));
    }
  }
  if (json) console.log(JSON.stringify(details, null, 2));
  for (const p of problems) console.error(`注意: ${p}`);
  console.error(`${details.length} / ${list.length} 件を読んだ。注意 ${problems.length} 件`);
  return 0;
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { refresh: { type: "boolean" }, json: { type: "boolean" }, help: { type: "boolean" } },
});
const [cmd] = positionals;
if (values.help || !cmd) {
  console.log(USAGE);
  process.exit(cmd ? 0 : 2);
}
switch (cmd) {
  case "universe-music":
    process.exitCode = await universeMusic(values.refresh ?? false);
    break;
  case "upfront-details":
    // process.exit は標準出力の書き出しを待たないので使わない
    process.exitCode = await upfrontDetails(values.refresh ?? false, values.json ?? false);
    break;
  default:
    console.error(`未知のコマンド: ${cmd}\n\n${USAGE}`);
    process.exit(2);
}
