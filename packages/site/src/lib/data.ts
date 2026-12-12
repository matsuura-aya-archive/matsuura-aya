// サイトのデータの読み込み（ADR 0007）。data/ を 1 度だけ読み、ページはここから取る。
// プレビューは、ブランチから取り出した data/ を AYA_DATA_ROOT、そのコミットを AYA_DATA_REF で指す（ops/vm-lab/aya-preview）
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { loadDataset, matsuuraAgents, recordingsSungByMatsuura, releaseGroupsSungByMatsuura, releasesSungByMatsuura, validateDataset, worksSungByMatsuura, type EntityFile, type EntityStatus } from "@aya/schema";

export type D = Record<string, any>;

// ビルドでは束ねられて import.meta.dirname が変わるので、作業フォルダ（packages/site）から辿る
export const REPO_ROOT = join(process.cwd(), "../..");
export const DATA_ROOT = process.env.AYA_DATA_ROOT ?? REPO_ROOT;
const DATA_REF = process.env.AYA_DATA_REF ?? "HEAD";

const { entities: loaded, errors } = loadDataset(DATA_ROOT);
const validated = validateDataset(loaded, errors);
export const entities: EntityFile[] = loaded;
export const statuses: Map<string, EntityStatus> = validated.statuses;
export const byId = validated.dataset.byId as Map<string, EntityFile>;

export const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
export const all = (type: string) => entities.filter((e) => e.data.type === type);
export const slugOf = (id: string) => id.split("/")[1]!;
export const dataOf = (id: unknown) => byId.get(str(id))?.data as D | undefined;

/** 松浦が歌った楽曲（D-077）。一覧と件数はこれだけ */
export const sung = worksSungByMatsuura(entities);
export const sungWorks = () => all("work").filter((e) => sung.has(str(e.data.id)));

// ---------- 関係の逆引き ----------
export const releasesOf = new Map<string, D[]>();
for (const r of all("release")) {
  const g = str(r.data.release_group);
  if (!releasesOf.has(g)) releasesOf.set(g, []);
  releasesOf.get(g)!.push(r.data);
}
const agents = matsuuraAgents(loaded);
/** 公演の曲順の 1 曲を、松浦かそのグループが歌ったか（判定は worksSungByMatsuura と同じ。歌唱メンバーのない項目は、出演者が松浦とそのグループだけの公演に限る） */
export function itemSung(p: D, item: D): boolean {
  const sp = (item.performers as string[] | undefined) ?? [];
  if (sp.length) return sp.some((x) => agents.has(x));
  const performers = (p.performers as string[] | undefined) ?? [];
  return performers.length === 0 || performers.every((x) => agents.has(x));
}
/**
 * 一覧に出す作品（D-092）。判定は packages/schema の releaseGroupsSungByMatsuura（網羅率と同じ）。
 * 合同公演の曲の初出として登録した、ほかの歌手だけの作品は一覧と件数に入れない（ページは作る）
 */
const sungGroups = releaseGroupsSungByMatsuura(loaded);
export const sungGroup = (g: D): boolean => sungGroups.has(str(g.id));
/** 盤と音源も、松浦が歌うものだけを一覧と件数に出す（D-115。ページは作る） */
const sungReleases = releasesSungByMatsuura(loaded);
const sungRecordings = recordingsSungByMatsuura(loaded);
export const sungRelease = (r: D): boolean => sungReleases.has(str(r.id));
export const sungRecording = (r: D): boolean => sungRecordings.has(str(r.id));

export const workOfRecording = (rid: string) => str(dataOf(rid)?.work);
/** 楽曲ごとの、曲順に入っている公演（誰が歌ったかを問わない） */
export const perfsOfWork = new Map<string, D[]>();
/** 楽曲ごとの、松浦かそのグループが歌った公演（歌唱の記録と統計。#173） */
export const sungPerfsOfWork = new Map<string, D[]>();
const push = (m: Map<string, D[]>, k: string, v: D) => {
  if (!m.has(k)) m.set(k, []);
  const arr = m.get(k)!;
  if (!arr.includes(v)) arr.push(v);
};
for (const p of all("performance")) {
  for (const s of (p.data.setlist as D[] | undefined) ?? []) {
    const w = str(s.work);
    if (!w) continue;
    push(perfsOfWork, w, p.data);
    if (itemSung(p.data, s)) push(sungPerfsOfWork, w, p.data);
  }
}

// ---------- 件数とカウンター ----------
export const counts: Record<string, number> = {
  楽曲: sungWorks().length,
  作品: all("release-group").filter((e) => sungGroup(e.data as D)).length,
  盤: all("release").filter((e) => sungRelease(e.data as D)).length,
  公演: all("performance").length,
  出典: all("source").length,
};

// ---------- 履歴（更新欄。D-087、D-089） ----------
function gitLines(args: string[]): string[] {
  try {
    return execFileSync("git", ["-C", REPO_ROOT, ...args], { encoding: "utf8", maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] })
      .trim()
      .split("\n")
      .filter(Boolean);
  } catch {
    return [];
  }
}

/** 更新欄で名前を出す種類（data/ のフォルダ）と、その順。先にあるものほど名前を出す */
export const UPDATE_KINDS: Record<string, string> = {
  "release-groups": "作品", tours: "ツアー", publications: "雑誌・本", productions: "番組・舞台", works: "楽曲", milestones: "出来事", groups: "グループ",
  people: "人物", performances: "公演", appearances: "出演", features: "掲載", organizations: "会社・団体", venues: "会場", releases: "盤", recordings: "音源", sources: "出典",
};

export type Update = { date: string; added: string[]; modified: number };
/** 日ごとに、追加した実体の ID（UPDATE_KINDS の順）と、更新した実体の数。文にするのは lib/updates.ts */
export const updates: Update[] = (() => {
  const byDate = new Map<string, { a: Map<string, string[]>; m: Set<string> }>();
  let date = "";
  for (const l of gitLines(["log", DATA_REF, "--format=@%cs", "--name-status", "--", "data/"])) {
    if (l.startsWith("@")) {
      date = l.slice(1);
      continue;
    }
    const [st, path] = l.split("\t");
    const dir = path?.split("/")[1];
    if (!dir || !UPDATE_KINDS[dir] || !path!.endsWith(".md") || path!.endsWith("README.md")) continue;
    const id = `${dir}/${path!.split("/")[2]!.replace(/\.md$/, "")}`;
    if (!byDate.has(date)) byDate.set(date, { a: new Map(), m: new Set() });
    const e = byDate.get(date)!;
    if (st === "A") {
      if (!e.a.has(dir)) e.a.set(dir, []);
      if (!e.a.get(dir)!.includes(id)) e.a.get(dir)!.push(id);
    } else if (st === "M") e.m.add(id);
  }
  return [...byDate.entries()].slice(0, 8).map(([date, e]) => {
    // 同じ日に追加して更新したものは、追加だけに数える。今はない実体（後で消した・改名した）は数えない
    const added = Object.keys(UPDATE_KINDS).flatMap((k) => e.a.get(k) ?? []).filter((id) => byId.has(id));
    const modified = [...e.m].filter((id) => byId.has(id) && !added.includes(id)).length;
    return { date, added, modified };
  });
})();
/** 最初のコミットの日（Since） */
export const since = gitLines(["log", DATA_REF, "--reverse", "--format=%cs"])[0] ?? "";

/** 日付の並べ替え。範囲（`[A..B]`、`A/B`）は始めの日付で、不明は最後（文字の順で比べる。localeCompare は記号を無視するので使わない） */
export const dateKey = (v: unknown) => /\d{4}(-\d{2}){0,2}/.exec(str(v))?.[0] ?? "9999";
export const byDate = (a: unknown, b: unknown) => (dateKey(a) < dateKey(b) ? -1 : dateKey(a) > dateKey(b) ? 1 : 0);
