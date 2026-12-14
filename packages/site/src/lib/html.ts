// ページの HTML の小道具（ADR 0007）。データの記述は事典風のまま、自由文はテーマごとの口調にする（D-087、D-089）
import { byId, statuses, str, type D } from "./data.ts";
import { pathOfId, withBase } from "./urls.ts";

export const SITE = "松浦亜弥 非公式情報アーカイブ";
export const REPO = "https://github.com/matsuura-aya-archive/matsuura-aya";

/**
 * 自由文をテーマごとに切り替える。両方を HTML に入れ、body の class で片方を隠す（site.css の .t03 / .t08）。
 * 2003 は ♪☆(^^) の口調、2008 は 2006〜09 年の案内文の型（丁寧語で頼む形、記号は控えめ、顔文字は 1 ページに 1 つまで。
 * docs/research/web/09-era-prose-2006-09.md）
 */
export const T = (a: string, b: string) => `<span class="t03">${a}</span><span class="t08">${b}</span>`;

export const UNOFFICIAL = T(
  "当サイトはファンによる非公式のサイトです。松浦亜弥さんご本人・所属事務所さまとは一切関係ありません。",
  "当サイトは個人で運営している非公式のサイトです。松浦亜弥さん本人、所属事務所、レコード会社などとは一切関係ありません。",
);

export const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** 日付を当時風の「2001.09.05」にする。範囲（`[A..B]`）は「A〜B」 */
export function dot(date: unknown): string {
  const s = str(date);
  if (!s) return "";
  const range = s.match(/^\[(.+)\.\.(.+)\]$/);
  if (range) return `${dot(range[1])}〜${dot(range[2])}`;
  return s.replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$1.$2.$3").replace(/^(\d{4})-(\d{2})$/, "$1.$2");
}

export const counter = (n: number) => `<span class="counter">${String(n).padStart(6, "0")}</span>`;

// ---------- 画面の言葉（ファンの言葉。D-082） ----------
export const KIND_RG: Record<string, string> = {
  single: "シングル", album: "アルバム", best: "ベスト", compilation: "オムニバス", "digital-single": "配信シングル",
  ep: "EP", video: "映像作品", other: "その他",
};
export const FORMAT: Record<string, string> = {
  cd: "CD", dvd: "DVD", "cd+dvd": "CD＋DVD", "cd+blu-ray": "CD＋Blu-ray", digital: "配信", "blu-ray": "Blu-ray",
  vinyl: "アナログ盤", vhs: "VHS", cassette: "カセット", other: "その他",
};
export const ROLE: Record<string, string> = { lyricist: "作詞", composer: "作曲", arranger: "編曲", chorus: "コーラス", performer: "演奏", other: "その他" };
export const VERSION: Record<string, string> = { instrumental: "インストゥルメンタル", remix: "リミックス", other: "別バージョン" };
/** 曜日付きの日付（2002.02.10（日））。年月日のそろわない日付は、曜日を付けない */
export function dotWd(date: unknown): string {
  const s = str(date);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? `${dot(s)}（${"日月火水木金土"[new Date(`${s}T00:00:00Z`).getUTCDay()]}）` : dot(s);
}
/** 期間。1 日だけなら 1 つの日付、同じ年なら終わりの年を省く。open は、終わりの分からない期間に「〜」を付けるか（映画の公開日には付けない） */
export const span = (from: unknown, to: unknown, open = true) => {
  const [a, b] = [str(from), str(to)];
  if (!b) return `${dot(a)}${open ? "〜" : ""}`;
  return a === b ? dot(a) : `${dot(a)}〜${a.slice(0, 4) === b.slice(0, 4) ? dot(b).slice(5) : dot(b)}`;
};
export const PERF_KIND: Record<string, string> = { concert: "コンサート", tv: "テレビ", radio: "ラジオ", event: "イベント", festival: "フェス", fanclub: "ファンクラブ", stage: "舞台" };

/** 最初の文（「。」まで）。名前の中の「。」（モーニング娘。など）では切らない */
export function firstSentence(v: unknown): string {
  // かっこの中の「。」でも切らない（切ると、かっこが開いたままになる）
  const s = str(v);
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    if ("（「『".includes(s[i]!)) depth++;
    else if ("）」』".includes(s[i]!)) depth = Math.max(0, depth - 1);
    else if (s[i] === "。" && depth === 0 && s[i - 1] !== "娘") return s.slice(0, i);
  }
  return s.replace(/([^娘])。$/, "$1");
}

export const nameJa = (d: D | undefined) => str(d?.name?.ja ?? d?.name ?? d?.title ?? d?.id);

export function titleOf(d: D): string {
  if (d.type === "performance") {
    const tour = d.tour ? byId.get(d.tour)?.data : undefined;
    if (d.name) return nameJa(d);
    if (tour) return nameJa(tour);
    // 名前もツアーもない公演は、会場と種類から呼ぶ（例: 新天地 ARK でのコンサート）
    const venue = nameJa(byId.get(str(d.venue))?.data);
    return venue ? `${venue}${/[\x21-\x7e]$/.test(venue) ? " " : ""}での${PERF_KIND[str(d.kind)] ?? "公演"}` : PERF_KIND[str(d.kind)] ?? "公演";
  }
  if (d.type === "source") return str(d.title);
  if (d.name || d.title) return nameJa(d);
  // 名前のない種類は、日付と内容の最初の文から作る
  const short = (v: unknown) => {
    const first = firstSentence(v);
    return first.length > 40 ? `${first.slice(0, 39)}…` : first;
  };
  if (d.type === "milestone") return short(d.description) || str(d.id);
  if (d.type === "distribution") return `${dot(str(d.date).replace(/\?$/, ""))} ${short(d.description)}`.trim();
  if (d.type === "quote" || d.type === "news") return `${dot(str(d.date).replace(/\?$/, ""))} ${short(d.summary)}`.trim();
  // 出演は番組の名前、掲載は本・雑誌の名前から作る
  const of = byId.get(str(d.type === "appearance" ? d.production : d.publication))?.data;
  if (d.type === "appearance" && of) return `${nameJa(of)}${d.episode ? `「${str(d.episode)}」` : ""}（${dot(d.date)}）`;
  if (d.type === "feature" && of) return `${nameJa(of)} での掲載`;
  return str(d.id);
}

/** 公演の会場と回（同じ日の昼夜を見分ける） */
export const whereOf = (d: D) => [nameJa(byId.get(str(d.venue))?.data), str(d.slot)].filter(Boolean).join(" ");

/** 実体の URL（base 付き） */
export const href = (id: string) => withBase(pathOfId(id));

/** 実体へのリンク。ない ID は文字だけ */
export function link(id: unknown, text?: string): string {
  const s = str(id);
  const e = byId.get(s.split("#")[0]!);
  const label = esc(text ?? (e ? titleOf(e.data) : s));
  return e ? `<a href="${href(s)}">${label}</a>` : label;
}

// ---------- 確認状態と出典の番号（D-082: 未確認と食い違いにだけ印を付ける） ----------
export class Notes {
  list: string[] = [];
  d: D;
  constructor(d: D) {
    this.d = d;
    for (const s of (d.sources as D[] | undefined) ?? []) this.list.push(str(s.ref));
  }
  get status() {
    return statuses.get(str(this.d.id));
  }
  private fieldsOf(key: string) {
    return (this.status?.fields ?? []).filter((f) => f.path === key || f.path.startsWith(key + ".") || f.path.startsWith(key + "["));
  }
  /** 項目の出典の番号（小さい順） */
  nums(key: string): number[] {
    const refs = new Set<string>();
    for (const f of this.fieldsOf(key)) for (const s of f.supports) refs.add(s.ref);
    return [...refs].map((r) => this.list.indexOf(r) + 1).filter((n) => n > 0).sort((a, b) => a - b);
  }
  sup(nums: number[]): string {
    return nums.length ? `<sup class="fn">${nums.map((n) => `<a href="#src-${n}">[${n}]</a>`).join("")}</sup>` : "";
  }
  /** 表の全行（keys）の出典が同じなら、その印（表の上に 1 度だけ出す）。違えば空 */
  common(keys: string[]): string {
    if (keys.length < 2) return "";
    const sets = keys.map((k) => this.nums(k).join(","));
    return sets[0] && sets.every((x) => x === sets[0]) ? this.sup(this.nums(keys[0]!)) : "";
  }
  /** 項目（先頭のキー）の印と出典の番号。noRefs は、表の上に共通の印を出したときに番号を省く */
  mark(key: string, noRefs = false): string {
    const fields = this.fieldsOf(key);
    const sup = noRefs ? "" : this.sup(this.nums(key));
    let badge = "";
    if (fields.some((f) => f.state === "conflict")) badge = `<span class="st st-conflict">食い違いあり</span>`;
    else if (fields.some((f) => f.state === "missing")) badge = `<span class="st st-missing">出典なし</span>`;
    else if (fields.some((f) => f.state === "unverified")) badge = `<span class="st st-unverified">未確認</span>`;
    const resolved = fields.find((f) => f.resolvedConflict);
    const note = resolved ? `<span class="resolved">※出典により値が異なる。${esc(resolved.resolvedConflict)}</span>` : "";
    return `${sup}${badge}${note}`;
  }
  rate(): string {
    const c = this.status?.counts;
    if (!c) return "";
    const total = c.verified + c.unverified + c.conflict + c.missing;
    return `確認済み ${c.verified} / ${total} 項目`;
  }
  sourcesHtml(): string {
    if (!this.list.length) return "";
    const items = this.list
      .map((ref, i) => {
        const s = byId.get(ref)?.data as D | undefined;
        if (!s) return `<li id="src-${i + 1}">${esc(ref)}</li>`;
        const url = s.url ? ` <a href="${esc(s.url)}" rel="nofollow">⇒サイトへ</a>` : "";
        return `<li id="src-${i + 1}"><span class="rank rank-${esc(s.reliability)}">${esc(s.reliability)}</span><a href="${href(ref)}">${esc(s.title)}</a>${s.publisher ? `（${esc(s.publisher)}）` : ""}${url}</li>`;
      })
      .join("");
    return `<h2 class="band">出典</h2><ol class="sources">${items}</ol><p class="small">※ A・B は公式や報道などの確かな出典、C・D は参考程度の出典です${T("☆", "。")}</p>`;
  }
}

/** ページの下: 確認済みの割合、最終更新、履歴、誤りの報告（PLAN §9.1） */
export function pageFoot(d: D, n: Notes): string {
  const file = byId.get(str(d.id))?.file;
  const issue = (template: string, title: string) => esc(`${REPO}/issues/new?${new URLSearchParams({ template, title: `${title}: ${titleOf(d)}`, target: str(d.id) })}`);
  const parts = [
    n.rate(),
    d.updated ? `最終更新 ${dot(d.updated)}` : "",
    `<a href="${REPO}/commits/main/${esc(file)}">このページの更新履歴</a>`,
    `<a href="${REPO}/blob/main/${esc(file)}">データ</a>`,
    `<a href="${issue("info.yml", "情報の提供")}">${T("情報をお持ちの方はぜひ！", "情報を提供する")}</a>`,
    `<a href="${issue("correction.yml", "誤りの報告")}">${T("間違いを見つけたら教えてください！", "間違いがありましたらお知らせください")}</a>`,
  ];
  return `<div class="page-foot"><p>${parts.filter(Boolean).join(" ／ ")}</p></div>`;
}

export function creditsLine(work: D | undefined, rec: D | undefined): string {
  const parts = new Map<string, string[]>();
  for (const c of [...((work?.credits as D[]) ?? []), ...((rec?.credits as D[]) ?? [])]) {
    const r = ROLE[str(c.role)];
    if (!r) continue;
    const who = esc(c.as ?? nameJa(byId.get(str(c.ref))?.data));
    const names = parts.get(r) ?? [];
    if (!names.includes(who)) parts.set(r, [...names, who]);
  }
  return [...parts].map(([r, names]) => `${r}：${names.join("、")}`).join("　");
}
