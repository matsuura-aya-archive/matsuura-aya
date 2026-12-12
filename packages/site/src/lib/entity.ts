// 実体のページの部品（#169。D-081、D-082、D-083、PLAN §9.1）。
// どの種類も、基本データの表、種類ごとの段（トラック、曲順、章、歌唱の記録など）、出典、関連するページ、変更の履歴の順に出す
import { execFileSync } from "node:child_process";
import { ENTITY_TYPES, leaves, REF_RE, type FieldState } from "@aya/schema";
import { all, byDate, byId, entities, REPO_ROOT, statuses, str, workOfRecording, type D } from "./data.ts";
import { dot, esc, firstSentence, href, link, nameJa, REPO, span, T, titleOf } from "./html.ts";
import type { Notes } from "./html.ts";
import { licensedFields } from "./license.ts";
import { urlDir, withBase } from "./urls.ts";

// ---------- 画面の言葉（ファンの言葉。D-082） ----------
export const TYPE_LABEL: Record<string, string> = {
  person: "人物", group: "グループ", organization: "会社・団体", work: "楽曲", recording: "音源", "release-group": "作品",
  release: "盤", tour: "ツアー", performance: "ライブ・出演", venue: "会場", production: "番組・舞台", appearance: "出演",
  publication: "雑誌・本", feature: "掲載", award: "受賞", milestone: "出来事", quote: "発言", "cultural-reference": "文化的影響",
  news: "ニュース", source: "出典",
};

const FIELD_LABEL: Record<string, string> = {
  birth_date: "生年月日", birthplace: "出身地", real_name: "本名", schools: "出身校", periods: "活動期間", affiliations: "所属",
  relation_to_matsuura: "松浦亜弥との関わり", kind: "種類", artist_credit: "名義", first_release_date: "発売日", series_number: "番号",
  release_group: "作品", edition: "盤", format: "形態", catalog_number: "品番", jan: "JAN", release_date: "発売日", price: "価格",
  price_at_release: "発売時の価格", label: "レーベル", bonus: "特典", streaming: "配信", work: "楽曲", version: "バージョン",
  version_label: "バージョンの表記", duration: "長さ", credits: "クレジット", tour: "ツアー", date: "日付", slot: "回", venue: "会場",
  performers: "出演", setlist_basis: "曲順の根拠", attendance_reported: "動員（報道）", duration_minutes: "時間（分）", video: "映像化",
  appearance: "出演の回", production: "番組・舞台", organizations: "放送局・制作", period: "期間", regular: "レギュラー",
  schedule: "放送枠", theme_songs: "主題歌", matsuura_role: "松浦亜弥の役割", description: "内容", related: "関連",
  reported_only: "報道のみ", speaker: "話者", summary: "要旨", excerpt: "発言", context: "状況", from: "出どころ", members: "メンバー",
  relations: "松浦亜弥との関係", prefecture: "都道府県", address: "所在地", capacity: "収容人数", coordinates: "座標", episode: "回",
  recorded: "収録日", role: "役", billing: "扱い", jasrac_code: "JASRAC 作品コード", lyrics_url: "歌詞", cover_of: "原曲",
  chart: "チャート", tie_ups: "タイアップ", note: "備考", apple_music: "Apple Music", youtube: "YouTube", peak: "最高位",
  weeks: "登場週数", magazine: "雑誌", issue: "号", isbn: "ISBN", publisher: "出版社", photographer: "撮影", publication: "掲載された本・雑誌", pages: "ページ",
};

const VALUE_LABEL: Record<string, Record<string, string>> = {
  kind: {
    single: "シングル", album: "アルバム", best: "ベスト", compilation: "オムニバス", "digital-single": "配信シングル", ep: "EP",
    video: "映像作品", "tv-program": "テレビ番組", "radio-program": "ラジオ番組", drama: "ドラマ", film: "映画", stage: "舞台",
    cm: "CM", web: "Web", concert: "コンサート", tv: "テレビ", radio: "ラジオ", event: "イベント", festival: "フェス",
    fanclub: "ファンクラブ", solo: "単独", joint: "合同", "dinner-show": "ディナーショー", agency: "事務所", label: "レーベル",
    "production-company": "制作会社", broadcaster: "放送局", publisher: "出版社", career: "活動", release: "発売",
    performance: "出演", personal: "私生活", group: "グループ", unit: "ユニット", shuffle: "シャッフルユニット",
    project: "プロジェクト", magazine: "雑誌", photobook: "写真集", book: "書籍", mook: "ムック", cover: "表紙", gravure: "グラビア",
    interview: "インタビュー", article: "記事", announcement: "告知", other: "その他",
  },
  billing: { regular: "レギュラー", host: "司会", guest: "ゲスト", lead: "主演", supporting: "共演", cameo: "特別出演", other: "その他" },
  format: { cd: "CD", "cd+dvd": "CD＋DVD", "cd+blu-ray": "CD＋Blu-ray", dvd: "DVD", "blu-ray": "Blu-ray", vhs: "VHS", cassette: "カセット", vinyl: "アナログ盤", digital: "配信", other: "その他" },
  section: { opening: "オープニング", main: "本編", encore: "アンコール", "double-encore": "ダブルアンコール", medley: "メドレー", other: "その他" },
  role: {
    lyricist: "作詞", composer: "作曲", arranger: "編曲", producer: "プロデュース", director: "監督", performer: "演奏",
    chorus: "コーラス", programming: "プログラミング", "recording-engineer": "録音", "mixing-engineer": "ミックス",
    choreographer: "振付", other: "その他", management: "事務所", label: "レーベル",
  },
  setlist_basis: { complete: "実際の公演の曲順", video: "映像作品の章の順（抜けや入れ替えがありうる）" },
  version: { original: "オリジナル", instrumental: "インストゥルメンタル", remix: "リミックス", live: "ライブ", other: "別バージョン" },
  tax: { included: "税込", excluded: "税抜", unknown: "税込・税抜の別は不明" },
  day: { mon: "月", tue: "火", wed: "水", thu: "木", fri: "金", sat: "土", sun: "日" },
};
export const valueLabel = (field: string, v: unknown) => VALUE_LABEL[field]?.[str(v)] ?? str(v);

const STATE_LABEL: Record<FieldState, string> = { verified: "確認済み", unverified: "未確認", conflict: "食い違いあり", missing: "出典なし" };

// ---------- 値の表示 ----------
const DATE_FIELDS = new Set(["birth_date", "first_release_date", "release_date", "date", "recorded", "from", "to", "as_of", "published", "accessed"]);

/** 日付（STYLE §3）。範囲は「A〜B」、幅のある 1 日は「A〜B のいずれか」、不確実は「（不確実）」 */
export function fmtDate(v: unknown): string {
  const s = str(v);
  const one = /^\[(.+)\.\.(.+)\]$/.exec(s);
  if (one) return `${dot(one[1])}〜${dot(one[2])}のいずれか`;
  const range = s.split("/");
  if (range.length === 2) return `${range[0] === ".." ? "" : dot(range[0])}〜${range[1] === ".." ? "" : dot(range[1])}`;
  return s.endsWith("?") ? `${dot(s.slice(0, -1))}（不確実）` : dot(s);
}
const fmtSpan = (from: unknown, to: unknown) => /^\[/.test(str(from)) || /^\[/.test(str(to)) ? [from && `${fmtDate(from)}から`, to && `${fmtDate(to)}まで`].filter(Boolean).join("、") : from && str(from) === str(to) ? fmtDate(from) : `${from ? fmtDate(from) : ""}〜${to ? fmtDate(to) : ""}`;

/** 参照（`performances/x#3` は曲順の何曲目か） */
export function refLink(id: string): string {
  const [base, anchor] = id.split("#");
  const target = byId.get(base!)?.data as D | undefined;
  if (!target) return esc(id);
  if (anchor && target.type === "performance") {
    const item = ((target.setlist as D[] | undefined) ?? []).find((s) => String(s.order) === anchor);
    const song = item?.work ? titleOf(byId.get(str(item.work))?.data as D) : str(item?.title) || `#${anchor}`;
    return `<a href="${href(id)}">${esc(`${titleOf(target)}（${dot(target.date)}）の「${song}」`)}</a>`;
  }
  return link(id);
}

const nameOrLink = (as: unknown, ref: unknown) => (ref ? link(ref, str(as) || undefined) : esc(as));

export function artistCredit(o: D | undefined): string {
  const parts = (o?.parts as D[] | undefined) ?? [];
  if (!parts.length) return esc(o?.text);
  return parts.map((p) => `${nameOrLink(p.as, p.ref)}${esc(p.join)}`).join("");
}

export function renderValue(v: unknown, field = ""): string {
  if (Array.isArray(v)) return v.map((x) => renderValue(x, field)).join("、");
  if (v && typeof v === "object") {
    const o = v as D;
    switch (field) {
      case "price":
      case "price_at_release":
        return `${Number(o.yen).toLocaleString("ja-JP")}円（${valueLabel("tax", o.tax)}）`;
      case "period":
      case "periods":
        return `${fmtSpan(o.from, o.to)}${o.note ? `（${esc(o.note)}）` : ""}`;
      case "affiliations":
        return `${refLink(str(o.organization))}（${esc(valueLabel("role", o.role))}${o.from || o.to ? `、${fmtSpan(o.from, o.to)}` : ""}）`;
      case "chart":
        return `${esc(o.chart)} 最高 <strong>${esc(o.peak)} 位</strong>${o.weeks ? `（登場 ${esc(o.weeks)} 週）` : ""}${o.note ? `（${esc(o.note)}）` : ""}`;
      case "streaming":
        return Object.entries(o)
          .filter(([, u]) => u)
          .map(([k, u]) => `<a href="${esc(u)}" rel="nofollow">${FIELD_LABEL[k] ?? esc(k)}</a>`)
          .join("、");
      case "credits":
        return `${esc(valueLabel("role", o.role))}：${nameOrLink(o.as, o.ref)}`;
      case "artist_credit":
        return artistCredit(o);
      case "schedule": {
        const days = ((o.days as string[] | undefined) ?? []).map((d) => valueLabel("day", d)).join("・");
        return `${fmtDate(o.as_of)} 時点：${days}${o.time ? ` ${esc(o.time)}` : ""}${o.note ? `（${esc(o.note)}）` : ""}`;
      }
      case "members":
        return `${refLink(str(o.person))}${o.from || o.to ? `（${fmtSpan(o.from, o.to)}）` : ""}`;
      case "coordinates":
        return esc([o.lat, o.lon].filter((x) => x !== undefined).join(", "));
      default:
        return Object.entries(o)
          .filter(([, x]) => x !== null && x !== undefined && x !== "")
          .map(([k, x]) => `${FIELD_LABEL[k] ?? esc(k)}：${renderValue(x, k)}`)
          .join("、");
    }
  }
  const s = str(v);
  if (REF_RE.test(s)) return refLink(s);
  if (typeof v === "boolean") return v ? "はい" : "いいえ";
  if (DATE_FIELDS.has(field)) return fmtDate(s);
  if (/^https?:\/\//.test(s)) return `<a href="${esc(s)}" rel="nofollow">${esc(s)}</a>`;
  return esc(valueLabel(field, s));
}

// ---------- 基本データの表 ----------
/** 表に出さない項目（名前は題名、表にするものは別の段、出典は下にまとめる） */
const SKIP = new Set(["id", "type", "name", "aliases", "external_ids", "sources", "conflicts", "updated", "body", "imported_from", "redirects", "tracks", "chapters", "setlist", "setlist_basis", "streaming", "private_copy", "tier"]);
/** 配列の項目ごとに確認状態を持つときの鍵（STYLE の supports のパス） */
const keyOf = (o: D) => o.organization ?? o.role ?? o.person ?? o.as_of ?? o.kind ?? o.production;

/** 表で先に出す項目（日付と場所を先に。残りはデータの順） */
const FIRST = ["date", "slot", "venue", "release_group", "edition", "format", "catalog_number", "release_date", "work", "version", "kind"];
const order = (k: string) => (FIRST.includes(k) ? FIRST.indexOf(k) : FIRST.length);

export function basicRows(d: D, n: Notes, skip: Set<string> = new Set()): string {
  let rows = "";
  for (const [k, v] of Object.entries(d).sort(([a], [b]) => order(a) - order(b))) {
    if (SKIP.has(k) || skip.has(k)) continue;
    if (v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) continue;
    if (typeof v === "boolean" && !v) continue;
    let cell: string;
    if (Array.isArray(v) && v.some((x) => x && typeof x === "object")) {
      const keyed = v.some((x) => keyOf(x as D) !== undefined);
      cell = v.map((x) => `${renderValue(x, k)}${keyed && keyOf(x as D) !== undefined ? n.mark(`${k}[${str(keyOf(x as D))}]`) : ""}`).join("<br>");
      if (!keyed) cell += n.mark(k);
    } else if (k === "performers" || k === "video" || k === "related" || k === "members") {
      cell = (v as unknown[]).map((x) => renderValue(x, k)).join("、") + n.mark(k);
    } else {
      cell = renderValue(v, k) + n.mark(k);
    }
    rows += `<tr><th>${FIELD_LABEL[k] ?? esc(k)}</th><td>${cell}</td></tr>`;
  }
  return rows;
}

// ---------- 名前の読みと外部のデータベース ----------
export function readingLine(d: D, n: Notes): string {
  const name = (d.name as D | null | undefined) ?? {};
  const parts = [esc(name.kana), name.romaji ? `<span class="roman">${esc(name.romaji)}</span>` : "", name.en && name.en !== name.romaji ? `<span class="roman">${esc(name.en)}</span>` : ""].filter(Boolean);
  const mark = name.ja ? n.mark("name") : "";
  // 読みのない名前は、印だけが浮かないように「名前の出典」と添える
  if (!parts.length) return mark ? `<span class="small">名前の出典</span>${mark}` : "";
  return `${parts.join("　")}${mark}`;
}

const MB_TYPE: Record<string, string> = {
  person: "artist", group: "artist", organization: "label", work: "work", recording: "recording", "release-group": "release-group",
  release: "release", venue: "place", tour: "series",
};
const EXTERNAL: Record<string, [string, (v: string, type: string) => string | null]> = {
  wikidata: ["Wikidata", (v) => `https://www.wikidata.org/wiki/${v}`],
  ndl: ["国立国会図書館サーチ", (v) => (/^R\d+-I\d+$/.test(v) ? `https://ndlsearch.ndl.go.jp/books/${v}` : null)],
  musicbrainz: ["MusicBrainz", (v, type) => (MB_TYPE[type] ? `https://musicbrainz.org/${MB_TYPE[type]}/${v}` : null)],
};
export function externalUrls(d: D): string[] {
  return Object.entries((d.external_ids as D | undefined) ?? {})
    .map(([k, v]) => (v && EXTERNAL[k] ? EXTERNAL[k][1](str(v), str(d.type)) : null))
    .filter((u): u is string => !!u);
}
export function externalLinks(d: D): string {
  return Object.entries((d.external_ids as D | undefined) ?? {})
    .filter(([, v]) => v)
    .map(([k, v]) => {
      const url = EXTERNAL[k]?.[1](str(v), str(d.type));
      return url ? `<a href="${esc(url)}" rel="nofollow">${EXTERNAL[k]![0]}</a>` : `${esc(k)}：${esc(v)}`;
    })
    .join("　");
}

// ---------- 公式のプレーヤー（D-083: 押すまで外部に送らない。player.js が差し込む） ----------
function embedOf(kind: string, url: string): { src: string; h: number } | null {
  if (kind === "apple_music" && url.startsWith("https://music.apple.com/")) {
    return { src: url.replace("https://music.apple.com/", "https://embed.music.apple.com/"), h: url.includes("?i=") ? 175 : 450 };
  }
  const yt = kind === "youtube" ? /[?&]v=([\w-]{6,})/.exec(url)?.[1] ?? /youtu\.be\/([\w-]{6,})/.exec(url)?.[1] : undefined;
  return yt ? { src: `https://www.youtube-nocookie.com/embed/${yt}`, h: 0 } : null;
}
export function playersHtml(streaming: D | undefined, label = ""): string {
  return Object.entries(streaming ?? {})
    .filter(([, u]) => u)
    .map(([k, u]) => {
      const e = embedOf(k, str(u));
      const name = FIELD_LABEL[k] ?? esc(k);
      const open = `<a href="${esc(u)}" rel="nofollow">${name}で開く</a>`;
      if (!e) return `<p class="player">${open}</p>`;
      return `<div class="player"><button type="button" class="player-btn" data-src="${esc(e.src)}" data-h="${e.h}">▶ ${label ? `${esc(label)}を` : ""}${name}で聴く・見る</button> <span class="small">${open}　※押すと ${name} のプレーヤーを読み込みます</span></div>`;
    })
    .join("");
}

// ---------- トラック・章・曲順 ----------
const trackKey = (t: D) => (typeof t.disc === "number" && t.disc > 1 ? `${t.disc}.${str(t.no)}` : str(t.no));
const trackNo = (t: D) => (typeof t.disc === "number" && t.disc > 1 ? `${t.disc}-${str(t.no)}` : str(t.no));

export function creditsOf(work: D | undefined, rec: D | undefined, extra: D[] = []): string {
  const parts = new Map<string, string[]>();
  for (const c of [...((work?.credits as D[]) ?? []), ...((rec?.credits as D[]) ?? []), ...extra]) {
    const r = valueLabel("role", c.role);
    const who = nameOrLink(c.as ?? nameJa(byId.get(str(c.ref))?.data), c.ref);
    const names = parts.get(r) ?? [];
    if (!names.includes(who)) parts.set(r, [...names, who]);
  }
  return [...parts].map(([r, names]) => `${esc(r)}：${names.join("、")}`).join("　");
}

/** 全行の出典が同じときの、表の上の 1 行（D-114） */
const commonLine = (sup: string) => (sup ? `<p class="small">出典（全行）${sup}</p>` : "");

export function tracksHtml(d: D, n: Notes): string {
  const all_ = (d.tracks as D[] | undefined) ?? [];
  const common = n.common(all_.map((t) => `tracks[${trackKey(t)}]`));
  const rows = all_
    .map((t) => {
      const rec = byId.get(str(t.recording))?.data as D | undefined;
      const work = byId.get(str(rec?.work ?? t.work))?.data as D | undefined;
      const ver = rec?.version && rec.version !== "original" ? ` <span class="ver">${esc(rec.version_label ?? valueLabel("version", rec.version))}</span>` : "";
      const title = work ? link(work.id) : rec ? link(rec.id) : esc(t.title);
      const recLink = rec && work ? ` <a class="small" href="${href(str(rec.id))}">［音源］</a>` : "";
      return `<tr><td class="num">${trackNo(t)}</td><td class="title">${title}${ver}${recLink}${n.mark(`tracks[${trackKey(t)}]`, !!common)}<div class="credit">${creditsOf(work, rec, (t.credits as D[]) ?? [])}</div></td><td class="num">${esc(rec?.duration ?? "")}</td></tr>`;
    })
    .join("");
  return rows ? `${commonLine(common)}<table class="list tracks"><thead><tr><th>No.</th><th>曲名</th><th>長さ</th></tr></thead><tbody>${rows}</tbody></table>` : "";
}

export function chaptersHtml(d: D, n: Notes): string {
  const all_ = (d.chapters as D[] | undefined) ?? [];
  const common = n.common(all_.map((c) => `chapters[${trackKey(c)}]`));
  const rows = all_
    .map((c) => {
      const key = trackKey(c);
      const what = c.performance ? refLink(str(c.performance)) : esc(c.title);
      return `<tr id="ch-${esc(key)}"><td class="num">${trackNo(c)}</td><td class="title">${what}${n.mark(`chapters[${key}]`, !!common)}</td><td class="num">${esc(c.duration ?? "")}</td></tr>`;
    })
    .join("");
  return rows ? `${commonLine(common)}<table class="list tracks"><thead><tr><th>No.</th><th>内容</th><th>長さ</th></tr></thead><tbody>${rows}</tbody></table>` : "";
}

/** 曲順（試作の形: 区切りの帯、歌唱はソロ以外だけ、映像化の章） */
export function setlistHtml(d: D, n: Notes): string {
  const setlist = (d.setlist as D[] | undefined) ?? [];
  if (!setlist.length) return "";
  // 映像化の章。盤が 1 つなら見出しに品番を出し、欄は章の番号だけにする
  const chapterOf = new Map<string, string>();
  const videos = ((d.video as string[] | undefined) ?? []).filter((v) => ((byId.get(v)?.data.chapters as D[] | undefined) ?? []).length);
  for (const v of videos) {
    const rel = byId.get(v)!.data as D;
    for (const c of (rel.chapters as D[] | undefined) ?? []) {
      const p = str(c.performance);
      const label = videos.length > 1 ? `${esc(rel.catalog_number ?? titleOf(rel))} ` : "";
      if (p.startsWith(`${str(d.id)}#`)) chapterOf.set(p.split("#")[1]!, `<a href="${href(v)}#ch-${trackKey(c)}">${label}${trackNo(c)}</a>`);
    }
  }
  const videoHead = videos.length === 1 ? `映像の章<br><span class="mono">${esc(byId.get(videos[0]!)!.data.catalog_number ?? "")}</span>` : "映像の章";
  const everyone = new Set((d.performers as string[] | undefined) ?? []);
  const isAll = (ps: string[]) => everyone.size > 1 && ps.length === everyone.size && ps.every((p) => everyone.has(p));
  const solo = (ps: string[]) => ps.length === 1 && ps[0] === "people/matsuura-aya";
  const hasVideo = chapterOf.size > 0;
  const common = n.common(setlist.map((x) => `setlist[${str(x.order)}]`));
  let last = "";
  const rows = setlist
    .map((s) => {
      const sec = str(s.section);
      const head = sec && sec !== last && sec !== "main" ? `<tr class="sec"><td colspan="${hasVideo ? 4 : 3}">― ${esc(valueLabel("section", sec))} ―</td></tr>` : "";
      if (sec) last = sec;
      const ps = ((s.performers as string[] | undefined) ?? []).map(String);
      const who = !ps.length || solo(ps) ? "" : isAll(ps) ? "出演者全員" : ps.map((p) => link(p)).join("、");
      const note = [s.medley ? `メドレー：${esc(s.medley)}` : "", s.partial ? "一部だけ" : "", esc(s.note)].filter(Boolean).join("。");
      const key = str(s.order);
      const song = s.work ? link(s.work) : esc(s.title);
      return `${head}<tr id="${esc(key)}"><td class="num">${esc(key)}</td><td class="title">${song}${n.mark(`setlist[${key}]`, !!common)}${note ? `<div class="credit">${note}</div>` : ""}</td><td class="who">${who}</td>${hasVideo ? `<td class="num">${chapterOf.get(key) ?? ""}</td>` : ""}</tr>`;
    })
    .join("");
  return `${commonLine(common)}<table class="list setlist"><thead><tr><th>No.</th><th>曲</th><th>歌唱（松浦亜弥のソロ以外）</th>${hasVideo ? `<th>${videoHead}</th>` : ""}</tr></thead><tbody>${rows}</tbody></table>`;
}

/** 本文（Markdown の段落。今のデータは地の文だけ） */
export function bodyHtml(d: D, n: Notes): string {
  const body = str(d.body).trim();
  if (!body) return "";
  const ps = body.split(/\n\s*\n/).map((p) => esc(p.trim()).replace(/\n/g, "<br>"));
  ps[ps.length - 1] += n.mark("body");
  return ps.map((p) => `<p>${p}</p>`).join("");
}

// ---------- 番組の時期 ----------
/** 番組に出演した回（日付の順） */
export const appearancesOf = (id: string): D[] => all("appearance").map((e) => e.data as D).filter((a) => a.production === id).sort((a, b) => byDate(a.date, b.date));
/** 番組・舞台の時期。放送・公開の期間がなければ、登録した出演の日付から出す（番組の期間と読まれないように「出演」を付ける）。date は並べるための始めの日付 */
export function productionWhen(d: D): { date: string; text: string } {
  if (d.period) return { date: str(d.period.from), text: span(d.period.from, d.period.to, d.kind !== "film") };
  const dates = appearancesOf(str(d.id)).map((a) => str(a.date));
  return dates.length ? { date: dates[0]!, text: `出演 ${span(dates[0], dates.at(-1))}` } : { date: "", text: "" };
}

// ---------- 関係の逆引き ----------
export const backrefs = new Map<string, Set<string>>();
for (const e of entities) {
  const id = String(e.data.id);
  const add = (target: string) => {
    if (target === id) return;
    if (!backrefs.has(target)) backrefs.set(target, new Set());
    backrefs.get(target)!.add(id);
  };
  for (const leaf of leaves(e.data)) {
    for (const v of Array.isArray(leaf.value) ? leaf.value : [leaf.value]) if (typeof v === "string" && REF_RE.test(v)) add(v.split("#")[0]!);
  }
  for (const s of (e.data.sources as { ref: string }[] | undefined) ?? []) add(s.ref);
  // 名義は leaves では配列のままなので、別に読む
  for (const p of ((e.data.artist_credit as D | undefined)?.parts as D[] | undefined) ?? []) if (p.ref) add(str(p.ref));
}

/** 一覧で同じ題名の盤を見分ける */
export function listTitle(d: D): string {
  if (d.type === "release") {
    const tag = str(d.catalog_number) || valueLabel("format", d.format);
    return `${titleOf(d)}${d.edition ? ` ${d.edition}` : ""}${tag ? `（${tag}）` : ""}`;
  }
  if (d.type === "performance") return `${dot(d.date)} ${titleOf(d)}`;
  if (d.type === "milestone") return `${fmtDate(d.date)} ${firstSentence(d.description)}`;
  return titleOf(d);
}

/** 関連するページ（この実体を参照するもの）。種類ごとにまとめ、多い種類はたたむ */
export function backrefsHtml(id: string, exclude: Set<string> = new Set()): string {
  const back = [...(backrefs.get(id) ?? [])].filter((b) => !exclude.has(b)).map((b) => byId.get(b)?.data as D).filter(Boolean);
  if (!back.length) return "";
  let out = "";
  for (const type of ENTITY_TYPES) {
    const group = back.filter((b) => b.type === type).sort((a, b) => (type === "performance" || type === "milestone" || type === "appearance" ? byDate(a.date, b.date) : listTitle(a).localeCompare(listTitle(b), "ja")));
    if (!group.length) continue;
    // 番組と本は、時期・発売日を付けて古い順に並べる（日付のないものは最後）
    const when = (b: D) => (type === "production" ? productionWhen(b) : { date: str(b.release_date), text: dot(b.release_date) });
    const dated = type === "production" || type === "publication";
    if (dated) group.sort((a, b) => (when(a).date || "9999").localeCompare(when(b).date || "9999"));
    const items = group.map((b) => `<li>${dated && when(b).text ? `<span class="date">${when(b).text}</span> ` : ""}${link(b.id, listTitle(b))}</li>`).join("");
    const label = `${TYPE_LABEL[type]}（${group.length}）`;
    // 放送局や出版社のページは、番組や本の一覧が本体なので畳まない
    const fold = group.length > 12 && !(dated && byId.get(id)?.data.type === "organization");
    out += fold ? `<details><summary>${label}</summary><ul class="plain-list">${items}</ul></details>` : `<h3 class="sub">${label}</h3><ul class="plain-list">${items}</ul>`;
  }
  return out;
}

// ---------- CC0 で配れない項目（D-109） ----------
export function licenseHtml(d: D): string {
  return licensedFields(d)
    .map((l) => {
      const keys = [...new Set(l.fields.map((f) => f.split(/[.[]/)[0]!))].map((k) => LICENSE_LABEL[k] ?? FIELD_LABEL[k] ?? k);
      return `<p class="small">※ このページの${esc(keys.join("、"))}は、${esc(l.attribution)}（<a href="${l.license}">CC BY 4.0</a>）に由来します。ほかの項目と違い、使うときは出所の表示が必要です。</p>`;
    })
    .join("");
}
const LICENSE_LABEL: Record<string, string> = { name: "題名", aliases: "別の表記", external_ids: "書誌 ID", body: "メモ" };

// ---------- 項目ごとの確認状態 ----------
export function fieldStatusHtml(id: string): string {
  const s = statuses.get(id);
  if (!s?.fields.length) return "";
  const rows = s.fields
    .map((f) => {
      const note = f.resolvedConflict ? `（出典に食い違いあり。${esc(f.resolvedConflict)}）` : "";
      const srcs = f.supports.map((x) => link(x.ref)).join("、");
      return `<tr><td class="mono">${esc(f.path)}</td><td>${STATE_LABEL[f.state]}${note}</td><td>${srcs}</td></tr>`;
    })
    .join("");
  return `<details><summary>項目ごとの確認状態</summary><table class="list"><thead><tr><th>項目</th><th>状態</th><th>出典</th></tr></thead><tbody>${rows}</tbody></table></details>`;
}

// ---------- 変更の履歴（PLAN §9.1、§10.11。main へのマージの `Review: auto | human` を読む） ----------
type Change = { sha: string; date: string; subject: string; pr: string | null; review: "auto" | "human" | null };
const REVIEW_LABEL = { auto: "AI が作成（自動確認）", human: "人が確認済み" } as const;
const HISTORY_LIMIT = 20;
const history: Map<string, Change[]> = (() => {
  const byFile = new Map<string, Change[]>();
  const git = (args: string[]) => execFileSync("git", ["-C", REPO_ROOT, ...args], { maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString();
  try {
    if (git(["rev-parse", "--is-shallow-repository"]).trim() === "true") return byFile;
    const out = git(["log", "--format=%x1e%H%x1f%cs%x1f%s%x1f%b%x1f", "--name-only", process.env.AYA_DATA_REF ?? "HEAD", "--", "data/"]);
    for (const rec of out.split("\x1e").slice(1)) {
      const [sha, date, subject, body, files] = rec.split("\x1f") as [string, string, string, string, string];
      const review = (/^Review:\s*(auto|human)\s*$/m.exec(body)?.[1] as Change["review"] | undefined) ?? null;
      const pr = / \(#(\d+)\)$/.exec(subject)?.[1] ?? null;
      const change = { sha, date, subject: subject.replace(/ \(#\d+\)$/, "").replace(/^\w+(\([^)]*\))?!?:\s*/, ""), pr, review };
      for (const f of files.split("\n").map((x) => x.trim()).filter(Boolean)) {
        if (!byFile.has(f)) byFile.set(f, []);
        byFile.get(f)!.push(change);
      }
    }
  } catch {
    // 履歴を読めない環境（git のない取り出し）では出さない
  }
  return byFile;
})();

export function historyHtml(file: string): string {
  const changes = history.get(file) ?? [];
  if (!changes.length) return "";
  const rows = changes
    .slice(0, HISTORY_LIMIT)
    .map((c) => {
      const url = c.pr ? `${REPO}/pull/${c.pr}` : `${REPO}/commit/${c.sha}`;
      return `<tr><td class="num">${dot(c.date)}</td><td><a href="${url}">${esc(c.subject)}</a></td><td>${c.review ? REVIEW_LABEL[c.review] : "記録なし"}</td></tr>`;
    })
    .join("");
  const more = changes.length > HISTORY_LIMIT ? `<p class="small">古い変更は <a href="${REPO}/commits/main/${esc(file)}">GitHub の履歴</a>にあります。</p>` : "";
  return `<details><summary>変更の履歴（${changes.length} 件）</summary><table class="list"><thead><tr><th>日付</th><th>変更</th><th>確認</th></tr></thead><tbody>${rows}</tbody></table>${more}</details>`;
}

// ---------- 楽曲のページの段（D-077: 他の歌手だけが歌った楽曲もページを作る） ----------
export const recordingsOfWork = new Map<string, D[]>();
for (const r of all("recording")) {
  const w = str(r.data.work);
  if (!w) continue;
  if (!recordingsOfWork.has(w)) recordingsOfWork.set(w, []);
  recordingsOfWork.get(w)!.push(r.data);
}
export const groupsOfWork = new Map<string, Set<string>>();
export const releasesOfRecording = new Map<string, Set<string>>();
for (const r of all("release")) {
  for (const t of (r.data.tracks as D[] | undefined) ?? []) {
    const rid = str(t.recording);
    const w = workOfRecording(rid) || str(t.work);
    if (rid) {
      if (!releasesOfRecording.has(rid)) releasesOfRecording.set(rid, new Set());
      releasesOfRecording.get(rid)!.add(str(r.data.id));
    }
    if (!w) continue;
    if (!groupsOfWork.has(w)) groupsOfWork.set(w, new Set());
    groupsOfWork.get(w)!.add(str(r.data.release_group));
  }
}

/** 一覧のページの URL（パンくず） */
export const listUrl = (type: string) => withBase(`${urlDir(type)}/`);

/** 調べ中の文（テーマの口調） */
export const pending = (a = "まだ調べ中です…(>_<)", b = "（調べ中）") => T(a, b);

