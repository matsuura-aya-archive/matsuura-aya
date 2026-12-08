// 網羅率の集計（docs/PLAN.md §10.1 の coverage-audit、#103）。CLI の `aya coverage` とサイトの /coverage/ で使う
import type { EntityFile } from "./load.ts";
import type { EntityStatus } from "./verification.ts";

/** docs/universe/ の全件の一覧（作品の一覧だけ。wayback/ は保存ページの一覧なので除く）。パスはリポジトリのルートから */
export const UNIVERSE_FILES: [name: string, file: string][] = [
  ["松浦の作品（music.md）", "docs/universe/music.md"],
  ["ユニットの作品（units.md）", "docs/universe/units.md"],
  ["参加作品（participations.md）", "docs/universe/participations.md"],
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
  sources: { total: number; byRank: Record<string, number>; wayback: number; privateCopy: number };
}

/**
 * 全件の一覧の Markdown の表から、行の数と登録済みの数を数える。
 * 行は「| 題名 | …」で始まる表の行（見出しと区切りを除く）。登録済みは「`release-groups/…`」の入った行
 */
export function parseUniverse(name: string, markdown: string): UniverseCoverage {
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
  const byType = new Map<string, EntityFile[]>();
  for (const e of entities) {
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
  const sources = byType.get("source") ?? [];
  const byRank: Record<string, number> = {};
  for (const s of sources) byRank[String(s.data.reliability)] = (byRank[String(s.data.reliability)] ?? 0) + 1;
  return {
    universes: universes.map((u) => parseUniverse(u.name, u.markdown)),
    states,
    fields,
    credits: { total, linked },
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
  out += `\n## クレジットと出典\n\n| 項目 | 件数 | 割合 |\n|---|---|---|\n`;
  out += `| 人物に結んだクレジット | ${c.credits.linked} / ${c.credits.total} | ${pct(c.credits.linked, c.credits.total)} |\n`;
  const ranks = ["A", "B", "C", "D"].map((r) => `${r} ${c.sources.byRank[r] ?? 0}`).join("、");
  out += `| 出典（信頼度 ${ranks}） | ${c.sources.total} | — |\n`;
  out += `| Wayback に保存した出典 | ${c.sources.wayback} / ${c.sources.total} | ${pct(c.sources.wayback, c.sources.total)} |\n`;
  out += `| 非公開の写しのある出典 | ${c.sources.privateCopy} / ${c.sources.total} | ${pct(c.sources.privateCopy, c.sources.total)} |\n`;
  return out;
}
