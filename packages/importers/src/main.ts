#!/usr/bin/env node
// 外部の一覧からの取り込み（docs/PLAN.md §10.1 の import-musicbrainz の下ごしらえ）
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { loadDataset, parseEntityText, validateDataset } from "@aya/schema";
import { Existing, applyTrackUpdate, mbForCatalogs, planRelease } from "./release-import.ts";
import { writeEntity } from "./write.ts";
import { archiveSources } from "./archive-run.ts";
import { MATSUURA_MBID, artistReleaseGroups, releaseGroupReleases, releaseGroupsByCatalog, trackArtistReleases } from "./musicbrainz.ts";
import { upfrontDetail, upfrontReleases } from "./upfront.ts";
import { attachRegistered, attachWikipedia, creditHasName, mergeUniverse, renderParticipations, renderUniverse, renderUnits, type Registered, type UnitUniverse } from "./universe.ts";
import { MATSUURA_QID, performerWorks } from "./wikidata.ts";
import { fetchWikitext, parseWorksList, wpUrl } from "./wikipedia.ts";
import { venuesWikidata } from "./venues.ts";
import { cdxList, fetchSnapshot, groupPages, renderWaybackList, snapshotUrl, sourcePageKeys } from "./wayback.ts";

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

  universe-units   松浦が加わったユニット（data/groups の members）の作品の全件の一覧を、公式と MusicBrainz から作り、
                   docs/universe/units.md に書く（D-053）

  universe-participations
                   名義に松浦もユニットもない作品（V.A. など）で松浦が歌うか出るものの全件の一覧を、公式の個別のページと
                   MusicBrainz から作り、docs/universe/participations.md に書く（D-054）

  release-all [--dry-run] [--only <題名の一部|品番>]
                   公式の松浦のリリースをすべて（または --only で絞って）発売日の順に取り込む

  upfront-details  公式の松浦のリリースの個別のページをすべて取り（非公開領域のキャッシュに置く）、
                   読めたディスク・曲数と、読めなかったページを表示する。--json で読んだ内容を出す

  release <公式の番号|URL> [--dry-run] [--works <題名>,<題名>]
                   公式の個別のページ（https://up-front-works.jp/release/<番号>/）から、作品・盤・音源・楽曲・出典を
                   data/ に作る。既にある実体は上書きせず参照する。書いた後に aya validate と同じ検査をする。
                   松浦が歌っていない曲はトラックの曲名だけにする。--works に挙げた曲は、松浦が歌っていなくても
                   楽曲と音源まで作る（公演で歌われた他の歌手の曲。PLAN §5.3）

  archive-sources [--limit 件数] [--write] [--max-minutes 分]
                   出典の非公開の写しと Wayback の保存を作る（PLAN §6.2）。--write で data/sources/ の
                   wayback と private_copy を、1 件の結果が出るたびに書き換える（止めても次の実行で続きから）。
                   Wayback は CDX で取得日の前後の保存をまとめて探し、なければ SPN2 に頼む（依頼は完了を待たずに出す）。
                   --max-minutes（既定 60）を過ぎたら新しい依頼を出さない。結果の要約を JSON で出す。
                   SPN2 のキーは ~/.config/matsuura-aya/archive-org-s3（1 行で <access>:<secret>、mode 600）。なければ認証なし

  wayback-list <名前> <前方一致> [--match 正規表現]
                   Wayback の保存ページを CDX で一覧にし、出典で処理済みかを付けて docs/universe/wayback/<名前>.md に書く
                   （例: wayback-list tsunku tsunku.net/ --match 'matsuura|Artist_ID'）

  wayback-fetch <前方一致> [--match 正規表現] [--grep 正規表現] [--limit 件数] [--versions] [--json]
                   当たるページのいちばん新しい保存（--versions では中身の違う版をすべて）を取り（非公開領域のキャッシュに置く）、題名と、--grep に当たる箇所を出す

  --refresh        キャッシュ（非公開領域の cache/importers、AYA_IMPORT_CACHE）を使わずに取り直す
  venues-wikidata [--write] [--json]
                   data/venues の会場を Wikidata と照らし、名前（name.ja・aliases）が日本の項目のラベルか別名と
                   ちょうど同じで、項目が 1 つに決まる会場に、Wikidata の ID・緯度経度・収容人数・所在地（と空なら
                   都道府県）を書き、出典 sources/wikidata-q… を作る（D-002、D-074）。決まらない会場は一覧に出すだけ
`;

// AYA_ROOT で別の作業コピー（runner の一時的な worktree など）を対象にできる
const root = process.env.AYA_ROOT ?? join(import.meta.dirname, "../../..");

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
  const registered = registeredReleaseGroups();
  const rows = attachRegistered(attachWikipedia(mergeUniverse(mb, wd, registered, { releases: official, mbReleases }), wpItems), registered);
  const dir = join(root, "docs/universe");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "music.md"), renderUniverse(rows, today(), wpUrl(WP_PAGE, wp.revid)));
  console.log(`docs/universe/music.md: ${rows.length} 件（公式 ${official.length}、MusicBrainz ${mb.length}（盤 ${mbReleases.length}）、Wikidata ${wd.length}、Wikipedia ${wpItems.length}）`);
  return 0;
}

/** 登録済みの作品（全件の一覧の「登録」の列に使う） */
function registeredReleaseGroups(): Registered[] {
  const { entities } = loadDataset(root);
  const catalogsOf = new Map<string, string[]>();
  for (const e of entities) {
    if (e.data.type !== "release" || typeof e.data.catalog_number !== "string") continue;
    const g = String(e.data.release_group);
    catalogsOf.set(g, [...(catalogsOf.get(g) ?? []), e.data.catalog_number]);
  }
  return entities
    .filter((e) => e.data.type === "release-group")
    .map((e) => {
      const ext = (e.data.external_ids ?? {}) as { musicbrainz?: string | null; wikidata?: string | null };
      const name = (e.data.name as { ja?: string } | undefined)?.ja ?? null;
      const date = typeof e.data.first_release_date === "string" ? e.data.first_release_date : null;
      return { id: String(e.data.id), musicbrainz: ext.musicbrainz, wikidata: ext.wikidata, catalogs: catalogsOf.get(String(e.data.id)) ?? [], name, date };
    });
}

/** 名義に松浦もユニットもない作品のうち、松浦が歌うか出るものの全件の一覧（D-054） */
async function universeParticipations(refresh: boolean): Promise<number> {
  const { entities } = loadDataset(root);
  const existing = new Existing(entities);
  const unitNames = entities
    .filter((e) => e.data.type === "group" && ((e.data.members ?? []) as { person?: string }[]).some((m) => m.person === "people/matsuura-aya"))
    .map((e) => (e.data.name as { ja: string }).ja);
  // 松浦かユニットの名義の作品は music.md と units.md にある。ここではそれ以外の名義の作品をすべて個別のページで確かめる
  // （V.A. だけでなく、モーニング娘。のライブの映像に松浦が出るものもある）
  const all = await upfrontReleases("", 2000, 2100, { refresh });
  const targets = all.filter((r) => !r.releaseName.includes("松浦亜弥") && !unitNames.some((n) => creditHasName(r.releaseName, n)));
  const hits = [];
  for (const r of targets) {
    const d = await upfrontDetail(r.url, { refresh });
    const names = d.editions.flatMap((e) => e.discs.flatMap((di) => di.groups.flatMap((g) => g.tracks.flatMap((t) => t.credits.filter((c) => c.label === "歌" || c.label === "出演").map((c) => c.value)))));
    if (names.some((n) => existing.singsWithMatsuura(n)) || JSON.stringify(d).includes("松浦亜弥")) hits.push(r);
  }
  const { groups, releases } = await trackArtistReleases(MATSUURA_MBID, { refresh });
  const registered = registeredReleaseGroups();
  const rows = attachRegistered(mergeUniverse(groups, [], registered, { releases: hits, mbReleases: releases }), registered);
  const dir = join(root, "docs/universe");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "participations.md"), renderParticipations(rows, today(), targets.length));
  console.log(`docs/universe/participations.md: 公式 ${hits.length}（${targets.length} 件を確かめた）、MusicBrainz ${groups.length}、${rows.length} 件（登録済み ${rows.filter((r) => r.registered).length}）`);
  return 0;
}

/** 松浦が加わったユニットの作品の全件の一覧（D-053） */
async function universeUnits(refresh: boolean): Promise<number> {
  const groups = loadDataset(root).entities.filter(
    (e) => e.data.type === "group" && ((e.data.members ?? []) as { person?: string }[]).some((m) => m.person === "people/matsuura-aya"),
  );
  const registered = registeredReleaseGroups();
  const units: UnitUniverse[] = [];
  for (const g of groups) {
    const name = (g.data.name as { ja: string }).ja;
    const mbid = (g.data.external_ids as { musicbrainz?: string | null } | null | undefined)?.musicbrainz;
    const mb = mbid ? await artistReleaseGroups(mbid, { refresh }) : [];
    const mbReleases = [];
    for (const rg of mb) mbReleases.push(...(await releaseGroupReleases(rg.mbid, { refresh })));
    // 一覧の絞り込みは部分一致なので、名義を区切った名前で確かめる（「ハロー！プロジェクト モベキマス」を除く）
    const official = (await upfrontReleases(name, 2000, 2100, { refresh })).filter((r) => creditHasName(r.releaseName, name));
    units.push({ id: String(g.data.id), name, rows: attachRegistered(mergeUniverse(mb, [], registered, { releases: official, mbReleases }), registered) });
    console.log(`${name}: 公式 ${official.length}、MusicBrainz ${mb.length}`);
  }
  units.sort((a, b) => a.name.localeCompare(b.name, "ja"));
  const dir = join(root, "docs/universe");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "units.md"), renderUnits(units, today()));
  const n = units.flatMap((u) => u.rows);
  console.log(`docs/universe/units.md: ${units.length} ユニット、${n.length} 件（登録済み ${n.filter((r) => r.registered).length}）`);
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

async function importRelease(arg: string | undefined, refresh: boolean, dryRun: boolean, extraWorks: string[] = []): Promise<number> {
  if (!arg) {
    console.error("aya-import release <公式の番号|URL>");
    return 2;
  }
  const url = /^\d+$/.test(arg) ? `https://up-front-works.jp/release/${arg}/` : arg;
  if (!/^https:\/\/up-front-works\.jp\/release\/\d+\/$/.test(url)) {
    console.error(`公式の個別のページの URL ではない: ${url}`);
    return 2;
  }
  const ufw = await upfrontDetail(url, { refresh });
  const catalogs = [...ufw.editions.flatMap((e) => e.discs.map((d) => d.catalog)), ...ufw.headCatalogs];
  const groups = await artistReleaseGroups(MATSUURA_MBID, { refresh });
  let mb = await mbForCatalogs(groups, catalogs, { refresh });
  // 松浦の名義でない盤（他の歌手の楽曲を取り込むとき）は、品番で MusicBrainz の作品を探す
  if (!mb.group) mb = await mbForCatalogs(await releaseGroupsByCatalog(catalogs, { refresh }), catalogs, { refresh });
  const { entities } = loadDataset(root);
  const plan = planRelease({
    ufw,
    mbGroup: mb.group,
    mbReleases: mb.releases,
    mbLatin: mb.latin,
    existing: new Existing(entities),
    today: today(),
    extraWorks,
  });
  for (const r of plan.reuse) console.log(`参照: ${r.id}（${r.why}）`);
  for (const c of plan.create) console.log(`${dryRun ? "作る予定" : "作る"}: data/${c.id}.md`);
  for (const u of plan.trackUpdates) console.log(`${dryRun ? "差し替える予定" : "差し替える"}: data/${u.release}.md の ${u.disc ? `${u.disc}-` : ""}${u.no}（${u.title}）→ ${u.recording}`);
  for (const w of plan.warnings) console.error(`注意: ${w}`);
  if (dryRun) return 0;
  // 登録済みの盤のトラックの差し替え（--works）
  const updated = new Map<string, string>();
  for (const u of plan.trackUpdates) {
    const file = join(root, "data", `${u.release}.md`);
    const next = applyTrackUpdate(updated.get(file) ?? readFileSync(file, "utf8"), u, today());
    if (next) updated.set(file, next);
    else console.error(`注意: data/${u.release}.md に ${u.no} 番の曲名だけのトラックが見つからない`);
  }
  // 書く前に、既存のデータと合わせて検査する
  const changed = new Set([...updated.keys()].map((f) => f.slice(root.length + 1)));
  const after = [
    ...entities.filter((e) => !changed.has(e.file)),
    ...[...updated].map(([f, text]) => ({ file: f.slice(root.length + 1), data: parseOrThrow(text) })),
    ...plan.create.map((c) => ({ file: `data/${c.id}.md`, data: c.data })),
  ];
  const errors = validateDataset(after).issues.filter((i) => i.level === "error");
  if (errors.length > 0) {
    for (const e of errors) console.error(`誤り: ${e.file}: ${e.message}`);
    console.error("検査に通らないので、書かなかった");
    return 1;
  }
  for (const c of plan.create) writeEntity(root, c.id, c.data);
  for (const [f, text] of updated) writeFileSync(f, text);
  console.log(`${plan.create.length} 件を書き、${updated.size} 件の盤のトラックを差し替えた`);
  return 0;
}

function parseOrThrow(text: string): Record<string, unknown> {
  const parsed = parseEntityText(text);
  if ("error" in parsed) throw new Error(parsed.error);
  return parsed.data;
}

/** 公式の松浦のリリースをすべて、発売日の順に計画する。--dry-run なら書かずに、作るもの・止まったもの・注意を数える */
async function importAll(refresh: boolean, dryRun: boolean, filter: string | undefined): Promise<number> {
  const list = (await upfrontReleases("松浦亜弥", 2000, 2100, { refresh }))
    .filter((r) => !filter || r.title.includes(filter) || r.catalogNos.includes(filter))
    .sort((a, b) => (a.date ?? "").localeCompare(b.date ?? "") || a.id - b.id);
  const groups = await artistReleaseGroups(MATSUURA_MBID, { refresh });
  const { entities } = loadDataset(root);
  const existing = new Existing(entities);
  const created: { id: string; data: Record<string, unknown> }[] = [];
  const failed: string[] = [];
  const warnings: string[] = [];
  for (const r of list) {
    try {
      const ufw = await upfrontDetail(r.url, { refresh });
      const catalogs = [...ufw.editions.flatMap((e) => e.discs.map((d) => d.catalog)), ...ufw.headCatalogs, ...r.catalogNos];
      const mb = await mbForCatalogs(groups, catalogs, { refresh });
      const plan = planRelease({ ufw, mbGroup: mb.group, mbReleases: mb.releases, mbLatin: mb.latin, existing, today: today(), listCatalogs: r.catalogNos });
      created.push(...plan.create);
      for (const w of plan.warnings) warnings.push(`${r.title}（${r.catalogNos[0] ?? r.id}）: ${w}`);
      console.log(`${r.date} ${r.title}: 作る ${plan.create.length}、参照 ${plan.reuse.length}、注意 ${plan.warnings.length}`);
    } catch (e) {
      failed.push(`${r.date} ${r.title}（${r.catalogNos[0] ?? r.id}）: ${(e as Error).message}`);
    }
  }
  const byDir = new Map<string, number>();
  for (const c of created) byDir.set(c.id.split("/")[0]!, (byDir.get(c.id.split("/")[0]!) ?? 0) + 1);
  console.log(`\n作る: ${[...byDir].map(([d, n]) => `${d} ${n}`).join("、")}`);
  for (const f of failed) console.log(`止まった: ${f}`);
  for (const w of warnings) console.log(`注意: ${w}`);
  console.log(`止まった ${failed.length} 件、注意 ${warnings.length} 件`);
  if (dryRun) return 0;
  const errors = validateDataset([...entities, ...created.map((c) => ({ file: `data/${c.id}.md`, data: c.data }))]).issues.filter((i) => i.level === "error");
  if (errors.length > 0) {
    for (const e of errors.slice(0, 50)) console.error(`誤り: ${e.file}: ${e.message}`);
    console.error(`誤り ${errors.length} 件。検査に通らないので、書かなかった`);
    return 1;
  }
  for (const c of created) writeEntity(root, c.id, c.data);
  console.log(`${created.length} 件を書いた`);
  return 0;
}

async function waybackList(name: string | undefined, prefix: string | undefined, match: string | undefined, refresh: boolean): Promise<number> {
  if (!name || !/^[a-z0-9-]+$/.test(name) || !prefix) {
    console.error("使い方: wayback-list <名前（英小文字・数字・-）> <前方一致> [--match 正規表現]");
    return 2;
  }
  const pages = groupPages(await cdxList(prefix, { refresh }), match ? new RegExp(match, "i") : undefined);
  const used = new Map<string, string[]>();
  for (const e of loadDataset(root).entities) {
    if (e.data.type !== "source") continue;
    for (const k of sourcePageKeys(e.data.url as string | null, e.data.wayback as string | null)) used.set(k, [...(used.get(k) ?? []), String(e.data.id)]);
  }
  const dir = join(root, "docs", "universe", "wayback");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${name}.md`), renderWaybackList(name, prefix, match, pages, used, today()));
  console.log(`docs/universe/wayback/${name}.md: ${pages.length} ページ（処理済み ${pages.filter((p) => used.has(p.key)).length}）`);
  return 0;
}

const plain = (html: string) =>
  html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

async function waybackFetch(prefix: string | undefined, match: string | undefined, grep: string | undefined, limit: number, json: boolean, versions: boolean, refresh: boolean): Promise<number> {
  if (!prefix) {
    console.error("使い方: wayback-fetch <前方一致> [--match 正規表現] [--grep 正規表現] [--limit 件数] [--json]");
    return 2;
  }
  const pages = groupPages(await cdxList(prefix, { refresh }), match ? new RegExp(match, "i") : undefined);
  // --versions では中身の違う版をすべて、そうでなければいちばん新しい保存だけを取る
  const captures = pages.flatMap((p) => (versions ? p.versions : [{ timestamp: p.last, original: p.original }]).map((c) => ({ ...c, key: p.key }))).slice(0, limit);
  const re = grep ? new RegExp(grep, "g") : null;
  const out = [];
  for (const p of captures) {
    try {
      const html = await fetchSnapshot(p, { refresh });
      const text = plain(html);
      const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1]?.trim() ?? "";
      const hits = re ? [...text.matchAll(re)].map((m) => text.slice(Math.max(0, m.index! - 60), m.index! + 140)) : [];
      if (re && hits.length === 0) continue;
      out.push({ page: p.key, snapshot: snapshotUrl(p.timestamp, p.original), title, length: text.length, hits: hits.slice(0, 5), ...(json ? { text } : {}) });
    } catch (e) {
      out.push({ page: p.key, snapshot: snapshotUrl(p.timestamp, p.original), error: (e as Error).message });
    }
  }
  console.log(json ? JSON.stringify(out, null, 2) : out.map((o) => `${o.page}\t${"error" in o ? o.error : `${o.title}（${o.length} 字）${o.hits.map((h) => `\n  … ${h}`).join("")}`}`).join("\n"));
  return 0;
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { refresh: { type: "boolean" }, json: { type: "boolean" }, "dry-run": { type: "boolean" }, only: { type: "string" }, help: { type: "boolean" }, limit: { type: "string", default: "10" }, write: { type: "boolean" }, match: { type: "string" }, grep: { type: "string" }, versions: { type: "boolean" }, "max-minutes": { type: "string" }, works: { type: "string" } },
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
  case "universe-participations":
    process.exitCode = await universeParticipations(values.refresh ?? false);
    break;
  case "universe-units":
    process.exitCode = await universeUnits(values.refresh ?? false);
    break;
  case "release":
    process.exitCode = await importRelease(positionals[1], values.refresh ?? false, values["dry-run"] ?? false, values.works?.split(",").map((s) => s.trim()).filter(Boolean));
    break;
  case "release-all":
    process.exitCode = await importAll(values.refresh ?? false, values["dry-run"] ?? false, values.only);
    break;
  case "upfront-details":
    // process.exit は標準出力の書き出しを待たないので使わない
    process.exitCode = await upfrontDetails(values.refresh ?? false, values.json ?? false);
    break;
  case "archive-sources":
    process.exitCode = await archiveSources(root, { limit: Number(values.limit), write: values.write ?? false, today: today(), maxMinutes: Number(values["max-minutes"] ?? 60) });
    break;
  case "wayback-list":
    process.exitCode = await waybackList(positionals[1], positionals[2], values.match, values.refresh ?? false);
    break;
  case "venues-wikidata": {
    const res = await venuesWikidata(root, { write: values.write ?? false, today: today(), refresh: values.refresh ?? false });
    if (values.json) console.log(JSON.stringify(res, null, 2));
    else {
      for (const r of res) console.log(`${r.status}\t${r.id}\t${r.name}\t${r.qids.join(",")}`);
      const count = (s: string) => res.filter((r) => r.status === s).length;
      console.log(`決まった ${count("matched")}、複数 ${count("ambiguous")}、なし ${count("none")}、済み ${count("skipped")}${values.write ? "（書き込んだ）" : "（--write で書き込む）"}`);
    }
    break;
  }
  case "wayback-fetch":
    process.exitCode = await waybackFetch(positionals[1], values.match, values.grep, Number(values.limit), values.json ?? false, values.versions ?? false, values.refresh ?? false);
    break;
  default:
    console.error(`未知のコマンド: ${cmd}\n\n${USAGE}`);
    process.exit(2);
}
