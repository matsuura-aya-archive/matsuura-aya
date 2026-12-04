// data/ から Starlight のページを作る（生成物。src/content/docs/ は手で編集しない）
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  ENTITY_TYPES,
  TYPE_DIRS,
  leaves,
  loadDataset,
  validateDataset,
  REF_RE,
  type EntityFile,
  type EntityStatus,
  type FieldState,
} from "@aya/schema";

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
const STATE_LABEL: Record<FieldState, string> = {
  verified: "確認済み",
  unverified: "**未確認**",
  conflict: "**食い違いあり**",
  missing: "**出典なし**",
};
const ENTITY_STATE_LABEL: Record<EntityStatus["state"], string> = {
  verified: "全項目が確認済み",
  partial: "一部が未確認",
  unverified: "未確認",
};
const BANNER = "ファンによる非公式の記録であり、本人・所属事務所とは無関係です。";

// プレビューでは、ブランチから取り出した data/ を AYA_DATA_ROOT で指す（ops/vm-lab/aya-preview）
const { entities, errors } = loadDataset(process.env.AYA_DATA_ROOT ?? root);
const { statuses, dataset, issues } = validateDataset(entities, errors);
const errorCount = issues.filter((i) => i.level === "error").length;
if (errorCount > 0) console.warn(`注意: aya validate の誤りが ${errorCount} 件ある。ページは作るが、表示が欠ける場合がある`);

function str(v: unknown): string {
  return v === null || v === undefined ? "" : String(v);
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
      return [str(d.date), refTitle(d.tour) || refTitle(d.production), refTitle(d.venue)].filter(Boolean).join(" ");
    case "appearance":
      return `${refTitle(d.production)} ${str(d.date)}${d.episode ? ` ${str(d.episode)}` : ""}`;
    case "feature":
      return `${refTitle(d.publication)} ${str(d.kind)}`;
    case "quote":
    case "news":
      return `${str(d.date)} ${str(d.summary).slice(0, 30)}`.trim();
    case "milestone":
      return `${str(d.date)} ${str(d.description).slice(0, 30)}`;
    default:
      return String(d.id);
  }
}

// プレビューはブランチごとのパスで配信するので、リンクに base を付ける（astro.config.mjs と同じ環境変数）
const BASE = (process.env.AYA_BASE_PATH ?? "/").replace(/\/?$/, "/");
const link = (path: string) => `${BASE}${path.replace(/^\//, "")}`;
const href = (id: string) => {
  const [base, anchor] = id.split("#");
  return link(`${base}/${anchor ? `#${anchor}` : ""}`);
};
const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ").replace(/([[\]])/g, "\\$1");

function renderValue(v: unknown): string {
  if (Array.isArray(v)) return v.map(renderValue).join("、");
  if (v && typeof v === "object") return JSON.stringify(v);
  const s = str(v);
  if (REF_RE.test(s)) {
    const target = dataset.byId.get(s.split("#")[0]!);
    const label = target ? titleOf(target) : s;
    return `[${cell(label)}${s.includes("#") ? ` #${s.split("#")[1]}` : ""}](${href(s)})`;
  }
  return cell(s);
}

// 逆引き（どの実体から参照されているか）
const backrefs = new Map<string, Set<string>>();
for (const e of entities) {
  for (const leaf of leaves(e.data)) {
    const values = Array.isArray(leaf.value) ? leaf.value : [leaf.value];
    for (const v of values) {
      if (typeof v !== "string" || !REF_RE.test(v)) continue;
      const target = v.split("#")[0]!;
      if (target === e.data.id) continue;
      if (!backrefs.has(target)) backrefs.set(target, new Set());
      backrefs.get(target)!.add(String(e.data.id));
    }
  }
}
for (const e of entities) {
  for (const s of (e.data.sources as { ref: string }[] | undefined) ?? []) {
    if (!backrefs.has(s.ref)) backrefs.set(s.ref, new Set());
    backrefs.get(s.ref)!.add(String(e.data.id));
  }
}

function frontmatter(title: string, extra: Record<string, unknown> = {}): string {
  const fm = { title, banner: { content: BANNER }, ...extra };
  return `---\n${Object.entries(fm)
    .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
    .join("\n")}\n---\n\n`;
}

function sourceLink(id: string): string {
  const s = dataset.byId.get(id);
  if (!s) return id;
  return `[${cell(titleOf(s))}](${href(id)})（${str(s.data.reliability)}）`;
}

function renderEntity(e: EntityFile): string {
  const d = e.data;
  const id = String(d.id);
  let out = frontmatter(titleOf(e), { description: `${TYPE_LABEL[String(d.type)]}: ${titleOf(e)}` });
  out += `種類: ${TYPE_LABEL[String(d.type)]}　ID: \`${id}\`\n\n`;

  if (d.type === "source") {
    out += "| 項目 | 値 |\n|---|---|\n";
    for (const leaf of leaves(d)) {
      if (["id", "type", "updated", "body"].includes(leaf.text)) continue;
      out += `| ${leaf.text} | ${renderValue(leaf.value)} |\n`;
    }
  } else {
    const status = statuses.get(id);
    if (status) {
      out += `:::${status.state === "verified" ? "tip" : "caution"}\n確認状態: ${ENTITY_STATE_LABEL[status.state]}${status.physical ? "（現物で確認済み）" : ""}\n:::\n\n`;
      out += "| 項目 | 値 | 状態 | 出典 |\n|---|---|---|---|\n";
      for (const f of status.fields) {
        if (f.path === "body") continue;
        const leaf = leaves(d).find((l) => l.text === f.path);
        const note = f.resolvedConflict ? `（出典に食い違いあり。${cell(f.resolvedConflict)}）` : "";
        out += `| ${f.path} | ${leaf ? renderValue(leaf.value) : ""} | ${STATE_LABEL[f.state]}${note} | ${f.supports.map((s) => sourceLink(s.ref)).join("、")} |\n`;
      }
    }
  }
  if (typeof d.body === "string") out += `\n## 本文\n\n${d.body}\n`;

  const back = [...(backrefs.get(id) ?? [])].sort();
  if (back.length > 0) {
    out += `\n## ${d.type === "source" ? "この出典を使う記録" : "参照元"}\n\n`;
    for (const b of back) out += `- [${cell(titleOf(dataset.byId.get(b)!))}](${href(b)})\n`;
  }
  out += `\n---\n\n最終更新: ${str(d.updated)}　データ: \`${e.file}\`\n`;
  return out;
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const counts: string[] = [];
for (const type of ENTITY_TYPES) {
  const dir = TYPE_DIRS[type];
  const list = entities.filter((e) => e.data.type === type).sort((a, b) => titleOf(a).localeCompare(titleOf(b), "ja"));
  if (list.length === 0) continue;
  mkdirSync(join(outDir, dir), { recursive: true });
  for (const e of list) {
    const slug = String(e.data.id).split("/")[1];
    writeFileSync(join(outDir, dir, `${slug}.md`), renderEntity(e));
  }
  let index = frontmatter(TYPE_LABEL[type]!, { sidebar: { order: 0 } });
  index += "| 名前 | 確認状態 |\n|---|---|\n";
  for (const e of list) {
    const s = statuses.get(String(e.data.id));
    index += `| [${cell(titleOf(e))}](${href(String(e.data.id))}) | ${s ? ENTITY_STATE_LABEL[s.state] : ""} |\n`;
  }
  writeFileSync(join(outDir, dir, "index.md"), index);
  const verified = list.filter((e) => statuses.get(String(e.data.id))?.state === "verified").length;
  counts.push(`| [${TYPE_LABEL[type]}](${link(`${dir}/`)}) | ${list.length} | ${type === "source" ? "—" : verified} |`);
}

writeFileSync(
  join(outDir, "index.md"),
  frontmatter("松浦亜弥 非公式情報アーカイブ", { template: "splash" }) +
    `松浦亜弥に関する情報を、出典付きで記録しています。\n\n` +
    `> ${BANNER}\n\n` +
    `## 収録件数\n\n| 種類 | 件数 | 全項目が確認済み |\n|---|---|---|\n${counts.join("\n")}\n\n` +
    `「確認済み」は、公式や現物など信頼度 A・B の出典で支えられた項目です。それ以外の項目には「未確認」と表示し、出典を示します。\n\n` +
    `[このサイトについて](${link("about/")})\n`,
);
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
    `## ライセンス\n\nデータは CC0 1.0、文章は CC BY 4.0、コードは MIT です。引用した発言は CC0 の対象外です。画像・音声・映像・歌詞は収録しません。\n`,
);
console.log(`${entities.length} 件の実体からページを作った`);
