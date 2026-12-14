// 松浦が歌った楽曲の判定（D-077）。楽曲の一覧（サイト、data/works の索引）は、ここで決まった楽曲だけを載せる。
// 合同公演の曲順や収録盤のために登録した、ほかの歌手だけが歌った楽曲（PLAN §5.3）は一覧に出さない
import type { EntityFile } from "./load.ts";
import { MATSUURA_ID } from "./types.ts";

type D = Record<string, unknown>;
const refs = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** 松浦本人と、松浦がメンバーにいるグループ（ユニット、ハロー！プロジェクトなど） */
export function matsuuraAgents(entities: EntityFile[]): Set<string> {
  const out = new Set([MATSUURA_ID]);
  for (const e of entities) {
    if (e.data.type !== "group") continue;
    const members = (e.data.members as { person?: string }[] | undefined) ?? [];
    if (members.some((m) => m?.person === MATSUURA_ID)) out.add(String(e.data.id));
  }
  return out;
}

const creditRefs = (credit: unknown): string[] =>
  ((credit as { parts?: { ref?: string }[] } | null | undefined)?.parts ?? []).map((p) => p?.ref).filter((r): r is string => typeof r === "string");

/** 松浦が楽曲を歌った記録 1 件（公演の曲順の 1 項目、松浦の名義の音源、その音源を収めた盤のトラック） */
export interface SongUse {
  work: string;
  via: "performance" | "recording" | "release";
  /** 公演・音源・盤の ID */
  ref: string;
  /** `setlist[3]`、`tracks[2]`（2 枚組は `tracks[1-2]`）など。音源は null */
  path: string | null;
  /** 公演の日付、盤の発売日。音源は null */
  date: string | null;
}

/**
 * 松浦が楽曲を歌った記録の一覧。次のどれかに当たるもの
 * - 名義に松浦かそのグループがいる音源の楽曲
 * - 公演の曲順で、歌唱メンバーに松浦かそのグループがいる楽曲。歌唱メンバーのない項目は、
 *   公演の出演者が松浦とそのグループだけ（または出演者の記載がない）ときだけ数える
 * - 盤のトラックのうち、上の音源を収めたもの
 * - 名義に松浦かそのグループがいる作品の盤で、音源のない（楽曲だけの）トラック
 */
export function matsuuraSongUses(entities: EntityFile[]): SongUse[] {
  const agents = matsuuraAgents(entities);
  const hit = (ids: string[]) => ids.some((id) => agents.has(id));
  const byId = new Map(entities.map((e) => [String(e.data.id), e.data]));
  const str = (v: unknown): string | null => (typeof v === "string" && v !== "" ? v : null);
  const out: SongUse[] = [];
  const sungRecordings = new Set<string>();
  for (const e of entities) {
    const d = e.data as D;
    if (d.type === "recording" && hit(creditRefs(d.artist_credit))) sungRecordings.add(String(d.id));
  }

  for (const e of entities) {
    const d = e.data as D;
    const id = String(d.id);
    if (d.type === "recording" && sungRecordings.has(id)) {
      const work = str(d.work);
      if (work) out.push({ work, via: "recording", ref: id, path: null, date: null });
    }
    if (d.type === "performance") {
      const performers = refs(d.performers);
      const soloShow = performers.length === 0 || performers.every((p) => agents.has(p));
      for (const s of (d.setlist as D[] | undefined) ?? []) {
        const sp = refs(s.performers);
        if (sp.length > 0 ? !hit(sp) : !soloShow) continue;
        const path = `setlist[${String(s.order ?? "")}]`;
        const works = new Set([str(s.work), typeof s.recording === "string" ? str(byId.get(s.recording)?.work) : null]);
        for (const work of works) if (work) out.push({ work, via: "performance", ref: id, path, date: str(d.date) });
      }
    }
    if (d.type === "release") {
      const group = typeof d.release_group === "string" ? byId.get(d.release_group) : undefined;
      const groupSung = !!group && hit(creditRefs(group.artist_credit));
      for (const t of (d.tracks as D[] | undefined) ?? []) {
        const rec = str(t.recording);
        const work = rec ? (sungRecordings.has(rec) ? str(byId.get(rec)?.work) : null) : groupSung ? str(t.work) : null;
        if (work) out.push({ work, via: "release", ref: id, path: t.disc ? `tracks[${String(t.disc)}-${String(t.no ?? "")}]` : `tracks[${String(t.no ?? "")}]`, date: str(d.release_date) });
      }
    }
  }
  return out;
}

/** 松浦が歌った楽曲の ID（matsuuraSongUses の楽曲） */
export function worksSungByMatsuura(entities: EntityFile[]): Set<string> {
  return new Set(matsuuraSongUses(entities).map((u) => u.work));
}

/**
 * 松浦が歌う作品（release-group）の ID（D-092）。DISCOGRAPHY の一覧、収録件数、網羅率はこれだけを数える
 * - 名義に松浦かそのグループがいる作品
 * - その名義の音源を収めた作品（V.A. など）
 * - 映像の章（`performances/x#3`）で、松浦かそのグループが歌う作品（判定は worksSungByMatsuura の曲順と同じ）
 */
export function releaseGroupsSungByMatsuura(entities: EntityFile[]): Set<string> {
  const agents = matsuuraAgents(entities);
  const hit = (ids: string[]) => ids.some((id) => agents.has(id));
  const byId = new Map(entities.map((e) => [String(e.data.id), e.data]));
  const chapterSung = (ref: unknown): boolean => {
    const [base, order] = String(ref ?? "").split("#");
    const p = byId.get(base ?? "");
    const item = ((p?.setlist as D[] | undefined) ?? []).find((s) => String(s.order) === order);
    if (!p || !item) return false;
    const sp = refs(item.performers);
    if (sp.length) return hit(sp);
    const performers = refs(p.performers);
    return performers.length === 0 || performers.every((x) => agents.has(x));
  };
  const out = new Set<string>();
  for (const e of entities) {
    const d = e.data as D;
    if (d.type === "release-group" && hit(creditRefs(d.artist_credit))) out.add(String(d.id));
    if (d.type !== "release" || typeof d.release_group !== "string") continue;
    const sung =
      ((d.tracks as D[] | undefined) ?? []).some((t) => hit(creditRefs(byId.get(String(t.recording ?? ""))?.artist_credit))) ||
      ((d.chapters as D[] | undefined) ?? []).some((c) => chapterSung(c.performance));
    if (sung) out.add(d.release_group);
  }
  return out;
}

/** 松浦かそのグループの名義の音源の ID。音源の一覧と網羅率はこれだけを数える（D-115） */
export function recordingsSungByMatsuura(entities: EntityFile[]): Set<string> {
  const agents = matsuuraAgents(entities);
  const out = new Set<string>();
  for (const e of entities) if (e.data.type === "recording" && creditRefs(e.data.artist_credit).some((r) => agents.has(r))) out.add(String(e.data.id));
  return out;
}

/** 松浦が歌う作品（releaseGroupsSungByMatsuura）の盤の ID。盤の一覧、収録件数、網羅率はこれだけを数える（D-115） */
export function releasesSungByMatsuura(entities: EntityFile[]): Set<string> {
  const groups = releaseGroupsSungByMatsuura(entities);
  const out = new Set<string>();
  for (const e of entities) if (e.data.type === "release" && groups.has(String(e.data.release_group))) out.add(String(e.data.id));
  return out;
}
