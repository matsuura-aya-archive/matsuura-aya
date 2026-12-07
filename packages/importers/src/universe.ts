// 全件の一覧（docs/PLAN.md §5.8）。外部の一覧を突き合わせ、登録済みのものに印を付ける
import { mbUrl, type MbRelease, type MbReleaseGroup } from "./musicbrainz.ts";
import type { UfwRelease } from "./upfront.ts";
import { wdUrl, type WdWork } from "./wikidata.ts";
import type { WpItem } from "./wikipedia.ts";

export interface Registered {
  id: string;
  musicbrainz?: string | null;
  wikidata?: string | null;
  /** その作品の盤の品番 */
  catalogs?: string[];
  /** 作品の名前と初出の日付（外部の ID や公式の品番で結べないときに、題名と日付で結ぶ） */
  name?: string | null;
  date?: string | null;
}

export interface UniverseRow {
  title: string;
  kind: string;
  mb: MbReleaseGroup | null;
  wd: WdWork | null;
  /** 公式（アップフロントワークス）の該当するリリース。品番で MusicBrainz の盤に結ぶ */
  official: UfwRelease[];
  /** Wikipedia の記事の作品一覧の該当する項目（日付と題名で結ぶ） */
  wikipedia?: WpItem[];
  registered: string | null;
  notes: string[];
}

function mbKind(rg: MbReleaseGroup): string {
  return [rg.primaryType ?? "Other", ...rg.secondaryTypes].join(" + ");
}

/** 精度の違い（2006 と 2006-11-29）だけなら同じとみなす */
export function sameDate(a: string, b: string): boolean {
  return a.startsWith(b) || b.startsWith(a);
}

/** MusicBrainz の作品と Wikidata の項目を、Wikidata にある MusicBrainz の ID（P436）で結ぶ */
export function mergeUniverse(
  mb: MbReleaseGroup[],
  wd: WdWork[],
  registered: Registered[],
  official: { releases: UfwRelease[]; mbReleases: MbRelease[] } = { releases: [], mbReleases: [] },
): UniverseRow[] {
  const norm = (c: string) => c.toUpperCase().replace(/[‐－―–—]/g, "-").replace(/\s+/g, "");
  const rgByCatalog = new Map<string, string>();
  for (const r of official.mbReleases) for (const c of r.catalogNumbers) rgByCatalog.set(norm(c), r.releaseGroup);
  const officialByRg = new Map<string, UfwRelease[]>();
  const officialOnly: UfwRelease[] = [];
  for (const o of official.releases) {
    const rg = o.catalogNos.map((c) => rgByCatalog.get(norm(c))).find(Boolean);
    if (rg) officialByRg.set(rg, [...(officialByRg.get(rg) ?? []), o]);
    else officialOnly.push(o);
  }

  const byRg = new Map<string, WdWork>();
  const unmatched: WdWork[] = [];
  for (const w of wd) {
    if (w.mbReleaseGroup && !byRg.has(w.mbReleaseGroup)) byRg.set(w.mbReleaseGroup, w);
    else unmatched.push(w);
  }
  const regByMb = new Map(registered.filter((r) => r.musicbrainz).map((r) => [r.musicbrainz!, r.id]));
  const regByWd = new Map(registered.filter((r) => r.wikidata).map((r) => [r.wikidata!, r.id]));
  const regByCatalog = new Map(registered.flatMap((r) => (r.catalogs ?? []).map((c) => [c.toUpperCase(), r.id] as const)));
  const regByOfficial = (off: UfwRelease[]) => off.flatMap((o) => o.catalogNos).map((c) => regByCatalog.get(c.toUpperCase())).find(Boolean) ?? null;

  const rows: UniverseRow[] = [];
  const seenRg = new Set<string>();
  for (const rg of mb) {
    seenRg.add(rg.mbid);
    const w = byRg.get(rg.mbid) ?? null;
    const off = officialByRg.get(rg.mbid) ?? [];
    officialByRg.delete(rg.mbid);
    const notes: string[] = [];
    const offDate = off.map((o) => o.date).filter((d): d is string => Boolean(d)).sort()[0];
    if (offDate && rg.firstReleaseDate && !sameDate(offDate, rg.firstReleaseDate)) notes.push("公式と MusicBrainz で初出の日付が違う");
    if (offDate && w?.date && !sameDate(offDate, w.date)) notes.push("公式と Wikidata で初出の日付が違う");
    if (!offDate && w?.date && rg.firstReleaseDate && !sameDate(w.date, rg.firstReleaseDate)) notes.push("初出の日付が違う");
    rows.push({
      title: rg.title,
      kind: mbKind(rg),
      mb: rg,
      wd: w,
      official: off,
      registered: regByMb.get(rg.mbid) ?? (w ? regByWd.get(w.qid) : undefined) ?? regByOfficial(off),
      notes,
    });
  }
  // MusicBrainz の一覧にない作品を指す Wikidata の項目（名義に松浦が入っていない作品など）
  for (const [rg, w] of byRg) {
    if (!seenRg.has(rg)) unmatched.push(w);
  }
  for (const w of unmatched) {
    const notes = [w.mbReleaseGroup ? "MusicBrainz では松浦の名義の一覧にない" : "MusicBrainz との対応がない"];
    rows.push({
      title: w.label ?? w.qid,
      kind: w.kinds.join("、") || "（不明）",
      mb: null,
      wd: w,
      official: [],
      registered: regByWd.get(w.qid) ?? (w.mbReleaseGroup ? regByMb.get(w.mbReleaseGroup) ?? null : null),
      notes,
    });
  }
  // MusicBrainz の盤には結べたが、松浦の名義の作品の一覧にないもの・品番で結べないもの
  for (const o of [...[...officialByRg.values()].flat(), ...officialOnly]) {
    rows.push({ title: o.title, kind: o.category, mb: null, wd: null, official: [o], registered: regByOfficial([o]), notes: ["MusicBrainz の松浦の作品にない（品番で結べない）"] });
  }
  const dateOf = (r: UniverseRow) => r.mb?.firstReleaseDate ?? r.official[0]?.date ?? r.wd?.date ?? "9999";
  return rows.sort((a, b) => dateOf(a).localeCompare(dateOf(b)) || a.title.localeCompare(b.title, "ja"));
}

/** 題名を比べるための形（全角・半角、記号、空白の違いを除く） */
/** 名義（「三人祭･7人祭･10人祭」「A featuring B」など）を、区切りで名前ごとに分ける */
export function creditNames(text: string): string[] {
  return text
    .split(/\s*(?:･|・|\/|、|,|＆|&|\swith\s|\sfeaturing\s|\sfeat\.\s?)\s*/i)
    .map((t) => t.trim())
    .filter(Boolean);
}

/** 名義に、区切った名前のどれかとして `name` があるか（「ハロー！プロジェクト モベキマス」は「ハロー！プロジェクト」を含まない） */
export function creditHasName(text: string, name: string): boolean {
  const n = normTitle(name);
  return creditNames(text).some((t) => normTitle(t) === n);
}

export function normTitle(s: string): string {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]/gu, "");
}

/** 文字の 2-gram の Dice 係数 */
export function similarity(a: string, b: string): number {
  const x = normTitle(a);
  const y = normTitle(b);
  if (x === y) return 1;
  const grams = (s: string) => {
    const m = new Map<string, number>();
    for (let i = 0; i < s.length - 1; i++) m.set(s.slice(i, i + 2), (m.get(s.slice(i, i + 2)) ?? 0) + 1);
    return m;
  };
  const gx = grams(x);
  const gy = grams(y);
  let common = 0;
  for (const [g, n] of gx) common += Math.min(n, gy.get(g) ?? 0);
  const total = Math.max(x.length - 1, 0) + Math.max(y.length - 1, 0);
  return total === 0 ? 0 : (2 * common) / total;
}

function rowTitles(r: UniverseRow): string[] {
  return [r.title, ...r.official.map((o) => o.title), ...(r.wd?.label ? [r.wd.label] : [])];
}
function rowDates(r: UniverseRow): string[] {
  return [r.mb?.firstReleaseDate, r.wd?.date, ...r.official.map((o) => o.date)].filter((d): d is string => Boolean(d));
}

const VIDEO_RE = /DVD|BD|Blu-?ray|VHS|映像/i;
/** 行が映像作品か音源かが、公式の分類か MusicBrainz の種類から分かるとき、その媒体 */
function medium(r: UniverseRow): "video" | "audio" | null {
  if (r.official.length > 0) {
    if (r.official.every((o) => VIDEO_RE.test(o.category))) return "video";
    if (r.official.every((o) => !VIDEO_RE.test(o.category))) return "audio";
    return null;
  }
  if (r.mb && ["Single", "Album", "EP"].includes(r.mb.primaryType ?? "") && !r.mb.secondaryTypes.includes("Live")) return "audio";
  return null;
}

/**
 * Wikipedia の項目を行に結ぶ。媒体（映像・音源）が食い違う行には結ばない。同じ日付の行のうち題名が最も近いもの（Dice 0.3 以上）、
 * なければ題名が同じ行、それもなければ同じ日の唯一の行（0.1 以上）、それもなければ曲名（1 曲だけのとき）が題名と同じ行。どれにも結べない項目は、漏れの候補として行を足す
 */
export function attachWikipedia(rows: UniverseRow[], items: WpItem[]): UniverseRow[] {
  const out = rows.map((r) => ({ ...r, wikipedia: [...(r.wikipedia ?? [])], notes: [...r.notes] }));
  const best = (cands: UniverseRow[], title: string, min: number) => {
    let top: UniverseRow | null = null;
    let score = min;
    for (const r of cands) {
      const s = Math.max(...rowTitles(r).map((t) => similarity(t, title)));
      if (s >= score) [top, score] = [r, s];
    }
    return top;
  };
  for (const item of items) {
    const itemMedium = VIDEO_RE.test(item.section) ? "video" : "audio";
    const fits = out.filter((r) => {
      const m = medium(r);
      return m === null || m === itemMedium;
    });
    const sameDay = item.date ? fits.filter((r) => rowDates(r).includes(item.date!)) : [];
    let row = best(sameDay, item.title, 0.3);
    if (!row) {
      row = best(fits, item.title, 1);
      if (row && item.date && rowDates(row).length > 0 && !rowDates(row).some((d) => sameDate(d, item.date!))) {
        row.notes.push(`Wikipedia の日付（${item.date}）が違う`);
      }
    }
    // 同じ日の行が 1 つだけなら、題名の書き方が大きく違っても（「Live in 上海」と「上海ライブ」）結ぶ
    if (!row && sameDay.length === 1) row = best(sameDay, item.title, 0.1);
    // 題名の欄が媒体の説明（「着うたなどDL販売のみ」）で曲名が 1 つだけのときは、曲名と同じ題名の行に結ぶ
    const songs = item.songs ? item.songs.split(/[、,]/).map((t) => t.replace(/[「」『』]/g, "").trim()).filter(Boolean) : [];
    if (!row && songs.length === 1) {
      row = best(fits, songs[0]!, 1);
      if (row && item.date && rowDates(row).length > 0 && !rowDates(row).some((d) => sameDate(d, item.date!))) {
        row.notes.push(`Wikipedia の日付（${item.date}）が違う`);
      }
    }
    if (row) row.wikipedia!.push(item);
    else
      out.push({
        title: item.songs ? `${item.title}（${item.songs}）` : item.title,
        kind: item.section,
        mb: null,
        wd: null,
        official: [],
        wikipedia: [item],
        registered: null,
        notes: ["Wikipedia にだけある（漏れの候補）"],
      });
  }
  const dateOf = (r: UniverseRow) => rowDates(r).sort()[0] ?? r.wikipedia?.[0]?.date ?? "9999";
  return out.sort((a, b) => dateOf(a).localeCompare(dateOf(b)) || a.title.localeCompare(b.title, "ja"));
}

const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/([[\]])/g, "\\$1");

export function renderUniverse(rows: UniverseRow[], accessed: string, wikipediaUrl?: string): string {
  const reg = rows.filter((r) => r.registered).length;
  let out = `# 全件の一覧: 松浦の音楽（作品）

PLAN §5.8 の「全件」のうち、MusicBrainz と Wikidata の分。\`pnpm aya-import universe-music\` で作る生成物なので、手で直さない。

- 出典: アップフロントワークス公式サイトのリリース一覧（名義に「松浦亜弥」を含むもの。信頼度 A）、MusicBrainz（松浦亜弥の名義を含む release group）、Wikidata（演者 P175 が松浦亜弥 Q181844 の項目）。MusicBrainz と Wikidata は CC0
- 公式のリリースは、品番で MusicBrainz の盤に結び、その作品の行に並べる
- Wikipedia の記事「松浦亜弥」の作品の節（${wikipediaUrl ? `[取得した版](${wikipediaUrl})` : "版は不明"}。信頼度 C）は品番がないので、日付と題名で結ぶ。漏れを探すために使う。Wikipedia にしかないものは未確認として登録し、A・B の出典を探す（D-047）
- 取得日: ${accessed}
- 件数: ${rows.length}（公式 ${rows.filter((r) => r.official.length > 0).length}、MusicBrainz ${rows.filter((r) => r.mb).length}、Wikidata ${rows.filter((r) => r.wd).length}、Wikipedia ${rows.filter((r) => r.wikipedia?.length).length}、MusicBrainz と Wikidata の両方 ${rows.filter((r) => r.mb && r.wd).length}）。登録済み ${reg}

| 題名 | 種類 | 発売日（公式） | 初出（MusicBrainz） | 初出（Wikidata） | 公式 | MusicBrainz | Wikidata | Wikipedia | 登録 | 注記 |
|---|---|---|---|---|---|---|---|---|---|---|
`;
  return out + renderRows(rows);
}

/** 表の行（renderUniverse と renderUnits で共通） */
function renderRows(rows: UniverseRow[]): string {
  let out = "";
  for (const r of rows) {
    const off = [...r.official].sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""));
    out += `| ${cell(r.title)} | ${cell(r.kind)} | ${off[0]?.date ?? ""} | ${r.mb?.firstReleaseDate ?? ""} | ${r.wd?.date ?? ""} | ${off.map((o) => `[${o.catalogNos[0] ?? o.id}](${o.url})`).join("、")} | ${
      r.mb ? `[${r.mb.mbid.slice(0, 8)}](${mbUrl("release-group", r.mb.mbid)})` : r.wd?.mbReleaseGroup ? `[${r.wd.mbReleaseGroup.slice(0, 8)}](${mbUrl("release-group", r.wd.mbReleaseGroup)})` : ""
    } | ${r.wd ? `[${r.wd.qid}](${wdUrl(r.wd.qid)})` : ""} | ${cell([...new Set((r.wikipedia ?? []).map((w) => w.section))].join("、"))} | ${r.registered ? `\`${r.registered}\`` : ""} | ${r.notes.join("、")} |\n`;
  }
  return out;
}

/**
 * 外部の ID や公式の品番で結べなかった行を、登録済みの作品に題名と日付で結ぶ
 * （公式の一覧にない参加作品・配信の作品を、出典を探して手で登録したもの）。
 * 日付が同じなら題名の似方 0.3 以上、日付が分からないか違うなら 0.9 以上で、いちばん似ているものに結ぶ
 */
export function attachRegistered(rows: UniverseRow[], registered: Registered[]): UniverseRow[] {
  const named = registered.filter((r) => r.name);
  return rows.map((row) => {
    if (row.registered) return row;
    // Wikipedia の題名の末尾の補足（「（竹内まりやのアルバム）」など）は外して比べる
    const bare = (t: string) => t.replace(/\s*[（(][^（）()]*[）)]\s*$/, "");
    const titles = [...rowTitles(row), ...(row.wikipedia ?? []).flatMap((w) => [w.title, bare(w.title)])];
    // 曲名（「着うたなどDL販売のみ」の「ふたり大阪」など）は、日付が合うときだけ比べる
    const songs = (row.wikipedia ?? []).flatMap((w) => (w.songs ? w.songs.split(/[、,]/).map((s) => s.replace(/[「」『』]/g, "").trim()) : []));
    const dates = [...rowDates(row), ...(row.wikipedia ?? []).map((w) => w.date).filter((d): d is string => Boolean(d))];
    let best: { id: string; score: number } | null = null;
    for (const reg of named) {
      const dated = Boolean(reg.date && dates.some((d) => sameDate(d, reg.date!)));
      const score = Math.max(...[...titles, ...(dated ? songs : [])].map((t) => similarity(t, reg.name!)));
      if (score >= (dated ? 0.3 : 0.9) && (!best || score > best.score)) best = { id: reg.id, score };
    }
    return best ? { ...row, registered: best.id, notes: row.notes.filter((n) => !n.startsWith("Wikipedia にだけある")) } : row;
  });
}

export interface UnitUniverse {
  /** data/groups の ID */
  id: string;
  name: string;
  rows: UniverseRow[];
}

/** 松浦が加わったユニットの作品の全件の一覧（D-053）。ユニットごとの節に分ける */
export function renderUnits(units: UnitUniverse[], accessed: string): string {
  const all = units.flatMap((u) => u.rows);
  let out = `# 全件の一覧: 松浦が加わったユニットの作品

PLAN §5.8 の「全件」のうち、松浦がメンバーに入っているユニット（\`data/groups\` の \`members\`）の作品の分（D-053）。\`pnpm aya-import universe-units\` で作る生成物なので、手で直さない。列は [music.md](music.md) と同じ。

- 出典: アップフロントワークス公式サイトのリリース一覧（名義にユニットの名前を含むもの。信頼度 A）、MusicBrainz（ユニットの release group。ユニットに MusicBrainz の ID があるときだけ）
- 取得日: ${accessed}
- 件数: ${all.length}（登録済み ${all.filter((r) => r.registered).length}）

`;
  for (const u of units) {
    out += `## ${u.name}（\`${u.id}\`）\n\n件数: ${u.rows.length}（登録済み ${u.rows.filter((r) => r.registered).length}）\n\n`;
    out += `| 題名 | 種類 | 発売日（公式） | 初出（MusicBrainz） | 初出（Wikidata） | 公式 | MusicBrainz | Wikidata | Wikipedia | 登録 | 注記 |\n|---|---|---|---|---|---|---|---|---|---|---|\n`;
    out += renderRows(u.rows) + "\n";
  }
  return out;
}

/** 参加作品の全件の一覧（V.A. の作品など、名義に松浦もユニットもないが、松浦が歌う・出る作品。D-054） */
export function renderParticipations(rows: UniverseRow[], accessed: string, scanned: number): string {
  return `# 全件の一覧: 松浦が加わった他の名義の作品

PLAN §5.8 の「全件」のうち、名義に松浦もユニットもない作品（V.A. のオムニバス、Hello! Project の合同の作品など）で、松浦が歌うか出るもの（D-054）。\`pnpm aya-import universe-participations\` で作る生成物なので、手で直さない。列は [music.md](music.md) と同じ。

- 出典: アップフロントワークス公式サイトのリリース一覧のうち、名義が V.A. か Hello! Project のもの ${scanned} 件の個別のページ（歌唱か出演に松浦亜弥か、松浦のいるユニットの名前があるもの。信頼度 A）、MusicBrainz（松浦の名前が曲にだけある盤。track_artist）
- 名義がほかの人の作品（デュエットなど）は、公式の一覧からは探していない。MusicBrainz にあれば載る
- 取得日: ${accessed}
- 件数: ${rows.length}（登録済み ${rows.filter((r) => r.registered).length}）

| 題名 | 種類 | 発売日（公式） | 初出（MusicBrainz） | 初出（Wikidata） | 公式 | MusicBrainz | Wikidata | Wikipedia | 登録 | 注記 |
|---|---|---|---|---|---|---|---|---|---|---|
${renderRows(rows)}
`;
}
