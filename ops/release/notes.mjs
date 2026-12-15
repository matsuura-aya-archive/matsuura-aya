#!/usr/bin/env node
// 月次の Release の説明文を作り、標準出力に出す（docs/PLAN.md §12.1、#82）。
//
//   node ops/release/notes.mjs <今の aya.json> [<前の aya.json> <前のタグ>]
import { readFileSync } from "node:fs";

const [currentFile, previousFile, previousTag] = process.argv.slice(2);
if (!currentFile || (previousFile && !previousTag)) {
  console.error("使い方: node ops/release/notes.mjs <今の aya.json> [<前の aya.json> <前のタグ>]");
  process.exit(2);
}
const REPO = "https://github.com/matsuura-aya-archive/matsuura-aya";
const LIMIT = 30;
const LABEL = {
  work: "楽曲", recording: "音源", "release-group": "作品", release: "盤", performance: "公演", tour: "ツアー", venue: "会場",
  production: "番組・CM など", appearance: "出演", publication: "出版物", feature: "掲載", award: "受賞", milestone: "出来事", news: "ニュース",
  quote: "発言", "cultural-reference": "カバー・物まね・言及", distribution: "配信", person: "人物", group: "グループ", organization: "会社・団体",
  source: "出典",
};
const STATE = { verified: "確認済み", partial: "一部が未確認", unverified: "未確認" };
const load = (f) => JSON.parse(readFileSync(f, "utf8"));
const label = (t) => LABEL[t] ?? t;
const count = (list, key) => {
  const m = new Map();
  for (const e of list) m.set(e[key] ?? "なし", (m.get(e[key] ?? "なし") ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1]);
};
const short = (s) => { const c = [...String(s).replace(/\s+/g, " ")]; return c.length > 40 ? `${c.slice(0, 40).join("")}…` : c.join(""); };

const now = load(currentFile);
const out = [
  "松浦亜弥 非公式情報アーカイブのデータです。本人や所属事務所とは関係ありません。", "",
  "- `aya.sqlite.gz`: SQLite のデータベース（全文検索つき）", "- `aya.json.gz`: 同じ内容の JSON", "",
  "**確認済みでない項目も入っています。** 各項目の確認状態は `state` と `fields` で分かります。", "",
];

if (previousFile) {
  const before = new Map(load(previousFile).entities.map((e) => [e.id, JSON.stringify([e.data, e.body, e.state])]));
  const added = now.entities.filter((e) => !before.has(e.id));
  const changed = now.entities.filter((e) => before.has(e.id) && before.get(e.id) !== JSON.stringify([e.data, e.body, e.state]));
  const ids = new Set(now.entities.map((e) => e.id));
  const removed = [...before.keys()].filter((id) => !ids.has(id));
  out.push(`## ${previousTag} からの変更`, "", `追加 ${added.length} 件、変更 ${changed.length} 件、削除 ${removed.length} 件。`, "");
  if (added.length) out.push(`追加の内訳: ${count(added, "type").map(([t, n]) => `${label(t)} ${n}`).join("、")}`, "");
  // 出典は数が多く、題名だけでは役に立たないので並べない。削除した項目の名前も、要請による場合があるので載せない
  const shown = added.filter((e) => e.type !== "source");
  for (const e of shown.slice(0, LIMIT)) out.push(`- ${label(e.type)}: ${short(e.name)}${e.date ? `（${e.date}）` : ""}`);
  if (shown.length > LIMIT) out.push(`- ほか ${shown.length - LIMIT} 件`);
  if (shown.length) out.push("");
}

out.push("## 収録件数", "", "| 種類 | 件数 |", "|---|--:|", ...count(now.entities, "type").map(([t, n]) => `| ${label(t)} | ${n} |`), `| 合計 | ${now.entities.length} |`, "");
const stated = now.entities.filter((e) => e.state);
out.push("## 確認状態", "", "| 状態 | 件数 |", "|---|--:|", ...count(stated, "state").map(([s, n]) => `| ${STATE[s] ?? s} | ${n} |`), "");
out.push(
  "## 利用条件", "",
  `データは [CC0 1.0](${REPO}/blob/main/LICENSE-DATA) です。次のものは対象外です。`, "",
  "- 引用した発言",
  "- 国立国会図書館サーチの API で取得した書誌に由来する項目（`license: CC-BY-4.0` のある出典が支える項目）。CC BY 4.0 で、「国立国会図書館」の表示が必要です",
  "- 説明の文章（`body`）。[CC BY 4.0](" + REPO + "/blob/main/LICENSE-CONTENT) です", "",
  `誤りの報告と情報の提供は [Issue](${REPO}/issues/new/choose)、削除や訂正の要請は [CONTACT.md](${REPO}/blob/main/CONTACT.md) へお願いします。`,
);
console.log(out.join("\n"));
