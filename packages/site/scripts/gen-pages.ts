// data/ から Starlight のページを作る（生成物。src/content/docs/ は手で編集しない）
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  ENTITY_TYPES,
  TYPE_DIRS,
  UNIVERSE_FILES,
  computeCoverage,
  renderCoverage,
  leaves,
  loadDataset,
  validateDataset,
  REF_RE,
  worksSungByMatsuura,
  type EntityFile,
  type EntityStatus,
  type FieldState,
  type FieldStatus,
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

// リポジトリ（運営者の表示、履歴、Issue へのリンク。PLAN §9.1）
const REPO = "https://github.com/matsuura-aya-archive/matsuura-aya";
const ORG = "matsuura-aya-archive";
const OPERATOR = "matsuura-aya-archive";
// Issue のフォーム（.github/ISSUE_TEMPLATE/ の名前と、対象の欄の id。#79 と合わせる）
const ISSUE_FORM = { info: "info.yml", correction: "correction.yml", targetField: "target" };
function issueUrl(form: "info" | "correction", target: string, title: string): string {
  const q = new URLSearchParams({
    template: ISSUE_FORM[form],
    title: `${form === "info" ? "情報提供" : "誤りの報告"}: ${title}`,
    [ISSUE_FORM.targetField]: target,
  });
  return `${REPO}/issues/new?${q.toString()}`;
}

// ---- 変更の履歴（PLAN §9.1、§10.11。#87） ----
// main へのマージのコミット（PR のタイトルと本文）の末尾に review-gate が書く `Review: auto | human` を読む。
// プレビューでは、データを取り出したブランチのコミットを AYA_DATA_REF で指す（ops/vm-lab/aya-preview）

type Change = { sha: string; date: string; subject: string; pr: string | null; review: "auto" | "human" | null };
const REVIEW_LABEL = { auto: "AI が作成（自動確認）", human: "人が確認済み" } as const;
const HISTORY_LIMIT = 20;

function loadHistory(): Map<string, Change[]> | null {
  const git = (args: string[]) => execFileSync("git", ["-C", root, ...args], { maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }).toString();
  try {
    if (git(["rev-parse", "--is-shallow-repository"]).trim() === "true") {
      console.warn("注意: 浅い clone なので、変更の履歴を出さない");
      return null;
    }
    const out = git(["log", "--format=%x1e%H%x1f%cs%x1f%s%x1f%b%x1f", "--name-only", process.env.AYA_DATA_REF ?? "HEAD", "--", "data/"]);
    const byFile = new Map<string, Change[]>();
    for (const rec of out.split("\x1e").slice(1)) {
      const [sha, date, subject, body, files] = rec.split("\x1f") as [string, string, string, string, string];
      const review = /^Review:\s*(auto|human)\s*$/m.exec(body)?.[1] as Change["review"] | undefined;
      const pr = / \(#(\d+)\)$/.exec(subject)?.[1] ?? null;
      const change: Change = {
        sha,
        date,
        subject: subject.replace(/ \(#\d+\)$/, "").replace(/^\w+(\([^)]*\))?!?:\s*/, ""),
        pr,
        review: review ?? null,
      };
      for (const f of files.split("\n").map((x) => x.trim()).filter(Boolean)) {
        if (!byFile.has(f)) byFile.set(f, []);
        byFile.get(f)!.push(change);
      }
    }
    return byFile;
  } catch {
    console.warn("注意: git の履歴を読めないので、変更の履歴を出さない");
    return null;
  }
}
const history = loadHistory();

function renderHistory(file: string): string {
  const changes = history?.get(file) ?? [];
  if (changes.length === 0) return "";
  let out = `\n<details>\n<summary>変更の履歴（${changes.length} 件）</summary>\n\n| 日付 | 変更 | 確認 |\n|---|---|---|\n`;
  for (const c of changes.slice(0, HISTORY_LIMIT)) {
    const what = c.pr ? `[${cell(c.subject)}](${REPO}/pull/${c.pr})` : `[${cell(c.subject)}](${REPO}/commit/${c.sha})`;
    out += `| ${c.date} | ${what} | ${c.review ? REVIEW_LABEL[c.review] : "記録なし"} |\n`;
  }
  if (changes.length > HISTORY_LIMIT) out += `\n古い変更は [GitHub の履歴](${REPO}/commits/main/${file})にあります。\n`;
  return `${out}\n</details>\n`;
}

// schema.org の型（PLAN §9.1 の JSON-LD）
const SCHEMA_TYPE: Record<string, string> = {
  person: "Person", group: "MusicGroup", organization: "Organization", work: "MusicComposition", recording: "MusicRecording",
  "release-group": "MusicAlbum", release: "MusicRelease", tour: "EventSeries", performance: "MusicEvent", venue: "Place",
  production: "CreativeWork", appearance: "Event", publication: "CreativeWork", feature: "Article", award: "Thing",
  milestone: "Event", quote: "Quotation", "cultural-reference": "CreativeWork", news: "NewsArticle", source: "CreativeWork",
};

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

// プレビューはブランチごとのパスで配信するので、リンクに base を付ける（astro.config.mjs と同じ環境変数）
const BASE = (process.env.AYA_BASE_PATH ?? "/").replace(/\/?$/, "/");
const link = (path: string) => `${BASE}${path.replace(/^\//, "")}`;
const href = (id: string) => {
  const [base, anchor] = id.split("#");
  return link(`${base}/${anchor ? `#${anchor}` : ""}`);
};
const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ").replace(/([[\]])/g, "\\$1");

// ---- 表示用の名前（D-014: 項目名を日本語にする） ----

const FIELD_LABEL: Record<string, string> = {
  name: "名前", birth_date: "生年月日", birthplace: "出身地", real_name: "本名", schools: "出身校",
  periods: "活動期間", affiliations: "所属", relation_to_matsuura: "松浦との関わり", kind: "種類",
  artist_credit: "名義", first_release_date: "初出", series_number: "番号", release_group: "作品",
  edition: "版", format: "形態", catalog_number: "品番", jan: "JAN", release_date: "発売日",
  price: "価格（税抜）", price_at_release: "発売時の価格", label: "レーベル", bonus: "特典", streaming: "配信",
  work: "楽曲", version: "版", version_label: "版の表記", duration: "長さ", credits: "クレジット",
  tour: "ツアー", date: "日付", slot: "回", venue: "会場", performers: "出演者", setlist_basis: "曲順の根拠",
  attendance_reported: "動員（報道）", duration_minutes: "時間（分）", video: "映像作品",
  appearance: "出演の回", production: "制作物", organizations: "放送局・制作", period: "期間",
  regular: "レギュラー", schedule: "放送枠", theme_songs: "主題歌", matsuura_role: "松浦の役割",
  description: "内容", related: "関連", reported_only: "報道のみ", speaker: "話者", summary: "要旨",
  excerpt: "引用", context: "状況", from: "出どころ", members: "メンバー", relations: "松浦との関係",
  prefecture: "都道府県", address: "所在地", capacity: "収容人数", coordinates: "座標", episode: "回",
  recorded: "収録日", role: "役", billing: "扱い", jasrac_code: "JASRAC 作品コード", lyrics_url: "歌詞",
  cover_of: "原曲", chart: "チャート", tie_ups: "タイアップ", tracks: "トラック", chapters: "章", setlist: "曲順",
  body: "本文", note: "備考", apple_music: "Apple Music", peak: "最高位", weeks: "登場週数",
};

// 出典のページで見せる項目と順（D-051。private_copy は出さない）
const SOURCE_FIELDS: [string, string][] = [
  ["kind", "種類"], ["reliability", "信頼度"], ["d_reason", "信頼度 D の理由"], ["url", "URL"], ["wayback", "Wayback"],
  ["publisher", "発行元"], ["published", "日付"], ["accessed", "取得日"], ["item", "資料"], ["locator", "箇所"],
];
const SOURCE_KIND_LABEL: Record<string, string> = {
  web: "Web", x: "X", physical: "現物", library: "図書館の資料", streaming: "配信", import: "データベースからの取り込み",
};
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
const DATE_FIELDS = new Set(["birth_date", "first_release_date", "release_date", "date", "recorded", "from", "to", "as_of", "published", "accessed"]);

/** 期間。端が「A から B の間」のときは「〜」を重ねず、文で書く */
function fmtSpan(from: unknown, to: unknown): string {
  const isOne = (v: unknown) => /^\[.+\.\..+\]$/.test(str(v));
  const f = from ? fmtDate(from) : "";
  const t = to ? fmtDate(to) : "";
  if (!isOne(from) && !isOne(to)) return `${f}〜${t}`;
  return [f ? `${f}に始まり` : "", t ? `${t}に終わる` : "終わりは不明"].filter(Boolean).join("、");
}

function refLink(id: string): string {
  const [base, anchor] = id.split("#");
  const target = dataset.byId.get(base!);
  if (!target) return cell(id);
  if (anchor && target.data.type === "performance") {
    const item = ((target.data.setlist as Record<string, unknown>[] | undefined) ?? []).find((s) => String(s.order) === anchor);
    const song = item ? songTitle(item) : `#${anchor}`;
    return `[${cell(song)}](${href(id)})`;
  }
  return `[${cell(titleOf(target))}](${href(id)})`;
}
function titleById(id: unknown): string {
  const e = typeof id === "string" ? dataset.byId.get(id) : undefined;
  return e ? titleOf(e) : str(id);
}
function songTitle(item: Record<string, unknown>): string {
  return item.work ? titleById(item.work) : item.recording ? titleById(item.recording) : str(item.title);
}

function renderValue(v: unknown, field = ""): string {
  if (Array.isArray(v)) return v.map((x) => renderValue(x, field)).join("、");
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    switch (field) {
      case "price":
      case "price_at_release":
        return `${Number(o.yen).toLocaleString("ja-JP")} 円（${valueLabel("tax", o.tax)}）`;
      case "period":
      case "periods": {
        const span = fmtSpan(o.from, o.to);
        return o.note ? `${span}（${cell(str(o.note))}）` : span;
      }
      case "affiliations": {
        const span = o.from || o.to ? `、${fmtSpan(o.from, o.to)}` : "";
        return `${refLink(str(o.organization))}（${valueLabel("role", o.role)}${span}）`;
      }
      case "chart":
        return `${cell(str(o.chart))} 最高 ${str(o.peak)} 位${o.weeks ? `、登場 ${str(o.weeks)} 週` : ""}${o.note ? `（${cell(str(o.note))}）` : ""}`;
      case "streaming":
        return Object.entries(o)
          .filter(([, u]) => u)
          .map(([k, u]) => `[${FIELD_LABEL[k] ?? k}](${str(u)})`)
          .join("、");
      case "credits":
        return `${valueLabel("role", o.role)}: ${o.ref ? `[${cell(str(o.as))}](${href(str(o.ref))})` : cell(str(o.as))}`;
      case "artist_credit":
        return renderArtistCredit(o);
      case "schedule": {
        const days = ((o.days as string[] | undefined) ?? []).map((d) => valueLabel("day", d)).join("・");
        return `${fmtDate(o.as_of)} 時点: ${days}${o.time ? ` ${str(o.time)}` : ""}${o.note ? `（${cell(str(o.note))}）` : ""}`;
      }
      case "name":
        return cell(str(o.ja));
      case "members":
        return `${refLink(str(o.person))}${o.from || o.to ? `（${fmtSpan(o.from, o.to)}）` : ""}`;
      default:
        return Object.entries(o)
          .filter(([, x]) => x !== null && x !== undefined && x !== "")
          .map(([k, x]) => `${FIELD_LABEL[k] ?? k}: ${renderValue(x, k)}`)
          .join("、");
    }
  }
  const s = str(v);
  if (REF_RE.test(s)) return refLink(s);
  if (typeof v === "boolean") return v ? "はい" : "いいえ";
  if (DATE_FIELDS.has(field)) return cell(fmtDate(s));
  if (/^https?:\/\//.test(s)) return `[${cell(s)}](${s})`;
  return cell(valueLabel(field, s));
}

function renderArtistCredit(o: Record<string, unknown>): string {
  const parts = (o.parts as Record<string, unknown>[] | undefined) ?? [];
  if (parts.length === 0) return cell(str(o.text));
  return parts.map((p) => `${p.ref ? `[${cell(str(p.as))}](${href(str(p.ref))})` : cell(str(p.as))}${str(p.join)}`).join("");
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

/** schema.org の JSON-LD を head に入れる、frontmatter の head の項目 */
function jsonLd(obj: Record<string, unknown>): { head: unknown[] } {
  return { head: [{ tag: "script", attrs: { type: "application/ld+json" }, content: JSON.stringify({ "@context": "https://schema.org", ...obj }) }] };
}

function entityJsonLd(e: EntityFile): Record<string, unknown> {
  const d = e.data;
  const name = (d.name as Record<string, string | null> | null | undefined) ?? {};
  const ext = (d.external_ids as Record<string, string | null> | undefined) ?? {};
  const sameAs = Object.entries(ext)
    .map(([k, v]) => (v ? EXTERNAL_LINK[k]?.(v, String(d.type)) : null))
    .filter((u): u is string => !!u);
  const ld: Record<string, unknown> = { "@type": SCHEMA_TYPE[String(d.type)] ?? "Thing", name: titleOf(e) };
  const alt = [name.kana, name.romaji, name.en, ...((d.aliases as string[] | undefined) ?? [])].filter(Boolean);
  if (alt.length) ld.alternateName = alt;
  if (sameAs.length) ld.sameAs = sameAs;
  if (d.type === "source" && typeof d.url === "string") ld.url = d.url;
  if (typeof d.updated === "string") ld.dateModified = d.updated;
  return ld;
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

// ---- 脚注（D-014: 出典は脚注にまとめ、確認済みでない項目だけに印を付ける） ----

const STATE_RANK: Record<FieldState, number> = { verified: 0, unverified: 1, conflict: 2, missing: 3 };
const STATE_MARK: Record<FieldState, string> = {
  verified: "",
  unverified: " **（未確認）**",
  conflict: " **（食い違いあり）**",
  missing: " **（出典なし）**",
};

class Notes {
  private order: string[] = [];
  private fields: FieldStatus[];
  constructor(fields: FieldStatus[]) {
    this.fields = fields;
  }
  /** パス（とその下の項目）の状態の印と、出典の脚注番号 */
  mark(prefix: string): string {
    const fs = this.fields.filter((f) => f.path === prefix || f.path.startsWith(`${prefix}.`) || f.path.startsWith(`${prefix}[`));
    if (fs.length === 0) return "";
    const worst = fs.reduce((a, f) => (STATE_RANK[f.state] > STATE_RANK[a] ? f.state : a), "verified" as FieldState);
    const refs = [...new Set(fs.flatMap((f) => f.supports.map((s) => s.ref)))];
    const nums = refs.map((r) => {
      let i = this.order.indexOf(r);
      if (i < 0) i = this.order.push(r) - 1;
      return i + 1;
    });
    const sup = nums.length ? `<sup>${nums.sort((a, b) => a - b).map((n) => `[${n}](#src-${n})`).join(" ")}</sup>` : "";
    const resolved = [...new Set(fs.map((f) => f.resolvedConflict).filter((r): r is string => !!r))];
    const note = resolved.length ? `（出典に食い違いあり。${cell(resolved.join("。"))}）` : "";
    return `${sup}${STATE_MARK[worst]}${note}`;
  }
  render(): string {
    if (this.order.length === 0) return "";
    return `\n## 出典\n\n${this.order.map((r, i) => `${i + 1}. <span id="src-${i + 1}"></span>${sourceLink(r)}`).join("\n")}\n`;
  }
}

/** 一覧の表にする配列（PLAN の要望: 曲順・トラックを読みやすく） */
const TABLE_FIELDS = new Set(["tracks", "chapters", "setlist"]);
const SKIP_FIELDS = new Set(["id", "type", "name", "aliases", "external_ids", "sources", "conflicts", "updated", "body", "imported_from", "redirects"]);

function trackKey(t: Record<string, unknown>): string {
  return typeof t.disc === "number" && t.disc > 1 ? `${t.disc}.${str(t.no)}` : str(t.no);
}

function renderTracks(d: Record<string, unknown>, notes: Notes): string {
  const tracks = (d.tracks as Record<string, unknown>[] | undefined) ?? [];
  let out = "\n## トラック\n\n| # | 曲名 | 長さ | クレジット |\n|---|---|---|---|\n";
  for (const t of tracks) {
    const key = trackKey(t);
    const rec = t.recording ? dataset.byId.get(str(t.recording))?.data : undefined;
    const work = rec?.work ?? t.work;
    const workData = work ? dataset.byId.get(str(work))?.data : undefined;
    const name = t.recording ? refLink(str(t.recording)) : t.work ? refLink(str(t.work)) : cell(str(t.title));
    const credits = [...((workData?.credits as unknown[]) ?? []), ...((rec?.credits as unknown[]) ?? []), ...((t.credits as unknown[]) ?? [])];
    out += `| ${key} | ${name}${notes.mark(`tracks[${key}]`)} | ${str(rec?.duration)} | ${renderValue(credits, "credits")} |\n`;
  }
  return out;
}

function renderChapters(d: Record<string, unknown>, notes: Notes): string {
  const chapters = (d.chapters as Record<string, unknown>[] | undefined) ?? [];
  let out = "\n## 章\n\n| # | 内容 | 長さ |\n|---|---|---|\n";
  for (const c of chapters) {
    const key = trackKey(c);
    const what = c.performance ? refLink(str(c.performance)) : cell(str(c.title));
    out += `| <span id="ch-${key}"></span>${key} | ${what}${notes.mark(`chapters[${key}]`)} | ${str(c.duration)} |\n`;
  }
  return out;
}

function renderSetlist(d: Record<string, unknown>, notes: Notes): string {
  const setlist = (d.setlist as Record<string, unknown>[] | undefined) ?? [];
  // どの章がこの曲を収めたか
  const chapterOf = new Map<string, string>();
  for (const v of (d.video as string[] | undefined) ?? []) {
    const rel = dataset.byId.get(v)?.data;
    for (const c of (rel?.chapters as Record<string, unknown>[] | undefined) ?? []) {
      const p = str(c.performance);
      if (p.startsWith(`${str(d.id)}#`))
        chapterOf.set(p.split("#")[1]!, `[${cell(str(rel?.catalog_number) || titleById(v))} 章 ${trackKey(c)}](${href(`${v}#ch-${trackKey(c)}`)})`);
    }
  }
  let out = "\n## 曲順\n\n";
  if (d.setlist_basis) out += `曲順の根拠: ${valueLabel("setlist_basis", d.setlist_basis)}${notes.mark("setlist_basis")}\n\n`;
  out += "| # | 区分 | 曲 | 歌唱 | 映像 | 備考 |\n|---|---|---|---|---|---|\n";
  // 「出演：全員」の曲（D-023）は、表では短く示す
  const all = new Set((d.performers as string[] | undefined) ?? []);
  const isAll = (ps: unknown) =>
    Array.isArray(ps) && all.size > 1 && ps.length === all.size && ps.every((p) => all.has(p as string));
  for (const s of setlist) {
    const key = str(s.order);
    const song = s.work ? refLink(str(s.work)) : cell(str(s.title));
    const note = [s.medley ? `メドレー: ${str(s.medley)}` : "", s.partial ? "一部だけ" : "", str(s.note)].filter(Boolean).join("。");
    out += `| <span id="${key}"></span>${key} | ${valueLabel("section", s.section)} | ${song}${notes.mark(`setlist[${key}]`)} | ${isAll(s.performers) ? "出演者全員" : renderValue(s.performers ?? [], "performers")} | ${chapterOf.get(key) ?? ""} | ${cell(note)} |\n`;
  }
  return out;
}

const MB_TYPE: Record<string, string> = {
  person: "artist", group: "artist", organization: "label", work: "work", recording: "recording",
  "release-group": "release-group", release: "release", venue: "place", tour: "series",
};
const EXTERNAL_LINK: Record<string, (v: string, type: string) => string | null> = {
  wikidata: (v) => `https://www.wikidata.org/wiki/${v}`,
  musicbrainz: (v, type) => (MB_TYPE[type] ? `https://musicbrainz.org/${MB_TYPE[type]}/${v}` : null),
};

/** 項目と内容の表。項目の列を折り返さないよう、クラスを付けた div で囲む（CommonMark の HTML ブロック） */
function fieldTable(rows: string): string {
  return rows ? `<div class="aya-fields">\n\n| 項目 | 内容 |\n|---|---|\n${rows}\n</div>\n` : "";
}

function renderEntity(e: EntityFile): string {
  const d = e.data;
  const id = String(d.id);
  let out = frontmatter(titleOf(e), { description: `${TYPE_LABEL[String(d.type)]}: ${titleOf(e)}`, ...jsonLd(entityJsonLd(e)) });

  // 名前の読み・別名・外部 ID（出典の要らない項目。STYLE §4）
  const name = (d.name as Record<string, string | null> | null | undefined) ?? {};
  const head = [TYPE_LABEL[String(d.type)]!, name.kana, name.romaji, name.en].filter(Boolean).join("　");
  const status = d.type === "source" ? undefined : statuses.get(id);
  const notes = new Notes(status?.fields ?? []);
  // 名前は題名に出るので表には入れず、確認状態の印だけを読みの行に付ける
  out += `${cell(head)}${d.name && name.ja ? notes.mark("name") : ""}\n\n`;
  const aliases = (d.aliases as string[] | undefined) ?? [];
  if (aliases.length) out += `別名: ${aliases.map(cell).join("、")}\n\n`;

  if (d.type === "source") {
    let rows = "";
    for (const [k, label] of SOURCE_FIELDS) {
      const v = d[k];
      if (v === null || v === undefined || v === "") continue;
      const shown = k === "kind" ? SOURCE_KIND_LABEL[str(v)] ?? str(v) : renderValue(v, k);
      rows += `| ${label} | ${shown} |\n`;
    }
    out += fieldTable(rows);
  } else {
    if (status && status.state !== "verified") {
      const which = status.state === "partial" ? "一部の項目" : "項目";
      out += `:::caution\n${which}が確認済みではありません。「（未確認）」などの印の付いた項目は、信頼度 A・B の出典でまだ確かめられていません。確かな出典をご存じでしたら、[情報を提供する](${issueUrl("info", id, titleOf(e))})からお知らせください。\n:::\n\n`;
    } else if (status?.physical) {
      out += `:::tip\n現物で確認済みです。\n:::\n\n`;
    }
    let rows = "";
    for (const [k, v] of Object.entries(d)) {
      if (SKIP_FIELDS.has(k) || TABLE_FIELDS.has(k)) continue;
      if (v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) continue;
      if (d.type === "performance" && k === "setlist_basis") continue;
      if (typeof v === "boolean" && !v) continue;
      // 配列で鍵のあるもの（所属・クレジットなど）は、項目ごとに印を付ける
      if (Array.isArray(v) && v.some((x) => x && typeof x === "object")) {
        const items = v.map((x) => {
          const o = x as Record<string, unknown>;
          const key = o.organization ?? o.role ?? o.person ?? o.as_of ?? o.kind ?? o.production;
          const mark = key !== undefined ? notes.mark(`${k}[${str(key)}]`) : "";
          return `${renderValue(o, k)}${mark}`;
        });
        const keyed = v.some((x) => {
          const o = x as Record<string, unknown>;
          return (o.organization ?? o.role ?? o.person ?? o.as_of ?? o.kind ?? o.production) !== undefined;
        });
        rows += `| ${FIELD_LABEL[k] ?? k} | ${items.join("<br>")}${keyed ? "" : notes.mark(k)} |\n`;
        continue;
      }
      rows += `| ${FIELD_LABEL[k] ?? k} | ${renderValue(v, k)}${notes.mark(k)} |\n`;
    }
    out += fieldTable(rows);

    const ext = (d.external_ids as Record<string, string | null> | undefined) ?? {};
    const extLinks = Object.entries(ext)
      .filter(([, v]) => v)
      .map(([k, v]) => {
        const url = EXTERNAL_LINK[k]?.(v!, String(d.type));
        return url ? `[${k}](${url})` : `${k}: ${cell(v!)}`;
      });
    if (extLinks.length) out += `\n外部 ID: ${extLinks.join("、")}\n`;

    if (d.tracks) out += renderTracks(d, notes);
    if (d.setlist) out += renderSetlist(d, notes);
    if (d.chapters) out += renderChapters(d, notes);
    // 脚注の印は見出し（と目次）に付けず、本文の終わりに付ける
    if (typeof d.body === "string") out += `\n## 本文\n\n${d.body.trimEnd()}${notes.mark("body")}\n`;
    out += notes.render();

    if (status) {
      out += `\n<details>\n<summary>項目ごとの確認状態</summary>\n\n| 項目 | 状態 | 出典 |\n|---|---|---|\n`;
      for (const f of status.fields) {
        const note = f.resolvedConflict ? `（出典に食い違いあり。${cell(f.resolvedConflict)}）` : "";
        out += `| \`${f.path}\` | ${STATE_LABEL[f.state]}${note} | ${f.supports.map((s) => sourceLink(s.ref)).join("、")} |\n`;
      }
      out += `\n</details>\n`;
    }
  }

  const back = [...(backrefs.get(id) ?? [])].map((b) => dataset.byId.get(b)!).filter(Boolean);
  if (back.length > 0) {
    out += `\n## ${d.type === "source" ? "この出典を使う記録" : "参照元"}\n`;
    for (const type of ENTITY_TYPES) {
      const group = back.filter((b) => b.data.type === type).sort((a, b) => listTitle(a).localeCompare(listTitle(b), "ja"));
      if (group.length === 0) continue;
      out += `\n**${TYPE_LABEL[type]}**\n\n`;
      for (const b of group) out += `- [${cell(listTitle(b))}](${href(String(b.data.id))})\n`;
    }
  }
  out += renderHistory(e.file);
  out += `\n---\n\n最終更新: ${str(d.updated)}　[変更の履歴](${REPO}/commits/main/${e.file})　[データ](${REPO}/blob/main/${e.file})　[誤りを報告する](${issueUrl("correction", id, titleOf(e))})\n`;
  return out;
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const counts: string[] = [];
const sungWorks = worksSungByMatsuura(entities);
for (const type of ENTITY_TYPES) {
  const dir = TYPE_DIRS[type];
  const all = entities.filter((e) => e.data.type === type).sort((a, b) => listTitle(a).localeCompare(listTitle(b), "ja"));
  if (all.length === 0) continue;
  // 楽曲の一覧には、松浦が歌った楽曲だけを載せる。ほかの楽曲のページは作り、公演や盤のページからたどれる（D-077）
  const list = type === "work" ? all.filter((e) => sungWorks.has(String(e.data.id))) : all;
  mkdirSync(join(outDir, dir), { recursive: true });
  for (const e of all) {
    const slug = String(e.data.id).split("/")[1];
    writeFileSync(join(outDir, dir, `${slug}.md`), renderEntity(e));
  }
  let index = frontmatter(TYPE_LABEL[type]!);
  index += "| 名前 | 確認状態 |\n|---|---|\n";
  for (const e of list) {
    const s = statuses.get(String(e.data.id));
    index += `| [${cell(listTitle(e))}](${href(String(e.data.id))}) | ${s ? ENTITY_STATE_LABEL[s.state] : ""} |\n`;
  }
  writeFileSync(join(outDir, dir, "index.md"), index);
  const verified = list.filter((e) => statuses.get(String(e.data.id))?.state === "verified").length;
  counts.push(`| [${TYPE_LABEL[type]}](${link(`${dir}/`)}) | ${list.length} | ${type === "source" ? "—" : verified} |`);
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
  writeFileSync(join(outDir, "timeline.md"), page);
}

{
  const KIND_ORDER = ["single", "digital-single", "album", "ep", "best", "compilation", "video", "other"];
  const groups = new Map<string, EntityFile[]>();
  for (const e of entities) {
    if (e.data.type !== "release-group") continue;
    const own = ((e.data.artist_credit as { parts?: { ref?: string }[] } | undefined)?.parts ?? []).some((p) => p.ref === "people/matsuura-aya");
    const k = own ? str(e.data.kind) : "participation";
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(e);
  }
  const releasesOf = new Map<string, EntityFile[]>();
  for (const e of entities) {
    if (e.data.type !== "release") continue;
    const g = str(e.data.release_group);
    if (!releasesOf.has(g)) releasesOf.set(g, []);
    releasesOf.get(g)!.push(e);
  }
  const LABEL: Record<string, string> = {
    single: "シングル", "digital-single": "配信シングル", album: "アルバム", ep: "EP", best: "ベスト", compilation: "コンピレーション",
    video: "映像作品", other: "その他", participation: "共演・参加の作品",
  };
  let page = frontmatter("ディスコグラフィ", { description: "ディスコグラフィ: 作品を種類ごとに発売順で並べる" });
  page += "作品を種類ごとに、初出の日付の順に並べています。番号は、公式や報道が「◯枚目」と書いているものだけです。「共演・参加の作品」は、名義が松浦だけでないもの（共演の名義、ほかの歌手の作品）です。\n";
  for (const k of [...KIND_ORDER, "participation"]) {
    const list = groups.get(k);
    if (!list) continue;
    list.sort((a, b) => byDate({ key: dateKey(a.data.first_release_date), id: String(a.data.id) }, { key: dateKey(b.data.first_release_date), id: String(b.data.id) }));
    page += `\n## ${LABEL[k]}\n\n| 番号 | 題名 | 初出 | 盤 |\n|---|---|---|---|\n`;
    for (const e of list) {
      const id = String(e.data.id);
      const rels = (releasesOf.get(id) ?? [])
        .sort((a, b) => str(a.data.catalog_number).localeCompare(str(b.data.catalog_number)))
        .map((r) => `[${cell(str(r.data.catalog_number) || valueLabel("format", r.data.format))}](${href(String(r.data.id))})`);
      const title = k === "participation" ? `${renderArtistCredit(e.data.artist_credit as Record<string, unknown>)}「[${cell(titleOf(e))}](${href(id)})」` : `[${cell(titleOf(e))}](${href(id)})`;
      page += `| ${k === "participation" ? "" : str(e.data.series_number)} | ${title}${statusMark(id)} | ${cell(fmtDate(e.data.first_release_date))} | ${rels.join("、")} |\n`;
    }
  }
  writeFileSync(join(outDir, "discography.md"), page);
}

writeFileSync(
  join(outDir, "index.md"),
  frontmatter("松浦亜弥 非公式情報アーカイブ", {
    template: "splash",
    ...jsonLd({ "@type": "WebSite", name: "松浦亜弥 非公式情報アーカイブ", inLanguage: "ja", publisher: { "@type": "Organization", name: ORG, url: `https://github.com/${ORG}` } }),
  }) +
    `松浦亜弥に関する情報を、出典付きで記録しています。\n\n` +
    `## 収録件数\n\n| 種類 | 件数 | 全項目が確認済み |\n|---|---|---|\n${counts.join("\n")}\n\n` +
    `「確認済み」は、公式や現物など信頼度 A・B の出典で支えられた項目です。それ以外の項目には「未確認」と表示し、出典を示します。\n\n` +
    `[年表](${link("timeline/")})　[ディスコグラフィ](${link("discography/")})　[網羅率](${link("coverage/")})　[このサイトについて](${link("about/")})\n`,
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
console.log(`${entities.length} 件の実体からページを作った`);
