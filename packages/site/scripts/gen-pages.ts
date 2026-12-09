// 一覧・年表・このサイトについて・網羅率の Markdown を作る（生成物。src/content/docs/ は手で編集しない）。
// Web の作り直し（ADR 0007）のつなぎ。src/pages/[...slug].astro が当時風の枠に入れて出す。
// 実体のページは src/pages/ で作る（#169）。ここに残るページは #170・#171 で移し、このファイルは消す
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  ENTITY_TYPES,
  UNIVERSE_FILES,
  computeCoverage,
  renderCoverage,
  loadDataset,
  validateDataset,
  worksSungByMatsuura,
  type EntityFile,
  type EntityStatus,
} from "@aya/schema";
import { pathOfId, urlDir, withBase } from "../src/lib/urls.ts";

const root = join(import.meta.dirname, "../../..");
const outDir = join(import.meta.dirname, "../src/content/docs");

const TYPE_LABEL: Record<string, string> = {
  person: "人物",
  group: "グループ",
  organization: "組織",
  work: "楽曲",
  recording: "音源",
  "release-group": "作品",
  release: "盤",
  tour: "ツアー",
  performance: "公演",
  venue: "会場",
  production: "制作物",
  appearance: "出演",
  publication: "出版物",
  feature: "掲載",
  award: "受賞",
  milestone: "マイルストーン",
  quote: "発言",
  "cultural-reference": "文化的影響",
  news: "ニュース",
  source: "出典",
};
const ENTITY_STATE_LABEL: Record<EntityStatus["state"], string> = {
  verified: "全項目が確認済み",
  partial: "一部が未確認",
  unverified: "未確認",
};

// リポジトリ（運営者の表示、履歴、Issue へのリンク。PLAN §9.1）
const REPO = "https://github.com/matsuura-aya-archive/matsuura-aya";
const ORG = "matsuura-aya-archive";
const OPERATOR = "matsuura-aya-archive";
// Issue のフォーム（.github/ISSUE_TEMPLATE/ の名前と、対象の欄の id。#79 と合わせる）
const ISSUE_FORM = { info: "info.yml", correction: "correction.yml", targetField: "target" };

// プレビューでは、ブランチから取り出した data/ を AYA_DATA_ROOT で指す（ops/vm-lab/aya-preview）
const { entities, errors } = loadDataset(process.env.AYA_DATA_ROOT ?? root);
const { statuses, dataset, issues } = validateDataset(entities, errors);
const errorCount = issues.filter((i) => i.level === "error").length;
if (errorCount > 0) console.warn(`注意: aya validate の誤りが ${errorCount} 件ある。ページは作るが、表示が欠ける場合がある`);

function str(v: unknown): string {
  return v === null || v === undefined ? "" : String(v);
}

/** 題名に使う短い文。最初の文だけにし、長ければ切って「…」を付ける */
function shortText(v: unknown, max = 60): string {
  const first = str(v).split("。")[0]!;
  return first.length > max ? `${first.slice(0, max - 1)}…` : first;
}

/** 一覧や参照元で、同じ題名の盤を見分けられるようにする */
function listTitle(e: EntityFile): string {
  if (e.data.type !== "release") return titleOf(e);
  const tag = str(e.data.catalog_number) || valueLabel("format", e.data.format);
  return tag ? `${titleOf(e)}（${tag}）` : titleOf(e);
}

/** ページの題名 */
function titleOf(e: EntityFile): string {
  const d = e.data;
  const name = (d.name as { ja?: string } | null | undefined)?.ja;
  if (name) return name;
  if (typeof d.title === "string") return d.title;
  const refTitle = (id: unknown) => (typeof id === "string" && dataset.byId.has(id) ? titleOf(dataset.byId.get(id)!) : "");
  switch (d.type) {
    case "performance":
      return [fmtDate(d.date), refTitle(d.tour) || refTitle(d.production), refTitle(d.venue)].filter(Boolean).join(" ");
    case "appearance":
      return `${refTitle(d.production)} ${fmtDate(d.date)}${d.episode ? ` ${str(d.episode)}` : ""}`;
    case "feature":
      return `${refTitle(d.publication)} ${str(d.kind)}`;
    case "quote":
    case "news":
      return `${fmtDate(d.date)} ${shortText(d.summary)}`.trim();
    case "milestone":
      return `${fmtDate(d.date)} ${shortText(d.description)}`;
    default:
      return String(d.id);
  }
}

// URL は読者向けの名前（D-081。src/lib/urls.ts）。プレビューはブランチごとのパスで配信するので base を付ける
const link = withBase;
const href = (id: string) => withBase(pathOfId(id));
const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ").replace(/([[\]])/g, "\\$1");
const VALUE_LABEL: Record<string, Record<string, string>> = {
  kind: {
    single: "シングル", album: "アルバム", video: "映像作品", "tv-program": "テレビ番組", "radio-program": "ラジオ番組",
    drama: "ドラマ", film: "映画", stage: "舞台", cm: "CM", web: "Web", concert: "コンサート", tv: "テレビ", radio: "ラジオ",
    event: "イベント", festival: "フェス", fanclub: "ファンクラブ", solo: "単独", joint: "合同", "dinner-show": "ディナーショー",
    agency: "事務所", label: "レーベル", "production-company": "制作会社", broadcaster: "放送局", publisher: "出版社",
    career: "経歴", release: "発売", performance: "公演", personal: "私生活", group: "グループ", unit: "ユニット",
    shuffle: "シャッフルユニット", project: "プロジェクト", other: "その他",
  },
  format: { cd: "CD", "cd+dvd": "CD+DVD", "cd+blu-ray": "CD+Blu-ray", dvd: "DVD", "blu-ray": "Blu-ray", vhs: "VHS", cassette: "カセット", vinyl: "レコード", digital: "配信", other: "その他" },
  section: { opening: "オープニング", main: "本編", encore: "アンコール", "double-encore": "ダブルアンコール", medley: "メドレー", other: "その他" },
  role: {
    lyricist: "作詞", composer: "作曲", arranger: "編曲", producer: "プロデュース", director: "監督", performer: "演奏",
    chorus: "コーラス", programming: "プログラミング", "recording-engineer": "録音", "mixing-engineer": "ミックス",
    choreographer: "振付", other: "その他", management: "事務所", label: "レーベル",
  },
  setlist_basis: { complete: "実際の公演の曲順", video: "映像作品の章の順（抜けや入れ替えがありうる）" },
  version: { original: "オリジナル", instrumental: "インスト" },
  tax: { included: "税込", excluded: "税抜", unknown: "税込・税抜の別は不明" },
  day: { mon: "月", tue: "火", wed: "水", thu: "木", fri: "金", sat: "土", sun: "日" },
};
const valueLabel = (field: string, v: unknown) => VALUE_LABEL[field]?.[str(v)] ?? str(v);

/** 日付（STYLE §3）を読める形にする */
function fmtDate(v: unknown): string {
  const s = str(v);
  const one = /^\[(.+)\.\.(.+)\]$/.exec(s);
  if (one) return `${one[1]} から ${one[2]} の間`;
  const range = s.split("/");
  if (range.length === 2) return `${range[0] === ".." ? "" : range[0]}〜${range[1] === ".." ? "" : range[1]}`;
  return s.endsWith("?") ? `${s.slice(0, -1)}（不確実）` : s;
}

function renderArtistCredit(o: Record<string, unknown>): string {
  const parts = (o.parts as Record<string, unknown>[] | undefined) ?? [];
  if (parts.length === 0) return cell(str(o.text));
  return parts.map((p) => `${p.ref ? `[${cell(str(p.as))}](${href(str(p.ref))})` : cell(str(p.as))}${str(p.join)}`).join("");
}

function frontmatter(title: string, extra: Record<string, unknown> = {}): string {
  const fm = { title, ...extra };
  return `---\n${Object.entries(fm)
    .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
    .join("\n")}\n---\n\n`;
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

// 一覧のページだけを作る（実体のページは src/pages/[dir]/[slug].astro。作品の一覧は src/pages/discography/）
const sungWorks = worksSungByMatsuura(entities);
for (const type of ENTITY_TYPES) {
  if (type === "release-group") continue;
  const dir = urlDir(type);
  const all = entities.filter((e) => e.data.type === type).sort((a, b) => listTitle(a).localeCompare(listTitle(b), "ja"));
  if (all.length === 0) continue;
  // 楽曲の一覧には、松浦が歌った楽曲だけを載せる。ほかの楽曲のページは作り、公演や盤のページからたどれる（D-077）
  const list = type === "work" ? all.filter((e) => sungWorks.has(String(e.data.id))) : all;
  mkdirSync(join(outDir, dir), { recursive: true });
  let index = frontmatter(TYPE_LABEL[type]!);
  index += "| 名前 | 確認状態 |\n|---|---|\n";
  for (const e of list) {
    const s = statuses.get(String(e.data.id));
    index += `| [${cell(listTitle(e))}](${href(String(e.data.id))}) | ${s ? ENTITY_STATE_LABEL[s.state] : ""} |\n`;
  }
  writeFileSync(join(outDir, dir, "index.md"), index);
}

// ---- 年表とディスコグラフィ（docs/PLAN.md §9.1） ----

/** 並べるための日付。`[A..B]` や範囲は先頭の日付で並べる */
function dateKey(v: unknown): string {
  return /\d{4}(-\d{2}){0,2}/.exec(str(v))?.[0] ?? "";
}
const byDate = (a: { key: string; id: string }, b: { key: string; id: string }) => a.key.localeCompare(b.key) || a.id.localeCompare(b.id);
const statusMark = (id: string) => (statuses.get(id)?.state === "verified" || !statuses.has(id) ? "" : " **（一部が未確認）**");

{
  type Row = { key: string; id: string; date: string; kind: string; text: string };
  const rows: Row[] = [];
  for (const e of entities) {
    const d = e.data;
    const id = String(d.id);
    if (d.type === "milestone") {
      rows.push({ key: dateKey(d.date), id, date: fmtDate(d.date), kind: valueLabel("kind", d.kind), text: `[${cell(str(d.description))}](${href(id)})${statusMark(id)}` });
    } else if (d.type === "release-group" && d.first_release_date) {
      const own = ((d.artist_credit as { parts?: { ref?: string }[] } | undefined)?.parts ?? []).some((p) => p.ref === "people/matsuura-aya");
      rows.push({
        key: dateKey(d.first_release_date), id, date: fmtDate(d.first_release_date), kind: own ? "発売" : "共演・参加",
        text: `${valueLabel("kind", d.kind)}「[${cell(titleOf(e))}](${href(id)})」${own ? "" : `（${renderArtistCredit(d.artist_credit as Record<string, unknown>)}）`}${statusMark(id)}`,
      });
    } else if (d.type === "performance" && d.date) {
      rows.push({ key: dateKey(d.date), id, date: fmtDate(d.date), kind: valueLabel("kind", d.kind), text: `[${cell(titleOf(e).replace(/^\S+ /, ""))}](${href(id)})${statusMark(id)}` });
    }
  }
  rows.sort(byDate);
  let page = frontmatter("年表", { description: "年表: 出来事、作品の発売、公演・出演" });
  page += "出来事（マイルストーン）、作品の発売、公演・出演を日付の順に並べています。日付が範囲のものは、範囲の始めの位置に置いています。\n";
  let year = "";
  for (const r of rows) {
    const y = r.key.slice(0, 4) || "日付なし";
    if (y !== year) {
      year = y;
      page += `\n## ${y}\n\n| 日付 | 種類 | 内容 |\n|---|---|---|\n`;
    }
    page += `| ${cell(r.date)} | ${r.kind} | ${r.text} |\n`;
  }
  writeFileSync(join(outDir, "history.md"), page);
}

writeFileSync(
  join(outDir, "about.md"),
  frontmatter("このサイトについて") +
    `このサイトは、松浦亜弥に関する情報をファンが記録している非公式のアーカイブです。本人・所属事務所とは関係ありません。\n\n` +
    `## 作り方\n\n` +
    `- AI（Claude）が、公式サイトの当時の保存版、現物、データベースなどの出典をもとにデータを作ります\n` +
    `- 自動の検査で、すべての項目に出典があるか、私生活や権利の決まりを守っているかを確かめます\n` +
    `- 別の AI が、自動で取り込んだ事実を抜き取りで出典と照合します\n` +
    `- 出典が弱いものや、私生活に関わるものなどの例外は、人が確認します\n\n` +
    `## 確認状態\n\n| 表示 | 意味 |\n|---|---|\n| 確認済み | 信頼度 A・B の出典（公式、現物、主要な報道、MusicBrainz など）で支えられている |\n| 未確認 | 信頼度 C の出典（Wikipedia など）しかない |\n| 食い違いあり | 出典同士で値が違い、まだ決めていない |\n\n` +
    `## 変更の履歴\n\n` +
    `各ページの下の「変更の履歴」に、そのページのデータを変えた変更（GitHub の Pull Request）を新しい順に並べています。「確認」の欄の意味は次のとおりです。\n\n` +
    `| 表示 | 意味 |\n|---|---|\n| AI が作成（自動確認） | AI が作り、自動の検査と判定だけで反映した |\n| 人が確認済み | 私生活に関わるもの、出典の弱いものなどの例外として、人が確認してから反映した |\n| 記録なし | 判定を記録する仕組みを入れる前の変更 |\n\n` +
    `## 情報の提供と誤りの報告\n\n` +
    `GitHub の Issue で受け付けています。各ページの下の「誤りを報告する」、未確認の項目のあるページの「情報を提供する」から、対象のページを入れた状態で作成画面を開けます。出典（URL、資料名とページなど）を添えてください。\n\n` +
    `- [情報を提供する](${REPO}/issues/new?template=${ISSUE_FORM.info})\n` +
    `- [誤りを報告する](${REPO}/issues/new?template=${ISSUE_FORM.correction})\n\n` +
    `## 削除・訂正の要請\n\n` +
    `本人・所属事務所・権利者からの削除や訂正の要請は、Issue ではなく [CONTACT.md](${REPO}/blob/main/CONTACT.md) の窓口で受け付けます。確認のうえ、ただちに非公開にします。\n\n` +
    `## 運営者\n\n` +
    `GitHub の Organization [${ORG}](https://github.com/${ORG}) が運営しています。運営しているアカウントは [${OPERATOR}](https://github.com/${OPERATOR}) です。データと作り方はすべて[リポジトリ](${REPO})で公開しています。\n\n` +
    `## ライセンス\n\nデータは [CC0 1.0](${REPO}/blob/main/LICENSE-DATA)、文章は [CC BY 4.0](${REPO}/blob/main/LICENSE-CONTENT)、コードは [MIT](${REPO}/blob/main/LICENSE) です。引用した発言は CC0 の対象外です。画像・音声・映像・歌詞は収録しません。\n`,
);
// 網羅率（#103）。全件の一覧（docs/universe/）は data/ と同じ版のものを読む
{
  const base = process.env.AYA_DATA_ROOT ?? root;
  const universes = UNIVERSE_FILES.filter(([, f]) => existsSync(join(base, f))).map(([name, f]) => ({ name, markdown: readFileSync(join(base, f), "utf8") }));
  const page =
    frontmatter("網羅率", { description: "網羅率: 全件の一覧の登録、確認状態、項目の埋まり方" }) +
    "このアーカイブがどこまで埋まっているかを、データから集計しています。「全件の一覧」は、公式のディスコグラフィ、MusicBrainz、Wikidata、Wikipedia などを合わせた作品の一覧です（[docs/universe](" +
    `${REPO}/tree/main/docs/universe)）。\n\n` +
    renderCoverage(computeCoverage(entities, statuses, universes), { listMissing: true });
  writeFileSync(join(outDir, "coverage.md"), page);
}
