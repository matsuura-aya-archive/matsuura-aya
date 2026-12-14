// 検索の索引（#172。D-081、ADR 0007、docs/research/web/02-data-and-search.md §4）。
// ページの HTML ではなく、実体ごとの検索用の記録を Pagefind の addCustomRecord で入れる。
// Pagefind は読みを扱わないので、読み（ひらがなとカタカナ）、ローマ字の揺れ、英語名、別表記を本文に足す。
// 種類（楽曲、作品、公演など）は filters の「種類」にして、節ごとに絞り込めるようにする
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import * as pagefind from "pagefind";
import { all, byId, entities, str, sung, sungGroup, type D } from "./data.ts";
import { recordingsOfWork, TYPE_LABEL } from "./entity.ts";
import { dot, href, KIND_RG, nameJa, PERF_KIND, titleOf, whereOf } from "./html.ts";

/** カタカナ⇔ひらがな */
const toHira = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const toKata = (s: string) => s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

/** ローマ字の揺れ（長音、大文字小文字、空白、記号） */
export function romajiVariants(r: string): string[] {
  const base = r.normalize("NFKC").toLowerCase();
  const out = new Set<string>([base]);
  const add = (s: string) => out.add(s);
  add(base.replace(/[^a-z0-9]+/g, " ").trim());
  add(base.replace(/[^a-z0-9]+/g, ""));
  const macron = base.replace(/ō/g, "ou").replace(/ū/g, "uu").replace(/ā/g, "aa");
  add(macron);
  add(base.replace(/[ōū]/g, (c) => (c === "ō" ? "o" : "u")));
  add(macron.replace(/ou/g, "o").replace(/uu/g, "u"));
  add(macron.replace(/ou/g, "oh"));
  return [...out].filter(Boolean);
}

/** 検索のための読み・ローマ字・英語名・別表記 */
function readings(d: D): string[] {
  const name = (d.name as D | null | undefined) ?? {};
  const out: string[] = [];
  for (const s of [name.ja, ...((d.aliases as string[] | undefined) ?? [])].filter(Boolean)) out.push(String(s).normalize("NFKC"));
  if (name.kana) out.push(toHira(String(name.kana)), toKata(String(name.kana)));
  if (name.romaji) out.push(...romajiVariants(String(name.romaji)));
  if (name.en) out.push(...romajiVariants(String(name.en)));
  return out;
}

/** 楽曲は読みを持たないことが多いので、音源の読みを借りる */
function workReadings(d: D): string[] {
  return (recordingsOfWork.get(str(d.id)) ?? []).flatMap((r) => readings({ name: { kana: r.name?.kana, romaji: r.name?.romaji, en: r.name?.en } }));
}

/** 本文に足す、種類ごとの短い説明（日付、名義、会場など） */
function details(d: D): string[] {
  switch (d.type) {
    case "release-group":
      return [KIND_RG[str(d.kind)] ?? "", str(d.artist_credit?.text), str(d.first_release_date)];
    case "release":
      return [str(d.edition), str(d.catalog_number), str(d.release_date), nameJa(byId.get(str(d.release_group))?.data)];
    case "work":
      return ((d.credits as D[] | undefined) ?? []).map((c) => str(c.as ?? nameJa(byId.get(str(c.ref))?.data)));
    case "recording":
      return [str(d.artist_credit?.text), str(d.version_label)];
    case "performance":
      return [str(d.date), whereOf(d), PERF_KIND[str(d.kind)] ?? "", ...((d.setlist as D[] | undefined) ?? []).map((s) => (s.work ? nameJa(byId.get(str(s.work))?.data) : str(s.title)))];
    case "milestone":
      return [str(d.date), str(d.description)];
    case "distribution":
      return [str(d.date), str(d.platform), str(d.description)];
    case "source":
      return [str(d.publisher), str(d.published)];
    case "venue":
      return [str(d.prefecture), str(d.address)];
    default:
      return [str(d.relation_to_matsuura)];
  }
}

/** 一覧に出さない実体（D-077、D-092）は、検索では下げずに印だけ付ける */
const listed = (d: D) => (d.type === "work" ? sung.has(str(d.id)) : d.type === "release-group" ? sungGroup(d) : true);

function countFiles(dir: string): number {
  let n = 0;
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    n += statSync(p).isDirectory() ? countFiles(p) : 1;
  }
  return n;
}

/** 静的ファイルの上限（Cloudflare Workers の無料枠。ADR 0007）。この手前で知らせる */
const FILE_LIMIT = 20000;
const FILE_WARN = 18000;

/** ビルドの後に、出力のフォルダに pagefind/ を書く */
export async function buildSearchIndex(outDir: string, log: (s: string) => void = console.log): Promise<void> {
  const { index, errors } = await pagefind.createIndex({ forceLanguage: "ja" });
  if (!index) throw new Error(`Pagefind の索引を作れない: ${errors.join("; ")}`);
  let n = 0;
  for (const e of entities) {
    const d = e.data as D;
    const type = str(d.type);
    const label = TYPE_LABEL[type] ?? type;
    const title = type === "performance" ? `${titleOf(d)}（${dot(d.date)}）` : titleOf(d);
    const names = [...new Set([title, ...readings(d), ...(type === "work" ? workReadings(d) : [])])];
    // 楽曲と作品は、名前を 2 回入れて音源や盤より上に出す（Pagefind の custom record は重みを持てない）
    const main = type === "work" || type === "release-group" ? [...names, ...names] : names;
    const content = [...main, ...details(d), label].filter(Boolean).join(" ");
    const date = str(d.first_release_date ?? d.release_date ?? d.date ?? d.published);
    const r = await index.addCustomRecord({
      url: href(str(d.id)),
      content,
      language: "ja",
      meta: { title, type: label, date: dot(date.replace(/^\[|\?$/g, "").split("..")[0]), ...(listed(d) ? {} : { other: "1" }) },
      filters: { 種類: [label] },
      sort: { date: date.replace(/^\[/, "") || "9999" },
    });
    if (r.errors.length) throw new Error(`Pagefind に ${str(d.id)} を入れられない: ${r.errors.join("; ")}`);
    n++;
  }
  const w = await index.writeFiles({ outputPath: join(outDir, "pagefind") });
  if (w.errors.length) throw new Error(`Pagefind の索引を書けない: ${w.errors.join("; ")}`);
  await pagefind.close();
  const files = countFiles(outDir);
  log(`検索の索引: ${n} 件（${all("work").length} 楽曲を含む）。出力の静的ファイル ${files} 個`);
  if (files >= FILE_WARN) log(`注意: 静的ファイルが ${files} 個で、上限の ${FILE_LIMIT} 個に近い。件数の多い種類を動的に移すことを検討する（ADR 0007）`);
}
