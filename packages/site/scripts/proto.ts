// Web の作り直し（#92）の見た目の試作。data/ から当時の個人サイト風の静的 HTML を作り、案ごとに CSS を替える。
// 使い捨て。採用する案が決まったら Astro で作り直し、このファイルは消す。
// 使い方: node packages/site/scripts/proto.ts <出力先>
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { loadDataset, validateDataset, worksSungByMatsuura, type EntityFile, type EntityStatus } from "@aya/schema";

const repo = join(import.meta.dirname, "../../..");
const out = process.argv[2] ?? join(repo, "packages/site/proto-dist");
// AYA_PROTO_REF（例: origin/main）を渡すと、作業コピーではなくその版の data/ と docs/universe から作る（試作をデータの最新に追従させる）
const ref = process.env.AYA_PROTO_REF;
const root = ref ? join(out, "..", "proto-src") : repo;
if (ref) {
  rmSync(root, { recursive: true, force: true });
  mkdirSync(root, { recursive: true });
  const tar = execFileSync("git", ["-C", repo, "archive", ref, "data", "docs/universe"], { maxBuffer: 1 << 30 });
  execFileSync("tar", ["-x", "-C", root], { input: tar });
}
const { entities, errors } = loadDataset(root);
const { statuses, dataset } = validateDataset(entities, errors);
const byId = dataset.byId as Map<string, EntityFile>;
// 一覧と件数には松浦が歌った楽曲だけを出す。ページはすべて作る（D-077）
const sung = worksSungByMatsuura(entities);
const sungWorks = () => all("work").filter((e) => sung.has(str(e.data.id)));

const REPO = "https://github.com/matsuura-aya-archive/matsuura-aya";
const SITE = "松浦亜弥 非公式情報アーカイブ";
// 自由文は当時のファンサイト風の口調（D-087）。データの記述は変えない
// テーマごとに文を切り替える（D-089）。2003 は ♪☆(^^) の口調、2008 は 2006〜09 年の案内文の型
// （丁寧語で頼む形、記号は控えめ、顔文字は 1 ページに 1 つまで。docs/research/web/09-era-prose-2006-09.md）。
// 両方を HTML に入れ、body の class で片方を隠す（proto.css の .t03 / .t08）
const T = (a: string, b: string) => `<span class="t03">${a}</span><span class="t08">${b}</span>`;
const UNOFFICIAL = T(
  "当サイトはファンによる非公式のサイトです。松浦亜弥さんご本人・所属事務所さまとは一切関係ありません。",
  "当サイトは個人で運営している非公式のサイトです。松浦亜弥さん本人、所属事務所、レコード会社などとは一切関係ありません。",
);

// ---------- 小道具 ----------
type D = Record<string, any>;
const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const all = (type: string) => entities.filter((e) => e.data.type === type);
const slug = (id: string) => id.split("/")[1]!;
const nameJa = (d: D | undefined) => str(d?.name?.ja ?? d?.name ?? d?.title ?? d?.id);
function dot(date: unknown): string {
  const s = str(date);
  if (!s) return "";
  const range = s.match(/^\[(.+)\.\.(.+)\]$/);
  if (range) return `${dot(range[1])}〜${dot(range[2])}`;
  return s.replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$1.$2.$3").replace(/^(\d{4})-(\d{2})$/, "$1.$2");
}

const KIND_RG: Record<string, string> = {
  single: "シングル",
  album: "アルバム",
  best: "ベスト",
  compilation: "オムニバス",
  "digital-single": "配信シングル",
  video: "映像作品",
  other: "その他",
};
const FORMAT: Record<string, string> = {
  cd: "CD",
  dvd: "DVD",
  "cd+dvd": "CD＋DVD",
  digital: "配信",
  "blu-ray": "Blu-ray",
  vinyl: "アナログ盤",
  vhs: "VHS",
};
const ROLE: Record<string, string> = { lyricist: "作詞", composer: "作曲", arranger: "編曲", chorus: "コーラス", performer: "演奏", other: "その他" };
const VERSION: Record<string, string> = { instrumental: "インストゥルメンタル", remix: "リミックス", other: "別バージョン" };
const PERF_KIND: Record<string, string> = { concert: "コンサート", tv: "テレビ", radio: "ラジオ", event: "イベント", festival: "フェス", fanclub: "ファンクラブ", stage: "舞台" };
const SECTION: Record<string, string> = { main: "本編", encore: "アンコール", medley: "メドレー" };

// URL は読者向けの名前（D-081）。試作では種類の一部だけ作る
const URL_DIR: Record<string, string> = {
  "release-group": "discography",
  work: "songs",
  performance: "live",
};
function href(id: string, depth: number) {
  const e = byId.get(id);
  const dir = e ? URL_DIR[String(e.data.type)] : undefined;
  const up = "../".repeat(depth);
  return dir ? `${up}${dir}/${slug(id)}/` : null;
}
function link(id: unknown, depth: number, text?: string) {
  const s = str(id);
  const e = byId.get(s);
  const label = esc(text ?? (e ? titleOf(e.data) : s));
  const h = href(s, depth);
  return h ? `<a href="${h}">${label}</a>` : label;
}
function titleOf(d: D): string {
  if (d.type === "performance") {
    const tour = d.tour ? byId.get(d.tour)?.data : undefined;
    const base = d.name ? nameJa(d) : tour ? nameJa(tour) : "公演";
    return base;
  }
  if (d.type === "source") return str(d.title);
  return nameJa(d);
}

/** 公演の会場と回（同じ日の昼夜を見分ける） */
function whereOf(d: D): string {
  return [nameJa(byId.get(str(d.venue))?.data), str(d.slot)].filter(Boolean).join(" ");
}

// ---------- 確認状態と出典の番号（D-082: 例外だけに印） ----------
class Notes {
  list: string[] = [];
  status: EntityStatus | undefined;
  d: D;
  constructor(d: D) {
    this.d = d;
    this.status = statuses.get(str(d.id));
    for (const s of (d.sources as D[] | undefined) ?? []) this.list.push(str(s.ref));
  }
  /** 項目（先頭のキー）の印と出典の番号 */
  mark(key: string): string {
    const fields = (this.status?.fields ?? []).filter((f) => f.path === key || f.path.startsWith(key + ".") || f.path.startsWith(key + "["));
    const refs = new Set<string>();
    for (const f of fields) for (const s of f.supports) refs.add(s.ref);
    const nums = [...refs].map((r) => this.list.indexOf(r) + 1).filter((n) => n > 0).sort((a, b) => a - b);
    const sup = nums.length ? `<sup class="fn">${nums.map((n) => `<a href="#src-${n}">[${n}]</a>`).join("")}</sup>` : "";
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
        const s = byId.get(ref)?.data;
        if (!s) return `<li id="src-${i + 1}">${esc(ref)}</li>`;
        const url = s.url ? ` <a href="${esc(s.url)}" rel="nofollow">⇒サイトへ</a>` : "";
        return `<li id="src-${i + 1}"><span class="rank rank-${esc(s.reliability)}">${esc(s.reliability)}</span>${esc(s.title)}${s.publisher ? `（${esc(s.publisher)}）` : ""}${url}</li>`;
      })
      .join("");
    return `<h2 class="band">出典</h2><ol class="sources">${items}</ol><p class="small">※ A・B は公式や報道などの確かな出典、C・D は参考程度の出典です${T("☆", "。")}</p>`;
  }
}

// ---------- 関係の逆引き ----------
const releasesOf = new Map<string, D[]>();
for (const r of all("release")) {
  const g = str(r.data.release_group);
  if (!releasesOf.has(g)) releasesOf.set(g, []);
  releasesOf.get(g)!.push(r.data);
}
const workOfRecording = (rid: string) => str(byId.get(rid)?.data.work);
const perfsOfWork = new Map<string, D[]>();
for (const p of all("performance")) {
  for (const s of (p.data.setlist as D[] | undefined) ?? []) {
    const w = str(s.work);
    if (!w) continue;
    if (!perfsOfWork.has(w)) perfsOfWork.set(w, []);
    const arr = perfsOfWork.get(w)!;
    if (!arr.includes(p.data)) arr.push(p.data);
  }
}
const groupsOfWork = new Map<string, Set<string>>();
for (const r of all("release")) {
  for (const t of (r.data.tracks as D[] | undefined) ?? []) {
    const w = workOfRecording(str(t.recording));
    if (!w) continue;
    if (!groupsOfWork.has(w)) groupsOfWork.set(w, new Set());
    groupsOfWork.get(w)!.add(str(r.data.release_group));
  }
}

// ---------- 履歴（Update 欄） ----------
function gitLines(args: string[]): string[] {
  try {
    return execFileSync("git", ["-C", repo, ...args], { encoding: "utf8", maxBuffer: 1 << 30 }).trim().split("\n").filter(Boolean);
  } catch {
    return [];
  }
}
// 日ごとに、追加・更新したファイルを data/ のフォルダ（種類）別に数えて文にする（D-087）
const KIND_LABEL: Record<string, string> = { "release-groups": "作品", releases: "盤", works: "楽曲", recordings: "音源", performances: "公演", sources: "出典", milestones: "出来事", people: "人物", groups: "グループ", tours: "ツアー", venues: "会場" };
const updates = (() => {
  const byDate = new Map<string, { a: Map<string, Set<string>>; m: Map<string, Set<string>> }>();
  let date = "";
  for (const l of gitLines(["log", ...(ref ? [ref] : []), "--format=@%cs", "--name-status", "--", "data/"])) {
    if (l.startsWith("@")) { date = l.slice(1); continue; }
    const [st, path] = l.split("\t");
    const dir = path?.split("/")[1];
    if (!dir || !KIND_LABEL[dir] || !path!.endsWith(".md") || path!.endsWith("README.md")) continue;
    if (!byDate.has(date)) byDate.set(date, { a: new Map(), m: new Map() });
    const e = byDate.get(date)!;
    const bucket = st === "A" ? e.a : st === "M" ? e.m : undefined;
    if (!bucket) continue;
    if (!bucket.has(dir)) bucket.set(dir, new Set());
    bucket.get(dir)!.add(path!);
  }
  return [...byDate.entries()].slice(0, 8).map(([date, e]) => {
    for (const [dir, s] of e.m) for (const x of e.a.get(dir) ?? []) s.delete(x);
    const part = (m: Map<string, Set<string>>, sp: string) => Object.keys(KIND_LABEL).filter((k) => m.get(k)?.size).map((k) => `${KIND_LABEL[k]}${sp}${m.get(k)!.size}${sp}件`).join("・");
    const [add3, mod3, add8, mod8] = [part(e.a, " "), part(e.m, " "), part(e.a, ""), part(e.m, "")];
    // 2003 は文（〜しました！）、2008 は体言止め（〜件追加）
    const t03 = [add3 && `${add3}を追加しました！`, mod3 && `${mod3}の情報を更新しました♪`].filter(Boolean).join("　");
    const t08 = [add8 && `${add8}追加`, mod8 && `${mod8}の情報を更新`].filter(Boolean).join("／");
    return { date, t03, t08, text: T(esc(t03), esc(t08)) };
  });
})();
const since = gitLines(["log", ...(ref ? [ref] : []), "--reverse", "--format=%cs"])[0] ?? "";

// ---------- 枠 ----------
// テーマは 2 つ（D-086）。同じ HTML を body の class で切り替え、選んだものは端末に覚える
const THEMES = [
  { key: "ab", name: "2003" },
  { key: "f", name: "2008" },
];
// メニューは英語の大文字（#92 のユーザーの判断）。左は現在地の判定に使う日本語の名前
// メニューは英語の大文字（#92 のユーザーの判断）。左は現在地の判定に使う日本語の名前
// 部分ごとの候補（#92）。先頭が今の形。決まったら固定して消す。[キー, 部分, 候補の説明]
const PARTS03: [string, string, string[]][] = [
  ["title", "ページの題名", ["黒い太字", "橙の太字＋二重線", "中央に☆題名☆"]],
  ["sideh", "左メニューの長さ", ["ページの下まで", "中身の分だけ"]],
  ["upd", "更新欄", ["全部見せる", "枠の中で流す"]],
];
const PARTS08: [string, string, string[]][] = [
  ["fpal", "配色", ["桃＋墨", "桃＋白", "空色＋桃", "黄橙"]],
  ["fwall", "壁紙", ["単色", "縦縞", "上からのぼかし"]],
  ["fhead", "題字", ["ぼかしの帯", "画像風（水玉と光沢）", "白地に題字"]],
  ["fnav", "上のメニュー", ["ぼかし", "光沢のボタン", "淡い地に区切り線"]],
  ["fband", "見出し", ["灰の帯＋左線", "色の光沢の帯", "■と点線"]],
  ["ftable", "表", ["横線だけ", "細い罫"]],
  ["fentr", "入口", ["箱", "点線の一覧"]],
  ["fside", "右の欄", ["角の丸い枠", "四角い枠＋色の頭"]],
  ["flink", "リンク", ["配色の色・下線なし", "青・下線あり"]],
  ["ftag", "種類の印", ["丸い淡色", "四角のべた塗り"]],
  ["ffoot", "フッター", ["濃い帯", "淡い帯", "線だけ"]],
  ["upd08", "更新欄", ["全部見せる", "枠の中で流す"]],
];
// 2006〜09 年の調査（07a の 3.4 節）に寄せた組み合わせ
const ERA08: Record<string, string> = { fpal: "b", fwall: "b", fhead: "b", fnav: "c", fband: "c", ftable: "b", fentr: "b", fside: "b", flink: "a", ftag: "b", ffoot: "c", upd08: "b" };
const DEF_PARTS = Object.fromEntries([...PARTS03, ...PARTS08].map(([k]) => [k, "a"]));
const partRows = (cls: string, parts: [string, string, string[]][]) =>
  parts.map(([k, n, o]) => `<tr class="${cls}"><td>${n}</td><td>${o.map((t, i) => `<button data-part="${k}" data-val="${"abcd"[i]}">${"ABCD"[i]} ${t}</button>`).join("")}</td></tr>`).join("");
// メニューは英語の大文字（#92 のユーザーの判断）。左は現在地の判定に使う日本語の名前
const MENU: [string, string, string][] = [
  ["トップ", "", "TOP"],
  ["ディスコグラフィ", "discography/", "DISCOGRAPHY"],
  ["楽曲", "songs/", "SONGS"],
  ["ライブ", "live/", "LIVE"],
  ["年表", "history/", "HISTORY"],
  ["出典", "sources/", "SOURCES"],
  ["網羅", "coverage/", "COVERAGE"],
  ["サイト", "about/", "ABOUT"],
  ["リンク", "link/", "LINK"],
];
const MENU_LATER: string[] = [];

const counts = {
  楽曲: sungWorks().length,
  作品: all("release-group").length,
  盤: all("release").length,
  公演: all("performance").length,
  出典: all("source").length,
};
const counter = (n: number) => `<span class="counter">${String(n).padStart(6, "0")}</span>`;

function layout(v: string, depth: number, path: string, title: string, body: string, current: string) {
  const up = "../".repeat(depth);
  const nav = MENU.map(([key, p, label]) => `<li${key === current ? ' class="cur"' : ""}><a href="${up}${p}">${label}</a></li>`).join("") +
    MENU_LATER.map((l) => `<li class="later"><span>${l}</span></li>`).join("");
  const knav = MENU.map(([, p, label], i) => `<li><a href="${up}${p}" accesskey="${i === 0 ? 0 : i}">[${i === 0 ? 0 : i}]${label}</a></li>`).join("");
  const themeLinks = THEMES.map((x) => `<a href="#" data-theme="${x.key}">${x.name}</a>`).join(" ");
  const u0 = updates[0];
  const ticker = u0
    ? T(
        `☆★ 松浦亜弥さんの非公式データベースへようこそ♪ ★☆　最終更新 ${dot(u0.date)}：${esc(u0.t03)}　☆★ データ（CC0）も文章（CC BY 4.0）も、自由に使ってくださいネ！ ★☆`,
        `☆ 松浦亜弥 非公式情報アーカイブ ☆　Last update ${dot(u0.date)}：${esc(u0.t08)}　データは CC0、文章は CC BY 4.0 です。ご自由にご利用ください。`,
      )
    : UNOFFICIAL;
  return `<!doctype html>
<html lang="ja" data-m="k">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(title)} - ${SITE}（試作）</title>
<link rel="stylesheet" href="${up}style.css">
</head>
<body class="v-ab">
<script>try{var t=localStorage.getItem("aya-theme");if(t)document.body.className="v-"+t}catch(e){}</script>
<div class="proto-bar">試作（#92）テーマ: ${themeLinks}</div>
<div class="page">
<header class="site-head">
<div class="logo"><a href="${up}">${SITE}</a></div>
<div class="logo-sub">Matsuura Aya Unofficial Archive</div>
</header>
<div class="ticker"><span>${ticker}</span></div>
<nav class="topnav" aria-label="メニュー（上）">${MENU.map(([key, p, label]) => `<a href="${up}${p}"${key === current ? ' class="cur"' : ""}>${label}</a>`).join("")}${MENU_LATER.map((l) => `<span class="later">${l}</span>`).join("")}</nav>
<div class="cols">
<nav class="side" aria-label="メニュー">
<div class="side-title">MENU</div>
<ul>${nav}</ul>
<div class="side-box cal-box"><div class="side-title">CALENDAR</div><div id="cal" data-up="${up}"></div></div>
<div class="side-box">
<div class="side-title">収録件数</div>
<dl class="counts">${Object.entries(counts).map(([k, n]) => `<dt>${k}</dt><dd>${counter(n)}</dd>`).join("")}</dl>
<p class="since">Since ${dot(since)}</p>
</div>
<div class="side-box">
<div class="mini-banner" title="88×31 のバナー（CSS で描画）">AYA<br>ARCHIVE</div>
<p class="small">${T("当サイトはリンクフリーです♪ ご報告は不要です！", "当サイトはリンクフリーです。ご連絡は不要です。")}</p>
</div>
<div class="side-box">
<div class="side-title">STYLE</div>
<p class="style-switch small">${themeLinks}</p>
</div>
</nav>
<main>
${body}
</main>
</div>
<nav class="kmenu" aria-label="メニュー（携帯）"><hr><ul>${knav}</ul></nav>
<footer class="site-foot">
<hr>
<p class="foot-counts">収録件数 ${Object.entries(counts).map(([k, n]) => `${k} ${counter(n)}`).join(" ")}　Since ${dot(since)}</p>
<p>${UNOFFICIAL}</p>
<p>Copyright (C) ${new Date().getFullYear()} ${SITE}（データは CC0 1.0、文章は CC BY 4.0、コードは MIT）</p>
<p class="small"><a href="${REPO}">リポジトリ</a> ／ この試作は tailnet の中だけで見られます</p>
</footer>
</div>
<script>
function markTheme(){var t=document.body.className.slice(2);document.querySelectorAll("[data-theme]").forEach(function(a){a.classList.toggle("on",a.getAttribute("data-theme")===t)});document.querySelectorAll("[data-ph03]").forEach(function(x){x.placeholder=x.getAttribute(t==="f"?"data-ph08":"data-ph03")})}
markTheme();
document.querySelectorAll("[data-theme]").forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();var t=a.getAttribute("data-theme");document.body.className="v-"+t;try{localStorage.setItem("aya-theme",t)}catch(_){}markTheme()})});
</script>
<script src="${up}cal.js"></script>
</body>
</html>`;
}

// ---------- ページ ----------
/** 日付のそろった出来事（「今日は何の日」とカレンダー） */
const dated = [
  ...all("release-group").map((e) => ({ d: str(e.data.first_release_date), t: `『${titleOf(e.data)}』発売（${KIND_RG[str(e.data.kind)] ?? ""}）`, u: `discography/${slug(str(e.data.id))}/` })),
  ...all("performance").map((e) => ({ d: str(e.data.date), t: `${titleOf(e.data)}${whereOf(e.data) ? `（${whereOf(e.data)}）` : ""}`, u: `live/${slug(str(e.data.id))}/` })),
  ...all("milestone").map((e) => ({ d: str(e.data.date), t: str(e.data.description), u: "" })),
].filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x.d));
function topPage(v: string) {
  const searchItems = [
    ...all("release-group").map((e) => ({ t: titleOf(e.data), k: str((e.data as D).name?.kana), r: str((e.data as D).name?.romaji), u: `discography/${slug(str(e.data.id))}/`, c: KIND_RG[str(e.data.kind)] ?? "作品" })),
    ...all("work").map((e) => ({ t: titleOf(e.data), k: str((e.data as D).name?.kana), r: str((e.data as D).name?.romaji) + " " + ((e.data.aliases as string[]) ?? []).join(" "), u: `songs/${slug(str(e.data.id))}/`, c: "楽曲" })),
    ...all("performance").map((e) => ({ t: `${titleOf(e.data)}（${dot(e.data.date)}）`, k: "", r: "", u: `live/${slug(str(e.data.id))}/`, c: "公演" })),
  ];
  const upd = updates
    .slice(0, 8)
    .map((u, i) => `<li><span class="date">${T(`[${dot(u.date)}]`, `【${u.date.slice(5).replace("-", "/")}】`)}</span> ${u.text}${i < 3 ? ' <span class="new">NEW!</span>' : ""}</li>`)
    .join("");
  const body = `
<p class="welcome">${T(
    "ようこそ♪ 当サイトは、<strong>松浦亜弥さん</strong>の作品・ライブ・出演を、出典付きでコツコツ記録している非公式のデータベースです☆ ゆっくり見ていってくださいね(^^)",
    "ようこそ、松浦亜弥 非公式情報アーカイブへ☆ <strong>松浦亜弥さん</strong>の作品・ライブ・出演を、出典の分かる情報だけ、少しずつ記録している非公式のサイトです。ごゆっくりご覧ください。",
  )}</p>
<h2 class="band">サイト内検索</h2>
<form class="search" onsubmit="return false"><input id="q" type="search" placeholder="曲名・作品名を入れてネ（読み・ローマ字でもOK）" data-ph03="曲名・作品名を入れてネ（読み・ローマ字でもOK）" data-ph08="曲名・作品名（読み・ローマ字でも検索できます）" aria-label="検索"> <button type="button">検索</button></form>
<ul id="results" class="results"></ul>
<h2 class="band">コンテンツ</h2>
<ul class="entrance">
<li><a href="discography/">ディスコグラフィ</a><span>${T(`シングル・アルバム・映像作品、全 ${counts.作品} 作品！`, `シングル・アルバム・映像作品（全 ${counts.作品} 作品）`)}</span></li>
<li><a href="songs/">楽曲</a><span>${T(`作詞・作曲と、歌われた記録。全 ${counts.楽曲} 曲♪`, `作詞・作曲と、歌われた記録（全 ${counts.楽曲} 曲）`)}</span></li>
<li><a href="live/">ライブ</a><span>${T(`コンサートの曲順など。${counts.公演} 公演分☆`, `コンサートの曲順など（${counts.公演} 公演）`)}</span></li>
<li><a href="history/">年表</a><span>${T("デビューから今までの出来事を、年ごとに♪", "デビューから現在までの出来事を、年ごとに")}</span></li>
<li><a href="about/">はじめに</a><span>${T("当サイトについて・印の意味・利用条件。初めての方はこちらからどうぞ☆", "当サイトについて・印の意味・利用条件。初めての方はご一読ください。")}</span></li>
</ul>
<h2 class="band" id="onthisday">今日は何の日？</h2>
<div id="today" class="today"></div>
<h2 class="band">${T("Update", "更新履歴")}</h2>
<ul class="updates">${upd}</ul>
<p class="more"><a href="${REPO}/commits/main/data">${T("⇒これより前の更新履歴はこちら（GitHub）", "過去の更新履歴（GitHub）")}</a></p>
<script>
var ITEMS=${JSON.stringify(searchItems)};
var DATED=${JSON.stringify(dated)};
(function(){
 var q=document.getElementById("q"),res=document.getElementById("results");
 function norm(s){return (s||"").toLowerCase().replace(/[ァ-ヶ]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0x60)}).replace(/[\\s・!！?？~～-]/g,"")}
 q.addEventListener("input",function(){var w=norm(q.value);res.innerHTML="";if(!w)return;var hit=ITEMS.filter(function(x){return norm(x.t+x.k+x.r).indexOf(w)>=0}).slice(0,20);
  res.innerHTML=hit.length?hit.map(function(x){return '<li><span class="cat">'+x.c+'</span> <a href="'+x.u+'">'+x.t.replace(/</g,"&lt;")+'</a></li>'}).join(""):'<li>${T("見つかりませんでした(>_<) 別の言葉でも探してみてください！", "該当するものは見つかりませんでした。キーワードを変えて、もう一度お試しください。")}</li>'});
 function show(){var now=new Date(),pick=/^#d(\\d\\d)-(\\d\\d)$/.exec(location.hash);if(pick)now=new Date(2024,pick[1]-1,+pick[2]);var md=("0"+(now.getMonth()+1)).slice(-2)+"-"+("0"+now.getDate()).slice(-2);
 function mdOf(d){return d.slice(5)}
 var t=DATED.filter(function(x){return mdOf(x.d)===md});var el=document.getElementById("today");
 var head='<p class="small">'+(pick?"":"今日は ")+(now.getMonth()+1)+"月"+now.getDate()+(pick?"日の出来事":"日")+'です${T("♪", "。")}</p>';
 function li(x){return "<li><span class=\\"date\\">"+x.d.replace(/-/g,".")+"</span> "+(x.u?'<a href="'+x.u+'">'+x.t+"</a>":x.t)+"</li>"}
 if(t.length){el.innerHTML=head+"<ul>"+t.map(li).join("")+"</ul>";return}
 var later=DATED.slice().sort(function(a,b){return mdOf(a.d)<mdOf(b.d)?-1:1}).filter(function(x){return mdOf(x.d)>md}).slice(0,3);
 el.innerHTML=head+'<p>${T("今日の出来事は、まだ見つかっていません…。近い日の出来事はこちら！", "今日の出来事は、まだ登録されていません。近い日の出来事です。")}</p><ul>'+later.map(li).join("")+"</ul>"}
 show();addEventListener("hashchange",function(){show();document.getElementById("onthisday").scrollIntoView()});if(/^#d\\d/.test(location.hash))document.getElementById("onthisday").scrollIntoView();
})();
</script>`;
  return layout(v, 0, "", "トップ", body, "トップ");
}

function discographyList(v: string) {
  const rows = all("release-group")
    .map((e) => e.data as D)
    .sort((a, b) => str(a.first_release_date || "9999").localeCompare(str(b.first_release_date || "9999")))
    .map((d) => {
      const chart = (d.chart as D[] | undefined)?.[0];
      return `<tr data-kind="${esc(d.kind)}" data-date="${esc(d.first_release_date || "9999")}" data-title="${esc(d.name?.kana ?? nameJa(d))}" data-peak="${chart?.peak ?? 999}">
<td class="date">${dot(d.first_release_date) || "発売日不明"}</td><td class="kind"><span class="tag tag-${esc(d.kind)}">${KIND_RG[str(d.kind)] ?? esc(d.kind)}</span></td><td class="title">${link(d.id, 1)}</td><td class="num peak">${chart ? `${chart.peak} 位` : ""}</td></tr>`;
    })
    .join("");
  const kinds = Object.entries(KIND_RG).map(([k, l]) => `<option value="${k}">${l}</option>`).join("");
  const body = `
<h1 class="page-title">ディスコグラフィ</h1>
<p>${T("シングル・アルバム・映像作品の一覧です♪ 題名をクリックすると、盤ごとの品番や収録曲が見られますヨ☆", "シングル・アルバム・映像作品の一覧です。題名をクリックすると、盤ごとの品番や収録曲をご覧いただけます。")}</p>
<div class="filters">
<label>種類 <select id="f-kind"><option value="">すべて</option>${kinds}</select></label>
<label>並び順 <select id="f-sort"><option value="date">発売日（古い順）</option><option value="date-desc">発売日（新しい順）</option><option value="title">題名（読みの順）</option><option value="peak">オリコン最高位</option></select></label>
<label>絞り込み <input id="f-text" type="search" placeholder="題名の一部を入れてネ" data-ph03="題名の一部を入れてネ" data-ph08="題名の一部"></label>
</div>
<p class="count" id="count"></p>
<table class="list" id="list"><thead><tr><th>発売日</th><th>種類</th><th>題名</th><th>最高位</th></tr></thead><tbody>${rows}</tbody></table>
<script>
(function(){var tb=document.querySelector("#list tbody"),rows=[].slice.call(tb.rows),k=document.getElementById("f-kind"),s=document.getElementById("f-sort"),t=document.getElementById("f-text"),c=document.getElementById("count");
function apply(){var kind=k.value,text=t.value.trim(),n=0;var sorted=rows.slice().sort(function(a,b){var A=a.dataset,B=b.dataset;switch(s.value){case"date-desc":return B.date.localeCompare(A.date);case"title":return A.title.localeCompare(B.title,"ja");case"peak":return (+A.peak)-(+B.peak);default:return A.date.localeCompare(B.date)}});
sorted.forEach(function(r){var ok=(!kind||r.dataset.kind===kind)&&(!text||r.textContent.indexOf(text)>=0);r.hidden=!ok;if(ok)n++;tb.appendChild(r)});c.innerHTML='${T("全 '+rows.length+' 作品中、'+n+' 作品を表示中です♪", "全 '+rows.length+' 作品中 '+n+' 作品を表示")}';}
[k,s,t].forEach(function(x){x.addEventListener("input",apply)});apply();})();
</script>`;
  return layout(v, 1, "discography/", "ディスコグラフィ", body, "ディスコグラフィ");
}

function simpleList(v: string, dir: string, title: string, current: string, items: { sort: string; html: string; group?: string }[], lead: string) {
  const groups = new Map<string, string[]>();
  for (const i of items.sort((a, b) => a.sort.localeCompare(b.sort, "ja"))) groups.set(i.group ?? "", [...(groups.get(i.group ?? "") ?? []), `<li>${i.html}</li>`]);
  const index = groups.size > 1 ? `<p class="small">${[...groups].map(([g, l]) => `<a href="#g${esc(g)}">${esc(g)}</a>（${l.length}）`).join(" | ")}</p>` : "";
  const lists = [...groups].map(([g, l]) => `${g ? `<h2 class="band" id="g${esc(g)}">${esc(g)}年</h2>` : ""}<ul class="plain-list">${l.join("")}</ul>`).join("");
  const body = `<h1 class="page-title">${title}</h1><p>${lead}</p><p class="count">${T(`全 ${items.length} 件です♪`, `全 ${items.length} 件`)}</p>${index}${lists}`;
  return layout(v, 1, `${dir}/`, title, body, current);
}

function creditsLine(work: D | undefined, rec: D | undefined) {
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

function releaseGroupPage(v: string, e: EntityFile) {
  const d = e.data as D;
  const n = new Notes(d);
  const rels = (releasesOf.get(str(d.id)) ?? []).sort((a, b) => str(a.release_date || "9999").localeCompare(str(b.release_date || "9999")) || (a.format === "digital" ? 1 : -1));
  const chart = (d.chart as D[] | undefined) ?? [];
  const basic = [
    ["種類", `${KIND_RG[str(d.kind)] ?? esc(d.kind)}${d.series_number ? `（${d.series_number} 作目）` : ""}`, "kind"],
    ["名義", esc(d.artist_credit?.text), "artist_credit"],
    ["発売日", dot(d.first_release_date), "first_release_date"],
    ...(chart.length ? [["チャート", chart.map((c) => `${esc(c.chart)} 最高 <strong>${c.peak} 位</strong>（登場 ${c.weeks} 週）`).join("<br>"), "chart"]] : []),
  ]
    .map(([k, val, key]) => `<tr><th>${k}</th><td>${val}${n.mark(key!)}</td></tr>`)
    .join("");
  const relRows = rels
    .map((r) => {
      const rn = new Notes(r);
      return `<tr><td>${esc(r.edition ?? (r.format === "digital" ? "配信" : "通常盤"))}</td><td>${FORMAT[str(r.format)] ?? esc(r.format)}</td><td class="mono${r.catalog_number ? "" : " none"}">${esc(r.catalog_number ?? "－")}</td><td${r.release_date ? "" : ' class="none"'}>${dot(r.release_date) || "－"}</td><td class="num${r.price?.yen ? "" : " none"}">${r.price?.yen ? `${r.price.yen.toLocaleString()}円${r.price.tax === "excluded" ? "（税抜）" : "（税込）"}` : "－"}</td></tr>`;
    })
    .join("");
  const main = rels.find((r) => r.format !== "digital" && ((r.tracks as D[]) ?? []).length) ?? rels[0];
  const tracks = ((main?.tracks as D[]) ?? [])
    .map((t) => {
      const rec = byId.get(str(t.recording))?.data;
      const work = rec?.work ? byId.get(str(rec.work))?.data : undefined;
      const ver = rec?.version && rec.version !== "original" ? `<span class="ver">${esc(rec.version_label ?? VERSION[str(rec.version)] ?? "")}</span>` : "";
      const title = work ? link(work.id, 2, titleOf(work)) : esc(rec ? nameJa(rec) : t.recording);
      return `<tr><td class="num">${t.no}</td><td>${title} ${ver}<div class="credit">${creditsLine(work, rec)}</div></td><td class="num">${esc(rec?.duration ?? "")}</td></tr>`;
    })
    .join("");
  const workIds = new Set(((main?.tracks as D[]) ?? []).map((t) => workOfRecording(str(t.recording))).filter(Boolean));
  const lives = [...workIds].flatMap((w) => (perfsOfWork.get(w) ?? []).map((p) => ({ w, p })));
  const liveHtml = lives.length
    ? `<h2 class="band">ライブ・テレビで歌われた記録</h2><ul class="dated">${lives
        .sort((a, b) => str(a.p.date).localeCompare(str(b.p.date)))
        .map((x) => `<li><span class="date">${dot(x.p.date)}</span> ${link(x.w, 2)} ⇒ ${link(x.p.id, 2)}${whereOf(x.p) ? `（${esc(whereOf(x.p))}）` : ""}</li>`)
        .join("")}</ul>`
    : "";
  const body = `
<p class="crumb"><a href="../../">トップ</a> &gt; <a href="../">ディスコグラフィ</a> &gt; ${esc(titleOf(d))}</p>
<h1 class="page-title">${esc(titleOf(d))}</h1>
<p class="reading">${esc(d.name?.kana ?? "")}${d.name?.romaji ? `　<span class="roman">${esc(d.name.romaji)}</span>` : ""}</p>
<h2 class="band">基本データ</h2>
<table class="info">${basic}</table>
<h2 class="band">発売された盤</h2>
<table class="list releases"><thead><tr><th>盤</th><th>形態</th><th>品番</th><th>発売日</th><th>価格</th></tr></thead><tbody>${relRows}</tbody></table>
${tracks ? `<h2 class="band">収録曲${main?.catalog_number ? `（${esc(main.catalog_number)}）` : ""}</h2><table class="list tracks"><tbody>${tracks}</tbody></table>` : ""}
${liveHtml}
${n.sourcesHtml()}
${pageFoot(d, n)}`;
  return layout(v, 2, `discography/${slug(str(d.id))}/`, titleOf(d), body, "ディスコグラフィ");
}

function pageFoot(d: D, n: Notes) {
  return `<div class="page-foot"><p>${n.rate()} ／ 最終更新 ${dot(d.updated)} ／ <a href="${REPO}/commits/main/${esc(byId.get(str(d.id))?.file)}">このページの更新履歴</a> ／ <a href="${REPO}/issues/new?template=correction.yml">${T("間違いを見つけたら教えてください！", "間違いがありましたらお知らせください")}</a></p></div>`;
}

function workPage(v: string, e: EntityFile) {
  const d = e.data as D;
  const n = new Notes(d);
  const credits = ((d.credits as D[]) ?? []).map((c) => `<tr><th>${ROLE[str(c.role)] ?? esc(c.role)}</th><td>${esc(c.as ?? nameJa(byId.get(str(c.ref))?.data))}${n.mark("credits")}</td></tr>`).join("");
  const groups = [...(groupsOfWork.get(str(d.id)) ?? [])]
    .map((g) => byId.get(g)?.data)
    .filter(Boolean)
    .sort((a, b) => str(a!.first_release_date).localeCompare(str(b!.first_release_date)))
    .map((g) => `<li><span class="date">${dot(g!.first_release_date)}</span> <span class="tag tag-${esc(g!.kind)}">${KIND_RG[str(g!.kind)] ?? ""}</span> ${link(g!.id, 2)}</li>`)
    .join("");
  const perfs = (perfsOfWork.get(str(d.id)) ?? []).slice().sort((a, b) => str(a.date).localeCompare(str(b.date)));
  const stat = perfs.length
    ? `<p class="stat">記録のある歌唱 <strong class="big">${perfs.length}</strong> 回（初めて: ${dot(perfs[0]!.date)}、最後: ${dot(perfs.at(-1)!.date)}）</p>`
    : `<p class="small">${T("歌われた記録は、まだ見つかっていません…。", "歌唱の記録は、現在調べ中です。わかり次第、更新します。")}</p>`;
  const perfList = perfs.map((p) => `<li><span class="date">${dot(p.date)}</span> ${link(p.id, 2)}（${esc([PERF_KIND[str(p.kind)], whereOf(p)].filter(Boolean).join("、"))}）</li>`).join("");
  const body = `
<p class="crumb"><a href="../../">トップ</a> &gt; <a href="../">楽曲</a> &gt; ${esc(titleOf(d))}</p>
<h1 class="page-title">${esc(titleOf(d))}</h1>
<p class="reading">${esc(d.name?.kana ?? "")}${d.name?.romaji ? `　<span class="roman">${esc(d.name.romaji)}</span>` : ""}</p>
${(d.aliases as string[] | undefined)?.length ? `<p class="small">別の表記: ${(d.aliases as string[]).map(esc).join("、")}</p>` : ""}
<h2 class="band">クレジット</h2>
<table class="info">${credits || `<tr><td>${T("まだ調べ中です…(>_<)", "（調べ中）")}</td></tr>`}</table>
<h2 class="band">収録された作品</h2>
<ul class="dated">${groups || `<li>${T("まだ調べ中です…(>_<)", "（調べ中）")}</li>`}</ul>
<h2 class="band">歌唱の記録</h2>
${stat}
<ul class="dated">${perfList}</ul>
${n.sourcesHtml()}
${pageFoot(d, n)}`;
  return layout(v, 2, `songs/${slug(str(d.id))}/`, titleOf(d), body, "楽曲");
}

function perfPage(v: string, e: EntityFile) {
  const d = e.data as D;
  const n = new Notes(d);
  const tour = d.tour ? byId.get(str(d.tour))?.data : undefined;
  const venue = d.venue ? byId.get(str(d.venue))?.data : undefined;
  const solo = (ps: string[]) => ps.length === 1 && ps[0] === "people/matsuura-aya";
  let lastSection = "";
  const rows = ((d.setlist as D[]) ?? [])
    .map((s) => {
      const sec = str(s.section);
      const head = sec && sec !== lastSection && sec !== "main" ? `<tr class="sec"><td colspan="3">― ${SECTION[sec] ?? esc(sec)} ―</td></tr>` : "";
      lastSection = sec || lastSection;
      const ps = ((s.performers as string[]) ?? []).map(String);
      const who = solo(ps) ? "" : ps.map((p) => esc(nameJa(byId.get(p)?.data))).join("、");
      return `${head}<tr><td class="num">${s.order ?? ""}</td><td>${s.work ? link(s.work, 2) : esc(s.title ?? "")}</td><td class="who">${who}</td></tr>`;
    })
    .join("");
  const basic = [
    ["日付", dot(d.date), "date"],
    ...(d.slot ? [["回", esc(d.slot), "slot"]] : []),
    ["会場", esc(nameJa(venue)), "venue"],
    ["種類", PERF_KIND[str(d.kind)] ?? esc(d.kind), "kind"],
    ...(tour ? [["ツアー", esc(nameJa(tour)), "tour"]] : []),
    ["出演", ((d.performers as string[]) ?? []).map((p) => esc(nameJa(byId.get(p)?.data))).join("、"), "performers"],
    ...(d.setlist_basis ? [["曲順の根拠", d.setlist_basis === "complete" ? "全曲（完全収録の映像作品から）" : "映像作品の収録曲から", "setlist_basis"]] : []),
    ...((d.video as string[] | undefined)?.length
      ? [["映像化", (d.video as string[]).map((r) => { const rel = byId.get(r)?.data; const g = rel?.release_group ? byId.get(str(rel.release_group))?.data : undefined; return g ? link(g.id, 2) : esc(r); }).join("、"), "video"]]
      : []),
  ]
    .map(([k, val, key]) => `<tr><th>${k}</th><td>${val}${n.mark(key!)}</td></tr>`)
    .join("");
  const body = `
<p class="crumb"><a href="../../">トップ</a> &gt; <a href="../">ライブ</a> &gt; ${esc(titleOf(d))}</p>
<h1 class="page-title">${esc(titleOf(d))}</h1>
<p class="reading">${dot(d.date)}　${esc(whereOf(d))}</p>
<h2 class="band">基本データ</h2>
<table class="info">${basic}</table>
<h2 class="band">曲順${n.mark("setlist")}</h2>
${rows ? `<table class="list setlist"><thead><tr><th>No.</th><th>曲</th><th>歌唱（松浦亜弥のソロ以外）</th></tr></thead><tbody>${rows}</tbody></table>` : `<p>${T("曲順は、まだ調べ中です…。分かり次第UPします！", "曲順は現在調べ中です。わかり次第、更新します。")}</p>`}
${n.sourcesHtml()}
${pageFoot(d, n)}`;
  return layout(v, 2, `live/${slug(str(d.id))}/`, titleOf(d), body, "ライブ");
}

// ---------- 書き出し ----------

// ---------- 年表・出典・網羅・はじめに・リンク（#92 で試作を足す） ----------
const MS_KIND: Record<string, string> = { career: "活動", release: "発売", performance: "出演", personal: "私生活", other: "その他" };
function historyPage(v: string) {
  const yearOf = (d: string) => d.match(/\d{4}/)?.[0] ?? "";
  const key = (d: string) => d.replace(/^\[/, "");
  type Ev = { d: string; cat: "rel" | "live" | "ms"; label: string; html: string };
  const evs: Ev[] = [
    ...all("release-group").filter((e) => e.data.first_release_date).map((e) => ({ d: str(e.data.first_release_date), cat: "rel" as const, label: KIND_RG[str(e.data.kind)] ?? "発売", html: `『${link(e.data.id, 1)}』発売` })),
    ...all("performance").filter((e) => e.data.date).map((e) => ({ d: str(e.data.date), cat: "live" as const, label: PERF_KIND[str(e.data.kind)] ?? "公演", html: `${link(e.data.id, 1)}${whereOf(e.data) ? `（${esc(whereOf(e.data))}）` : ""}` })),
    ...all("milestone").filter((e) => e.data.date && e.data.kind !== "release").map((e) => ({ d: str(e.data.date), cat: "ms" as const, label: MS_KIND[str(e.data.kind)] ?? "出来事", html: esc(e.data.description) })),
  ].sort((a, b) => (key(a.d) < key(b.d) ? -1 : key(a.d) > key(b.d) ? 1 : 0));
  const years = [...new Set(evs.map((e) => yearOf(e.d)))].sort();
  const cnt = (y: string, c: string) => evs.filter((e) => yearOf(e.d) === y && e.cat === c).length;
  const max = Math.max(...years.map((y) => cnt(y, "rel") + cnt(y, "live") + cnt(y, "ms")));
  const W = 96 / max;
  const bars = years
    .map((y) => {
      const [r, l, m] = [cnt(y, "rel"), cnt(y, "live"), cnt(y, "ms")];
      return `<tr><th><a href="#y${y}">${y}</a></th><td class="bars"><span class="bar bar-rel" style="width:${r * W}%"></span><span class="bar bar-live" style="width:${l * W}%"></span><span class="bar bar-ms" style="width:${m * W}%"></span></td><td class="num">${r + l + m}</td></tr>`;
    })
    .join("");
  const CAT = { rel: "発売", live: "公演・出演", ms: "出来事" };
  const sections = years
    .map((y) => {
      const rows = evs.filter((e) => yearOf(e.d) === y).map((e) => `<tr data-cat="${e.cat}"><td class="date">${esc(dot(e.d) || y)}</td><td><span class="tag tag-${e.cat}">${esc(e.label)}</span></td><td>${e.html}</td></tr>`).join("");
      return `<h2 class="band" id="y${y}">${y}年</h2><table class="list hist"><tbody>${rows}</tbody></table><p class="more small"><a href="#top">▲このページの上へ</a></p>`;
    })
    .join("");
  const body = `<h1 class="page-title" id="top">年表</h1>
<p>${T("デビューのころから今までの出来事を、年ごとにまとめました♪ 発売・公演・出来事の数を、まずはグラフでどうぞ☆", "デビューから現在までの出来事を、年ごとにまとめています。まずは発売・公演・出来事の件数を、グラフでご覧ください。")}</p>
<h2 class="band">年ごとの活動量</h2>
<p class="small legend"><span class="bar bar-rel"></span>発売 <span class="bar bar-live"></span>公演・出演 <span class="bar bar-ms"></span>出来事（年を押すと、その年へ飛びます）</p>
<table class="info yearbars"><tbody>${bars}</tbody></table>
<div class="filters"><span>表示する種類:</span>${Object.entries(CAT).map(([k, l]) => `<label><input type="checkbox" class="f-cat" value="${k}" checked> ${l}</label>`).join("")}</div>
<p class="small">年: ${years.map((y) => `<a href="#y${y}">${y}</a>`).join(" | ")}</p>
${sections}
<script>document.querySelectorAll(".f-cat").forEach(function(c){c.addEventListener("change",function(){var on={};document.querySelectorAll(".f-cat").forEach(function(x){on[x.value]=x.checked});document.querySelectorAll("tr[data-cat]").forEach(function(r){r.hidden=!on[r.dataset.cat]})})});</script>`;
  return layout(v, 1, "history/", "年表", body, "年表");
}

function sourcesPage(v: string) {
  const src = all("source").map((e) => e.data as D);
  const groups = new Map<string, D[]>();
  for (const s of src) {
    const k = str(s.publisher) || "（発行元なし）";
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(s);
  }
  const refCount = new Map<string, number>();
  for (const e of entities) for (const s of ((e.data as D).sources as D[] | undefined) ?? []) refCount.set(str(s.ref), (refCount.get(str(s.ref)) ?? 0) + 1);
  const sorted = [...groups.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "ja"));
  const idx = sorted.map(([k, l], i) => `<a href="#p${i}">${esc(k)}</a>（${l.length}）`).join(" ／ ");
  const secs = sorted
    .map(([k, l], i) => {
      const ranks = ["A", "B", "C", "D"].map((r) => [r, l.filter((s) => s.reliability === r).length] as const).filter(([, n]) => n).map(([r, n]) => `${r} ${n} 件`).join("、");
      const items = l
        .sort((a, b) => str(a.title).localeCompare(str(b.title), "ja"))
        .map((s) => `<li><span class="rank rank-${esc(s.reliability)}">${esc(s.reliability)}</span>${s.url ? `<a href="${esc(s.url)}" rel="nofollow">${esc(s.title)}</a>` : esc(s.title)}${s.accessed ? ` <span class="small date">（${dot(s.accessed)} 取得）</span>` : ""} <span class="small">… ${refCount.get(str(s.id)) ?? 0} か所で参照</span></li>`)
        .join("");
      return `<h2 class="band" id="p${i}">${esc(k)}（${l.length} 件）</h2><p class="small">信頼度: ${ranks}</p><ul class="plain-list">${items}</ul>`;
    })
    .join("");
  const body = `<h1 class="page-title">出典</h1>
<p>${T(`当サイトの記録の、もとになっている資料の一覧です☆ 発行元ごとにまとめてあります。全 ${src.length} 件♪`, `当サイトの記録のもとになっている資料の一覧です。発行元ごとにまとめています（全 ${src.length} 件）。`)}</p>
<p class="small">${idx}</p>
${secs}
<p class="small">※ A・B は公式や報道などの確かな出典、C・D は参考程度の出典です。くわしくは<a href="../about/#marks">はじめに</a>を${T("どうぞ！", "ご覧ください。")}</p>`;
  return layout(v, 1, "sources/", "出典", body, "出典");
}

function coveragePage(v: string) {
  let uni: { total: number; reg: number } | null = null;
  try {
    const md = readFileSync(join(root, "docs/universe/music.md"), "utf8");
    const m = md.match(/件数: (\d+)[^\n]*登録済み (\d+)/);
    if (m) uni = { total: Number(m[1]), reg: Number(m[2]) };
  } catch {}
  let units: { total: number; reg: number } | null = null;
  try {
    const md = readFileSync(join(root, "docs/universe/units.md"), "utf8");
    const m = md.match(/件数: (\d+)（登録済み (\d+)）/);
    if (m) units = { total: Number(m[1]), reg: Number(m[2]) };
  } catch {}
  const bar = (r: number) => {
    const n = Math.floor(r * 20); // 全部そろうまで満杯・100% にしない
    return `<span class="tbar">${"■".repeat(n)}<span class="tbar-off">${"□".repeat(20 - n)}</span></span> ${Math.floor(r * 100)}%`;
  };
  const TYPES: [string, string][] = [["release-group", "作品"], ["release", "盤"], ["work", "楽曲"], ["recording", "音源"], ["performance", "公演"], ["milestone", "出来事"], ["person", "人物"]];
  const rows = TYPES.map(([type, label]) => {
    const list = all(type);
    const ver = list.filter((e) => statuses.get(str(e.data.id))?.state === "verified").length;
    return `<tr><th>${label}</th><td class="num">${list.length}</td><td class="num">${ver}</td><td class="mono">${list.length ? bar(ver / list.length) : "－"}</td></tr>`;
  }).join("");
  const body = `<h1 class="page-title">網羅の状況</h1>
<p>${T("当サイトが、どこまで記録できているかの一覧です♪ まだまだ調べ中のところも多いので、気長に見守ってくださいね(^^)", "当サイトの記録が、どこまで進んでいるかの一覧です。まだ調べ中の部分も多いですが、少しずつ増やしていきますので、のんびりお付き合いください(^^)")}</p>
<h2 class="band">作品（ディスコグラフィ）の進み具合</h2>
${uni ? `<p>公式・MusicBrainz・Wikidata・Wikipedia の一覧を合わせた <strong>全 ${uni.total} 件</strong>のうち、<strong>${uni.reg} 件</strong>を${T("登録しました！", "登録済みです。")}</p><p class="mono">${bar(uni.reg / uni.total)}</p><p class="small">※ 一覧の件数は、同じ作品の別の品番を別に数えている行を含みます。</p>` : `<p>${T("一覧を読めませんでした…。", "一覧を読み込めませんでした。")}</p>`}
${units && units.total ? `<h2 class="band">ユニットの作品の進み具合</h2><p>松浦亜弥さんが加わったユニットの作品は、<strong>全 ${units.total} 件</strong>のうち、<strong>${units.reg} 件</strong>を${T("登録しました！", "登録済みです。")}</p><p class="mono">${bar(units.reg / units.total)}</p>` : ""}
<h2 class="band">種類ごとの確認の状況</h2>
<p class="small">全件の数が分からない種類は、当サイトに収録した数と、そのうち出典で確かめ終わった数（確認済み）を出しています。</p>
<table class="list cov"><thead><tr><th>種類</th><th>収録</th><th>確認済み</th><th>確認済みの割合</th></tr></thead><tbody>${rows}</tbody></table>
<p class="small">※ 「確認済み」は、出典が必要な項目がすべて A・B の出典で支えられているものです。</p>`;
  return layout(v, 1, "coverage/", "網羅の状況", body, "網羅");
}

function aboutPage(v: string) {
  const body = `<h1 class="page-title">はじめに</h1>
<p>${T("当サイトに来てくださって、ありがとうございます♪ 初めての方は、まずこのページを読んでくださいね☆", "当サイトにお越しいただき、ありがとうございます。初めての方は、まずこちらをご一読ください。")}</p>
<h2 class="band" id="site">当サイトについて</h2>
<p>当サイトは、<strong>松浦亜弥さん</strong>の作品・ライブ・出演を、出典付きで記録している非公式のデータベースです。ひとつひとつの情報に、もとになった資料（出典）を付けています。</p>
<p>${UNOFFICIAL}</p>
<p>調べものと更新は、主に AI（Anthropic の Claude）が行い、運営者が確かめています。${T("間違いがあるかもしれないので、気づいたことがあれば、ぜひ教えてください！", "誤りがあるかもしれませんので、お気づきの点がありましたらお知らせいただけるとうれしいです。")}</p>
<h2 class="band" id="policy">出典と私生活について</h2>
<ul class="dotted">
<li>出典のない情報は載せません。資料の本文で確かめられたことだけを書いています。</li>
<li>出典は信頼度で A〜D に分けています。A は公式や現物、B は主な報道や音楽のデータベース、C は Wikipedia など、D は出典の分からない話です。</li>
<li>資料どうしで内容が食い違うときは、どちらも残して、どちらを採ったかと理由を書いています。</li>
<li>私生活は、公式の発表と主な報道にあることだけを載せます。住んでいる場所や、ご家族の個人的な情報は載せません。</li>
</ul>
<h2 class="band" id="marks">印の意味と使い方</h2>
<table class="info"><tbody>
<tr><th><sup class="fn">[1]</sup></th><td>その項目の出典の番号です。押すと、ページの下の出典へ飛びます。</td></tr>
<tr><th><span class="st st-unverified">未確認</span></th><td>C・D の出典しかなく、まだ確かめ終わっていない項目です。</td></tr>
<tr><th><span class="st st-conflict">食い違いあり</span></th><td>出典によって内容が違う項目です。</td></tr>
<tr><th><span class="st st-missing">出典なし</span></th><td>出典がまだ付いていない項目です。</td></tr>
<tr><th><span class="rank rank-A">A</span></th><td>出典の信頼度（A〜D）です。</td></tr>
</tbody></table>
<p>印の付いていない項目は、A・B の出典で確かめ終わったもの${T("です☆", "です。")} 各ページの下に「確認済み ○ / ○ 項目」と出ています。</p>
<p><strong>検索のコツ:</strong> トップの検索は、題名の読み（ひらがな）やローマ字でも探せます♪ 例えば「めっちゃ」「meccha」でも${T("見つかりますヨ。", "見つかります。")}</p>
<h2 class="band" id="terms">利用条件と連絡先</h2>
<ul class="dotted">
<li>データは CC0 1.0（自由に使ってOK、表示も不要）、文章は CC BY 4.0（当サイトの名前を書いてもらえればOK）、プログラムは MIT です。</li>
<li>${T("当サイトはリンクフリーです♪ ご報告は不要です！", "当サイトはリンクフリーです。ご連絡は不要です。")} バナーは<a href="../link/#banner">リンク集</a>にあります。</li>
<li>間違いの報告や情報の提供は、<a href="${REPO}/issues/new?template=correction.yml">GitHub の Issue</a> からお願いします。</li>
</ul>`;
  return layout(v, 1, "about/", "はじめに", body, "サイト");
}

function linkPage(v: string) {
  const src = all("source").map((e) => e.data as D).filter((s) => s.url);
  const sites = new Map<string, { name: string; n: number }>();
  for (const s of src) {
    let origin = "";
    try { origin = new URL(str(s.url)).origin + "/"; } catch { continue; }
    const k = origin;
    if (!sites.has(k)) sites.set(k, { name: str(s.publisher), n: 0 });
    sites.get(k)!.n++;
  }
  const OFFICIAL = /アップフロント|Hello! Project|ハロー！プロジェクト|Ayaway/;
  const DATA = /MusicBrainz|Wikidata|Discogs|オリコン|ORICON|Billboard|Wikipedia/;
  const li = (re: RegExp) => [...sites.entries()].filter(([, x]) => re.test(x.name)).sort((a, b) => b[1].n - a[1].n).map(([u, x]) => `<li><a href="${esc(u)}">${esc(x.name)}</a> <span class="small">… ${esc(u)}</span></li>`).join("");
  const code88 = `<a href="https://（当サイトのURL）/"><img src="https://（当サイトのURL）/banner88.gif" width="88" height="31" alt="${SITE}"></a>`;
  const body = `<h1 class="page-title">リンク集</h1>
<p>${T("松浦亜弥さんに関係するサイトと、当サイトが資料に使っているサイトです♪", "松浦亜弥さんに関係するサイトと、当サイトが資料として使っているサイトです。")}</p>
<h2 class="band">公式サイト</h2>
<ul class="dotted">${li(OFFICIAL)}</ul>
<p class="small">※ 当サイトの出典に出てくる公式のサイトです。古いページは、今は見られないこともあります。公式 SNS は、出典で確かめられたものから${T("載せていきます！", "掲載します。")}</p>
<h2 class="band">資料のサイト</h2>
<ul class="dotted">${li(DATA)}</ul>
<h2 class="band">ファンサイト</h2>
<p>${T("（ただいま準備中です… 素敵なファンサイトさんを少しずつ紹介していく予定です♪）", "現在準備中です。")}</p>
<h2 class="band" id="banner">当サイトのバナー</h2>
<p>${T("リンクしてくださるときは、こちらのバナーをどうぞ☆ お持ち帰りでお願いします！", "リンク用バナーです。保存してご利用ください。画像への直リンクはご遠慮ください。")}</p>
<div class="banners"><div class="mini-banner">AYA<br>ARCHIVE</div><div class="mid-banner">${SITE}</div></div>
<p class="small">88×31 と 200×40 です。貼り付けるときの HTML:</p>
<textarea class="code" readonly rows="3">${esc(code88)}</textarea>
<p class="small">※ 試作なので、バナーは CSS で描いています。URL は公開のときに決めます。</p>`;
  return layout(v, 1, "link/", "リンク集", body, "リンク");
}

// 2008 のカレンダー。出来事のある月日だけを持ち、押すとトップの「今日は何の日」にその日を出す
const CAL_JS = `(function(){var D=${JSON.stringify([...new Set(dated.map((x) => x.d.slice(5)))].sort())},el=document.getElementById("cal"),n=new Date(),y=n.getFullYear(),m=n.getMonth();
function p(x){return("0"+x).slice(-2)}
function draw(){var s=new Date(y,m,1).getDay(),last=new Date(y,m+1,0).getDate(),h='<table class="cal"><caption><a href="#" data-m="-1" aria-label="前の月">&lt;&lt;</a>'+y+"."+p(m+1)+'<a href="#" data-m="1" aria-label="次の月">&gt;&gt;</a></caption><tr>'+"日月火水木金土".split("").map(function(w,i){return'<th class="'+(i?i==6?"sat":"":"sun")+'">'+w+"</th>"}).join("")+"</tr><tr>";
for(var i=0;i<s;i++)h+="<td></td>";
for(var d=1;d<=last;d++){var w=(s+d-1)%7,k=p(m+1)+"-"+p(d),now=y==n.getFullYear()&&m==n.getMonth()&&d==n.getDate();if(d>1&&!w)h+="</tr><tr>";h+='<td class="'+(w?w==6?"sat":"":"sun")+(now?" now":"")+'">'+(D.indexOf(k)>=0?'<a href="'+el.getAttribute("data-up")+"index.html#d"+k+'">'+d+"</a>":d)+"</td>"}
el.innerHTML=h+"</tr></table>"}
el.addEventListener("click",function(e){var t=e.target.getAttribute("data-m");if(!t)return;e.preventDefault();var x=new Date(y,m+ +t,1);y=x.getFullYear();m=x.getMonth();draw()});draw()})();
`;

function write(path: string, html: string) {
  mkdirSync(join(out, path), { recursive: true });
  writeFileSync(join(out, path, "index.html"), html);
}
rmSync(out, { recursive: true, force: true });
{
  const v = "";
  write("", topPage(v));
  copyFileSync(join(import.meta.dirname, "proto.css"), join(out, "style.css"));
  writeFileSync(join(out, "cal.js"), CAL_JS);
  write("discography", discographyList(v));
  write(
    "songs",
    simpleList(v, "songs", "楽曲", "楽曲", sungWorks().map((e) => ({ sort: str((e.data as D).name?.kana ?? nameJa(e.data)), html: `${link(e.data.id, 1)}${perfsOfWork.get(str(e.data.id))?.length ? ` <span class="small">（歌唱 ${perfsOfWork.get(str(e.data.id))!.length} 回）</span>` : ""}` })), T("松浦亜弥さんが歌った楽曲の一覧です♪（読みの順に並んでいます）", "松浦亜弥さんが歌った楽曲の一覧です（読みの順）。")),
  );
  write(
    "live",
    simpleList(v, "live", "ライブ", "ライブ", all("performance").map((e) => ({ sort: str(e.data.date).replace("[", "") + str((e.data as D).slot), group: str(e.data.date).match(/\d{4}/)?.[0] ?? "不明", html: `<span class="date">${dot(e.data.date)}</span> ${link(e.data.id, 1)} <span class="small">（${esc([PERF_KIND[str(e.data.kind)], whereOf(e.data)].filter(Boolean).join("、"))}）</span>` })), T("コンサートやテレビで歌った記録の一覧です☆（日付の順に並んでいます）", "コンサートやテレビで歌った記録の一覧です（日付の順）。")),
  );
  write("history", historyPage(v));
  write("sources", sourcesPage(v));
  write("coverage", coveragePage(v));
  write("about", aboutPage(v));
  write("link", linkPage(v));
  for (const e of all("release-group")) write(`discography/${slug(str(e.data.id))}`, releaseGroupPage(v, e));
  for (const e of all("work")) write(`songs/${slug(str(e.data.id))}`, workPage(v, e));
  for (const e of all("performance")) write(`live/${slug(str(e.data.id))}`, perfPage(v, e));
}
console.log(`試作を ${out} に書いた`);
