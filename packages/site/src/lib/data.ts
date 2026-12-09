// サイトのデータの読み込み（ADR 0007）。data/ を 1 度だけ読み、ページはここから取る。
// プレビューは、ブランチから取り出した data/ を AYA_DATA_ROOT、そのコミットを AYA_DATA_REF で指す（ops/vm-lab/aya-preview）
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { loadDataset, matsuuraAgents, validateDataset, worksSungByMatsuura, type EntityFile, type EntityStatus } from "@aya/schema";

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
/**
 * 一覧に出す作品（D-077 に合わせる）。名義に松浦かそのグループがいる作品と、松浦かそのグループの名義の音源を収めた作品（V.A. など）。
 * 合同公演の曲の初出として登録した、ほかの歌手だけの作品は一覧と件数に入れない（ページは作る）
 */
const agents = matsuuraAgents(loaded);
const creditHit = (c: unknown) => (((c as D | undefined)?.parts as D[] | undefined) ?? []).some((p) => agents.has(str(p.ref)));
/** 映像の章（`performances/x#3`）で、松浦かそのグループが歌っているか（判定は worksSungByMatsuura と同じ） */
function chapterSung(ref: unknown): boolean {
  const [base, order] = str(ref).split("#");
  const p = dataOf(base);
  const item = ((p?.setlist as D[] | undefined) ?? []).find((s) => String(s.order) === order);
  return !!item && itemSung(p!, item);
}
/** 公演の曲順の 1 曲を、松浦かそのグループが歌ったか（判定は worksSungByMatsuura と同じ。歌唱メンバーのない項目は、出演者が松浦とそのグループだけの公演に限る） */
export function itemSung(p: D, item: D): boolean {
  const sp = (item.performers as string[] | undefined) ?? [];
  if (sp.length) return sp.some((x) => agents.has(x));
  const performers = (p.performers as string[] | undefined) ?? [];
  return performers.length === 0 || performers.every((x) => agents.has(x));
}
export function sungGroup(g: D): boolean {
  if (creditHit(g.artist_credit)) return true;
  return (releasesOf.get(str(g.id)) ?? []).some(
    (r) =>
      ((r.tracks as D[] | undefined) ?? []).some((t) => creditHit(dataOf(t.recording)?.artist_credit)) ||
      ((r.chapters as D[] | undefined) ?? []).some((c) => chapterSung(c.performance)),
  );
}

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
  盤: all("release").length,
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

/** data/ のフォルダ（種類）の数え方。左の順で文に並べる */
const KIND_LABEL: Record<string, string> = {
  "release-groups": "作品", releases: "盤", works: "楽曲", recordings: "音源", performances: "公演", sources: "出典",
  milestones: "出来事", people: "人物", groups: "グループ", tours: "ツアー", venues: "会場",
};

export type Update = { date: string; t03: string; t08: string };
/** 日ごとに、追加・更新したファイルを種類別に数えた文。2003 は文（〜しました！）、2008 は体言止め（〜件追加） */
export const updates: Update[] = (() => {
  const byDate = new Map<string, { a: Map<string, Set<string>>; m: Map<string, Set<string>> }>();
  let date = "";
  for (const l of gitLines(["log", DATA_REF, "--format=@%cs", "--name-status", "--", "data/"])) {
    if (l.startsWith("@")) {
      date = l.slice(1);
      continue;
    }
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
    // 同じ日に追加して更新したものは、追加だけに数える
    for (const [dir, s] of e.m) for (const x of e.a.get(dir) ?? []) s.delete(x);
    const part = (m: Map<string, Set<string>>, sp: string) =>
      Object.keys(KIND_LABEL).filter((k) => m.get(k)?.size).map((k) => `${KIND_LABEL[k]}${sp}${m.get(k)!.size}${sp}件`).join("・");
    const [add3, mod3, add8, mod8] = [part(e.a, " "), part(e.m, " "), part(e.a, ""), part(e.m, "")];
    const t03 = [add3 && `${add3}を追加しました！`, mod3 && `${mod3}の情報を更新しました♪`].filter(Boolean).join("　");
    const t08 = [add8 && `${add8}追加`, mod8 && `${mod8}の情報を更新`].filter(Boolean).join("／");
    return { date, t03, t08 };
  });
})();
/** 最初のコミットの日（Since） */
export const since = gitLines(["log", DATA_REF, "--reverse", "--format=%cs"])[0] ?? "";

/** 日付の並べ替え。範囲（`[A..B]`、`A/B`）は始めの日付で、不明は最後（文字の順で比べる。localeCompare は記号を無視するので使わない） */
export const dateKey = (v: unknown) => /\d{4}(-\d{2}){0,2}/.exec(str(v))?.[0] ?? "9999";
export const byDate = (a: unknown, b: unknown) => (dateKey(a) < dateKey(b) ? -1 : dateKey(a) > dateKey(b) ? 1 : 0);
