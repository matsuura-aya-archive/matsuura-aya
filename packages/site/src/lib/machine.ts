// 機械向けの出力（#174。D-081、docs/research/web/05-urls-seo-machine.md §5）。
// - 種類ごとの JSON（/api/v1/<データのフォルダ>/index.json）を静的に置く。実体ごとの JSON と Markdown は、Worker（worker/index.ts）が
//   この JSON と markdown.json から 1 件を取り出して返す（静的なファイルを実体の数だけ増やさない。D-079）
// - 鍵は内部 ID（works/addicted）。人向けの URL は表で変わりうるので、url に別に持つ
// - 項目ごとの確認状態と supports のパスを持つ（05 §4.3 の層 3・4）。非公開の保存先（private_copy）は出さない
import { REF_RE, TYPE_DIRS, type EntityType } from "@aya/schema";
import { all, byId, statuses, str, type D } from "./data.ts";
import { TYPE_LABEL, valueLabel } from "./entity.ts";
import { REPO, SITE, titleOf } from "./html.ts";
import { absUrl, apiUrl, pathOfId } from "./urls.ts";
import { CC0 } from "./jsonld.ts";
import { CC_BY, licensedFields, NDL_CREDIT } from "./license.ts";

const HIDDEN = new Set(["private_copy"]);
export const LICENSE = {
  data: CC0,
  text: "https://creativecommons.org/licenses/by/4.0/",
  note: "データは CC0 1.0。引用した発言（quote の excerpt など）は発言者の著作物で、CC0 の対象外。記録に licensed があるときは、そこに挙げた項目だけが CC BY 4.0 で、attribution の表示が要る（" + NDL_CREDIT + "に由来する項目）",
  ndl: CC_BY,
};

/** データのフォルダ（works）と種類（work）。実体のある種類だけ */
export const apiTypes = () => (Object.entries(TYPE_DIRS) as [EntityType, string][]).filter(([t]) => all(t).length > 0);

const publicData = (d: D) => Object.fromEntries(Object.entries(d).filter(([k]) => !HIDDEN.has(k)));

/** 1 件の記録（種類ごとの JSON の要素、Worker が返す実体の JSON） */
export function record(d: D) {
  const id = str(d.id);
  const s = statuses.get(id);
  return {
    id,
    type: str(d.type),
    title: titleOf(d),
    url: absUrl(pathOfId(id)),
    json: absUrl(apiUrl(id, "json")),
    markdown: absUrl(apiUrl(id, "md")),
    status: s
      ? { state: s.state, physical: s.physical, counts: s.counts, fields: s.fields.map((f) => ({ path: f.path, state: f.state, supports: f.supports.map((x) => x.ref), resolvedConflict: f.resolvedConflict ?? undefined })) }
      : null,
    licensed: licensedFields(d).length ? licensedFields(d) : undefined,
    data: publicData(d),
  };
}

export function typeIndex(type: string) {
  const list = all(type).map((e) => record(e.data as D));
  return { type, label: TYPE_LABEL[type] ?? type, count: list.length, license: LICENSE, generatedFrom: REPO, items: list };
}

export function apiIndex() {
  return {
    name: SITE,
    description: "松浦亜弥に関する情報を出典付きで記録する非公式のアーカイブ。各項目に出典と確認状態がある",
    site: absUrl(""),
    license: LICENSE,
    repository: REPO,
    entity: { json: absUrl("api/v1/{id}.json"), markdown: absUrl("api/v1/{id}.md"), idExample: "works/addicted" },
    types: apiTypes().map(([type, dir]) => ({ type, label: TYPE_LABEL[type] ?? type, count: all(type).length, index: absUrl(`api/v1/${dir}/index.json`) })),
  };
}

// ---------- Markdown（AI とエージェント向け。llms.txt の仕様の .md に当たる） ----------
const SKIP = new Set(["id", "type", "name", "aliases", "sources", "updated", "body", "imported_from", "redirects", "private_copy", "tracks", "chapters", "setlist", "setlist_basis"]);

function mdRef(id: string): string {
  const [base] = id.split("#");
  const t = byId.get(base!)?.data as D | undefined;
  return t ? `[${titleOf(t)}](${absUrl(pathOfId(id))})` : id;
}
function mdValue(v: unknown, field: string): string {
  if (Array.isArray(v)) return v.map((x) => mdValue(x, field)).join("、");
  if (v && typeof v === "object") {
    const o = v as D;
    if (field === "artist_credit") return str(o.text);
    if (field === "credits") return `${valueLabel("role", o.role)}: ${o.ref ? mdRef(str(o.ref)) : str(o.as)}`;
    if (field === "price" || field === "price_at_release") return `${o.yen} 円（${valueLabel("tax", o.tax)}）`;
    return Object.entries(o)
      .filter(([, x]) => x !== null && x !== undefined && x !== "")
      .map(([k, x]) => `${k}: ${mdValue(x, k)}`)
      .join("、");
  }
  const s = str(v);
  if (REF_RE.test(s) && byId.has(s.split("#")[0]!)) return mdRef(s);
  return valueLabel(field, s);
}

export function markdown(d: D): string {
  const id = str(d.id);
  const s = statuses.get(id);
  const name = (d.name as D | null | undefined) ?? {};
  const fm = [
    "---",
    `id: ${id}`,
    `type: ${str(d.type)}`,
    `url: ${absUrl(pathOfId(id))}`,
    d.updated ? `updated: ${str(d.updated)}` : "",
    s ? `status: ${s.state}` : "",
    `license: ${CC0}`,
    licensedFields(d).length ? `license_exception: ${CC_BY}` : "",
    "---",
  ].filter(Boolean);
  const out = [...fm, "", `# ${titleOf(d)}`, ""];
  const reading = [name.kana, name.romaji, name.en].filter(Boolean).join(" / ");
  if (reading) out.push(`読み: ${reading}`, "");
  const aliases = (d.aliases as string[] | undefined) ?? [];
  if (aliases.length) out.push(`別の表記: ${aliases.join("、")}`, "");
  out.push(`種類: ${TYPE_LABEL[str(d.type)] ?? str(d.type)}`, "");
  for (const [k, v] of Object.entries(d)) {
    if (SKIP.has(k) || v === null || v === undefined || v === "" || (Array.isArray(v) && !v.length)) continue;
    out.push(`- ${k}: ${mdValue(v, k)}`);
  }
  const tracks = (d.tracks as D[] | undefined) ?? [];
  if (tracks.length) {
    out.push("", "## 収録曲", "");
    for (const t of tracks) out.push(`${t.disc && t.disc > 1 ? `${t.disc}-` : ""}${t.no}. ${t.recording ? mdRef(str(t.recording)) : t.work ? mdRef(str(t.work)) : str(t.title)}`);
  }
  const chapters = (d.chapters as D[] | undefined) ?? [];
  if (chapters.length) {
    out.push("", "## 章", "");
    for (const c of chapters) out.push(`${c.disc && c.disc > 1 ? `${c.disc}-` : ""}${c.no}. ${c.performance ? mdRef(str(c.performance)) : str(c.title)}`);
  }
  const setlist = (d.setlist as D[] | undefined) ?? [];
  if (setlist.length) {
    out.push("", "## 曲順", "");
    if (d.setlist_basis) out.push(`根拠: ${valueLabel("setlist_basis", d.setlist_basis)}`, "");
    for (const x of setlist) {
      const who = ((x.performers as string[] | undefined) ?? []).map(mdRef).join("、");
      out.push(`${x.order}. ${x.work ? mdRef(str(x.work)) : str(x.title)}${x.section && x.section !== "main" ? `（${valueLabel("section", x.section)}）` : ""}${who ? ` — ${who}` : ""}`);
    }
  }
  if (typeof d.body === "string" && d.body.trim()) out.push("", "## メモ", "", d.body.trim());
  const sources = ((d.sources as D[] | undefined) ?? []).map((x) => byId.get(str(x.ref))?.data as D | undefined).filter(Boolean) as D[];
  if (sources.length) {
    out.push("", "## 出典", "");
    sources.forEach((x, i) => out.push(`${i + 1}. [${str(x.title)}](${absUrl(pathOfId(str(x.id)))})（信頼度 ${str(x.reliability)}）${x.url ? ` ${str(x.url)}` : ""}`));
  }
  if (s && s.state !== "verified") {
    const weak = s.fields.filter((f) => f.state !== "verified").map((f) => `${f.path}（${f.state}）`);
    out.push("", "## 確認済みでない項目", "", weak.join("、"));
  }
  const licensed = licensedFields(d).map((l) => `${l.fields.join("、")} は ${l.attribution}（CC BY 4.0、${l.license}）に由来し、使うときは出所の表示が要る。`);
  if (licensed.length) out.push("", "## CC0 でない項目", "", ...licensed);
  out.push("", `---`, "", `出典: ${SITE}（非公式。${absUrl("")}）。データは CC0 1.0${licensed.length ? "（上の「CC0 でない項目」を除く）" : ""}。誤りの報告: ${REPO}/issues`);
  return `${out.join("\n")}\n`;
}

export function markdownIndex(type: string): Record<string, string> {
  return Object.fromEntries(all(type).map((e) => [str(e.data.id), markdown(e.data as D)]));
}
