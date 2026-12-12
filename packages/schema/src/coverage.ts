// 網羅率の集計（docs/PLAN.md §10.1 の coverage-audit、#103）。CLI の `aya coverage` とサイトの /coverage/ で使う
import type { EntityFile } from "./load.ts";
import type { EntityStatus } from "./verification.ts";
import { recordingsSungByMatsuura, releaseGroupsSungByMatsuura, releasesSungByMatsuura, worksSungByMatsuura } from "./sung.ts";

/** docs/universe/ の全件の一覧（作品の一覧だけ。wayback/ は保存ページの一覧なので除く）。パスはリポジトリのルートから */
export const UNIVERSE_FILES: [name: string, file: string][] = [
  ["松浦の作品（music.md）", "docs/universe/music.md"],
  ["ユニットの作品（units.md）", "docs/universe/units.md"],
  ["参加作品（participations.md）", "docs/universe/participations.md"],
  ["単独公演の日程（performances.md）", "docs/universe/performances.md"],
  ["合同公演の日程（joint-performances.md）", "docs/universe/joint-performances.md"],
];

/** 全件の一覧（docs/universe/*.md）の 1 つ分 */
export interface UniverseCoverage {
  name: string;
  total: number;
  registered: number;
  /** 未登録の行の題名 */
  missing: string[];
}

/** 項目の埋まり方（入っている件数 / 全件） */
export interface FieldCoverage {
  label: string;
  filled: number;
  total: number;
}

export interface Coverage {
  universes: UniverseCoverage[];
  states: { type: string; total: number; verified: number; partial: number; unverified: number }[];
  fields: { type: string; total: number; fields: FieldCoverage[] }[];
  credits: { total: number; linked: number };
  /** ツアーごとの曲順の埋まり方（PLAN §9.1 の「曲順が欠けている公演」）。曲順のない公演のあるツアーだけ */
  setlists: { tour: string; name: string; performances: number; withSetlist: number }[];
  sources: { total: number; byRank: Record<string, number>; wayback: number; privateCopy: number };
}

/** 公演の一覧の日程の行（「| 2002-04-07 | …」）。日付の範囲で始まるツアーの行と、出典の表（「| W1 |」）は数えない */
const PERFORMANCE_ROW = /^\| \d{4}-\d{2}-\d{2} \|/;
/** 日付の欄が年で始まるが 1 日の日付ではない行（「| 2009-09〜10（ほかの日程） |」「| 2013（日付不明） |」） */
const UNDATED_ROW = /^\| \d{4}(?!-\d{2}-\d{2} \|)/;
const isUndatedSearch = (line: string | undefined): boolean => {
  if (!line || !UNDATED_ROW.test(line)) return false;
  const cells = line.split("|").map((c) => c.trim());
  return /^出典探し/.test(cells[cells.length - 2] ?? "");
};

/**
 * 全件の一覧の Markdown の表から、行の数と登録済みの数を数える。
 * 作品の一覧（music.md など）: 行は「| 題名 | …」で始まる表の行（見出しと区切りを除く）。登録済みは「`release-groups/…`」の入った行。
 * 公演の一覧（performances.md・joint-performances.md）: 行は日程の行。登録済みは「`performances/…`」の入った行。日付の分からない「出典探し」の行も未登録として数える。
 * 公演の一覧の「登録しない」（中止など）と「対象外」の行は数えない
 */
export function parseUniverse(name: string, markdown: string): UniverseCoverage {
  if (/performances\.md/.test(name)) return parsePerformanceUniverse(name, markdown);
  let total = 0;
  let registered = 0;
  const missing: string[] = [];
  for (const line of markdown.split("\n")) {
    if (!line.startsWith("| ") || line.startsWith("| 題名 |") || line.startsWith("| ページ |") || /^\|\s*-/.test(line)) continue;
    total++;
    if (line.includes("`release-groups/")) registered++;
    else missing.push(line.split("|")[1]!.trim());
  }
  return { name, total, registered, missing };
}

function hasUndatedChild(lines: string[], heading: number): boolean {
  for (let j = heading + 1; j < lines.length && lines[j]!.startsWith("| "); j++) {
    if (lines[j]!.split("|")[2]?.trim().startsWith("**")) return false;
    if (isUndatedSearch(lines[j])) return true;
  }
  return false;
}

function parsePerformanceUniverse(name: string, markdown: string): UniverseCoverage {
  let total = 0;
  let registered = 0;
  const missing: string[] = [];
  const lines = markdown.split("\n");
  for (const [i, line] of lines.entries()) {
    // 日付の分からない「出典探し」の行は未登録として数える。ツアーの見出しの行（太字）は、その下の行（次の見出しまで）に同じ種類の行があれば、下の行だけを数える
    if (isUndatedSearch(line)) {
      const cells = line.split("|").map((c) => c.trim());
      if (cells[2]?.startsWith("**") && hasUndatedChild(lines, i)) continue;
      total++;
      missing.push(`${cells[1]} ${cells[2]}`);
      continue;
    }
    if (!PERFORMANCE_ROW.test(line)) continue;
    const cells = line.split("|").map((c) => c.trim());
    const status = cells[cells.length - 2] ?? "";
    if (/^登録しない/.test(status)) continue;
    total++;
    if (line.includes("`performances/")) registered++;
    else missing.push(`${cells[1]} ${cells[2]}`);
  }
  return { name, total, registered, missing };
}

const has = (v: unknown): boolean => {
  if (v === null || v === undefined || v === "") return false;
  if (Array.isArray(v)) return v.length > 0;
  return true;
};

function get(data: Record<string, unknown>, path: string): unknown {
  let v: unknown = data;
  for (const k of path.split(".")) {
    if (v === null || typeof v !== "object") return undefined;
    v = (v as Record<string, unknown>)[k];
  }
  return v;
}

type FieldSpec = [label: string, test: (d: Record<string, unknown>) => boolean];
const path = (label: string, p: string): FieldSpec => [label, (d) => has(get(d, p))];
const credit = (label: string, role: string): FieldSpec => [
  label,
  (d) => ((d.credits ?? []) as { role?: string }[]).some((c) => c.role === role),
];

/** 種類ごとに見る項目。docs/audit/2026-12-06/depth.md の集計の項目を元にする */
const FIELD_SPECS: Record<string, FieldSpec[]> = {
  "release-group": [
    path("初出の日付", "first_release_date"),
    path("MusicBrainz の ID", "external_ids.musicbrainz"),
    path("Wikidata の ID", "external_ids.wikidata"),
    path("チャート", "chart"),
  ],
  release: [
    path("品番", "catalog_number"),
    path("JAN", "jan"),
    path("発売日", "release_date"),
    path("価格", "price"),
    path("レーベル", "label"),
    ["曲目か章", (d) => has(d.tracks) || has(d.chapters)],
  ],
  recording: [
    path("長さ", "duration"),
    path("MusicBrainz の ID", "external_ids.musicbrainz"),
    path("Apple Music", "streaming.apple_music"),
    path("YouTube", "streaming.youtube"),
  ],
  work: [
    path("読み", "name.kana"),
    credit("作詞", "lyricist"),
    credit("作曲", "composer"),
    path("MusicBrainz の ID", "external_ids.musicbrainz"),
    path("タイアップ", "tie_ups"),
  ],
  person: [path("読み", "name.kana"), path("MusicBrainz の ID", "external_ids.musicbrainz"), path("Wikidata の ID", "external_ids.wikidata")],
  // 公演の記録の深さ（PLAN §1.1）。紅白などの番組の歌唱も数に入る
  performance: [
    path("会場", "venue"),
    path("開演時刻・回", "slot"),
    path("出演者", "performers"),
    path("曲順", "setlist"),
    ["曲ごとの歌唱メンバー（曲順のある公演の全曲）", (d) => has(d.setlist) && (d.setlist as { performers?: unknown }[]).every((x) => has(x.performers))],
    path("映像化", "video"),
    path("動員数", "attendance_reported"),
    path("公演時間", "duration_minutes"),
  ],
  venue: [path("都道府県", "prefecture"), path("所在地", "address"), path("緯度経度", "coordinates"), path("収容人数", "capacity"), path("Wikidata の ID", "external_ids.wikidata")],
};

/** クレジットを集める（作品・音源・曲目のクレジット） */
function* creditsOf(d: Record<string, unknown>): Generator<{ ref?: unknown }> {
  for (const c of (d.credits ?? []) as { ref?: unknown }[]) yield c;
  for (const t of (d.tracks ?? []) as { credits?: { ref?: unknown }[] }[]) for (const c of t.credits ?? []) yield c;
}

export function computeCoverage(
  entities: EntityFile[],
  statuses: Map<string, EntityStatus>,
  universes: { name: string; markdown: string }[],
): Coverage {
  // 作品・盤・音源・楽曲は、松浦が歌うものだけを数える（サイトの一覧・収録件数と同じ。D-092、D-077、D-115）
  const sungSets: Record<string, Set<string>> = {
    "release-group": releaseGroupsSungByMatsuura(entities),
    release: releasesSungByMatsuura(entities),
    recording: recordingsSungByMatsuura(entities),
    work: worksSungByMatsuura(entities),
  };
  const counted = (e: EntityFile) => sungSets[String(e.data.type)]?.has(String(e.data.id)) ?? true;
  const byType = new Map<string, EntityFile[]>();
  for (const e of entities) {
    if (!counted(e)) continue;
    const t = String(e.data.type);
    if (!byType.has(t)) byType.set(t, []);
    byType.get(t)!.push(e);
  }
  const states = [...byType.entries()]
    .filter(([t]) => t !== "source")
    .map(([type, list]) => {
      const c = { type, total: list.length, verified: 0, partial: 0, unverified: 0 };
      for (const e of list) {
        const s = statuses.get(String(e.data.id));
        if (s) c[s.state] += 1;
      }
      return c;
    })
    .sort((a, b) => b.total - a.total);
  const fields = Object.entries(FIELD_SPECS).map(([type, specs]) => {
    const list = byType.get(type) ?? [];
    return {
      type,
      total: list.length,
      fields: specs.map(([label, test]) => ({ label, filled: list.filter((e) => test(e.data)).length, total: list.length })),
    };
  });
  let total = 0;
  let linked = 0;
  for (const e of entities) {
    for (const c of creditsOf(e.data)) {
      total++;
      if (has(c.ref)) linked++;
    }
  }
  const tourName = new Map<string, string>();
  for (const t of byType.get("tour") ?? []) tourName.set(String(t.data.id), String((t.data.name as { ja?: string } | undefined)?.ja ?? t.data.id));
  const perTour = new Map<string, { performances: number; withSetlist: number }>();
  for (const p of byType.get("performance") ?? []) {
    if (p.data.kind === "tv" || p.data.kind === "radio") continue;
    const key = String(p.data.tour ?? "（ツアーなし）");
    const t = perTour.get(key) ?? { performances: 0, withSetlist: 0 };
    t.performances++;
    if (has(p.data.setlist)) t.withSetlist++;
    perTour.set(key, t);
  }
  const setlists = [...perTour.entries()]
    .filter(([, t]) => t.withSetlist < t.performances)
    .map(([tour, t]) => ({ tour, name: tourName.get(tour) ?? tour, ...t }))
    .sort((a, b) => a.tour.localeCompare(b.tour));
  const sources = byType.get("source") ?? [];
  const byRank: Record<string, number> = {};
  for (const s of sources) byRank[String(s.data.reliability)] = (byRank[String(s.data.reliability)] ?? 0) + 1;
  return {
    universes: universes.map((u) => parseUniverse(u.name, u.markdown)),
    states,
    fields,
    credits: { total, linked },
    setlists,
    sources: {
      total: sources.length,
      byRank,
      wayback: sources.filter((s) => has(s.data.wayback)).length,
      privateCopy: sources.filter((s) => s.data.private_copy === true).length,
    },
  };
}

const pct = (n: number, d: number): string => (d === 0 ? "—" : `${Math.round((n / d) * 100)}%`);

const TYPE_LABEL: Record<string, string> = {
  person: "人物", group: "グループ", organization: "組織", "release-group": "作品", release: "盤", recording: "音源", work: "楽曲",
  tour: "ツアー", performance: "公演", venue: "会場", production: "制作物", milestone: "マイルストーン", quote: "発言",
};

/** 網羅率を Markdown にする（見出しは ## から） */
export function renderCoverage(c: Coverage, options: { listMissing?: boolean } = {}): string {
  let out = "## 全件の一覧の登録\n\n| 一覧 | 登録済み | 全件 | 割合 |\n|---|---|---|---|\n";
  for (const u of c.universes) out += `| ${u.name} | ${u.registered} | ${u.total} | ${pct(u.registered, u.total)} |\n`;
  if (options.listMissing) {
    for (const u of c.universes) {
      if (u.missing.length === 0) continue;
      out += `\n未登録（${u.name}）: ${u.missing.join("、")}\n`;
    }
  }
  out += "\n## 確認状態\n\n| 種類 | 件数 | 全項目が確認済み | 一部が未確認 | 未確認 |\n|---|---|---|---|---|\n";
  for (const s of c.states) out += `| ${TYPE_LABEL[s.type] ?? s.type} | ${s.total} | ${s.verified} | ${s.partial} | ${s.unverified} |\n`;
  out += "\n## 項目の埋まり方\n";
  for (const f of c.fields) {
    out += `\n### ${TYPE_LABEL[f.type] ?? f.type}（${f.total} 件）\n\n| 項目 | 入っている | 割合 |\n|---|---|---|\n`;
    for (const x of f.fields) out += `| ${x.label} | ${x.filled} | ${pct(x.filled, x.total)} |\n`;
  }
  if (c.setlists.length > 0) {
    out += "\n## 曲順のない公演（ツアーごと）\n\n| ツアー | 公演 | 曲順のある公演 |\n|---|---|---|\n";
    for (const t of c.setlists) out += `| ${t.name} | ${t.performances} | ${t.withSetlist} |\n`;
  }
  out += `\n## クレジットと出典\n\n| 項目 | 件数 | 割合 |\n|---|---|---|\n`;
  out += `| 人物に結んだクレジット | ${c.credits.linked} / ${c.credits.total} | ${pct(c.credits.linked, c.credits.total)} |\n`;
  const ranks = ["A", "B", "C", "D"].map((r) => `${r} ${c.sources.byRank[r] ?? 0}`).join("、");
  out += `| 出典（信頼度 ${ranks}） | ${c.sources.total} | — |\n`;
  out += `| Wayback に保存した出典 | ${c.sources.wayback} / ${c.sources.total} | ${pct(c.sources.wayback, c.sources.total)} |\n`;
  out += `| 非公開の写しのある出典 | ${c.sources.privateCopy} / ${c.sources.total} | ${pct(c.sources.privateCopy, c.sources.total)} |\n`;
  return out;
}
